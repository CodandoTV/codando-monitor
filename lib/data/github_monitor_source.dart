import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:codando_monitor_site/data/models/github_dto.dart';
import 'package:codando_monitor_site/domain/models/commit_entry.dart';
import 'package:codando_monitor_site/domain/models/contributor.dart';
import 'package:codando_monitor_site/domain/models/issue_label.dart';
import 'package:codando_monitor_site/domain/models/issue_milestone.dart';
import 'package:codando_monitor_site/domain/models/open_issue.dart';
import 'package:codando_monitor_site/domain/models/open_pull_request.dart';
import 'package:codando_monitor_site/domain/models/org_profile.dart';
import 'package:codando_monitor_site/domain/models/release_entry.dart';

/// Raw fetched payload from GitHub before repository projection.
class RawMonitorPayload {
  const RawMonitorPayload({
    required this.org,
    required this.repos,
    required this.issues,
    this.pullRequests = const [],
    required this.contributors,
    required this.releases,
    required this.commits,
    required this.fetchedAtIso,
    required this.warnings,
  });

  final OrgProfile org;
  final List<GitHubRepoDto> repos;
  final List<OpenIssue> issues;
  final List<OpenPullRequest> pullRequests;
  final List<Contributor> contributors;
  final List<ReleaseEntry> releases;
  final List<CommitEntry> commits;
  final String fetchedAtIso;
  final List<String> warnings;
}

/// Fetches public `CodandoTV` organization data from `https://api.github.com` at build time.
///
/// Supports `GITHUB_TOKEN` for higher rate limits and `MONITOR_SKIP_GITHUB=1` for offline builds.
class GitHubMonitorSource {
  GitHubMonitorSource({
    this.orgLogin = 'CodandoTV',
    this.maxIssues = 10,
    this.maxPullRequests = 10,
    this.maxReleases = 30,
    this.concurrency = 6,
    GitHubJsonFetcher? fetcher,
    Map<String, String>? environment,
    DateTime Function()? now,
  }) : _fetcher = fetcher ?? _defaultHttpFetcher,
       _env = environment ?? Platform.environment,
       _now = now ?? DateTime.now;

  final String orgLogin;
  final int maxIssues;
  final int maxPullRequests;
  final int maxReleases;
  final int concurrency;
  final GitHubJsonFetcher _fetcher;
  final Map<String, String> _env;
  final DateTime Function() _now;

  static const _apiBase = 'https://api.github.com';

  Future<RawMonitorPayload> fetch() async {
    final nowUtc = _now().toUtc();
    final fetchedAtIso = nowUtc.toIso8601String();
    final warnings = <String>[];

    if (_env['MONITOR_SKIP_GITHUB'] == '1') {
      return RawMonitorPayload(
        org: OrgProfile(
          login: orgLogin,
          name: orgLogin,
          avatarUrl: 'https://github.com/$orgLogin.png',
          htmlUrl: 'https://github.com/$orgLogin',
          publicRepos: 0,
        ),
        repos: const [],
        issues: const [],
        pullRequests: const [],
        contributors: const [],
        releases: const [],
        commits: const [],
        fetchedAtIso: fetchedAtIso,
        warnings: const ['MONITOR_SKIP_GITHUB=1: skipped live GitHub API fetch.'],
      );
    }

    final org = await _fetchOrg(warnings);
    final repos = await _fetchRepos(warnings);

    final nonForkRepos = repos.where((r) => !r.fork).toList();
    final reposWithOpenIssues = repos.where((r) => r.openIssuesCount > 0).toList();

    final issuesFuture = _fetchIssues(reposWithOpenIssues, warnings);
    final pullRequestsFuture = _fetchPullRequests(reposWithOpenIssues, warnings);
    final contributorsFuture = _fetchContributors(nonForkRepos, warnings);
    final releasesFuture = _fetchReleases(nonForkRepos, warnings);
    final commitsFuture = _fetchCommits(nowUtc, warnings);

    final issues = await issuesFuture;
    final pullRequests = await pullRequestsFuture;
    final contributors = await contributorsFuture;
    final releases = await releasesFuture;
    final commits = await commitsFuture;

    return RawMonitorPayload(
      org: org,
      repos: repos,
      issues: issues,
      pullRequests: pullRequests,
      contributors: contributors,
      releases: releases,
      commits: commits,
      fetchedAtIso: fetchedAtIso,
      warnings: warnings,
    );
  }

  Map<String, String> _headers({String accept = 'application/vnd.github+json'}) {
    final headers = <String, String>{
      'Accept': accept,
      'User-Agent': 'codando-monitor-site',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    final token = _env['GITHUB_TOKEN']?.trim();
    if (token != null && token.isNotEmpty) {
      headers['Authorization'] = 'Bearer $token';
    }
    return headers;
  }

  Future<OrgProfile> _fetchOrg(List<String> warnings) async {
    final fallback = OrgProfile(
      login: orgLogin,
      name: orgLogin,
      avatarUrl: 'https://github.com/$orgLogin.png',
      htmlUrl: 'https://github.com/$orgLogin',
      publicRepos: 0,
    );
    try {
      final res = await _fetcher(Uri.parse('$_apiBase/orgs/$orgLogin'), _headers());
      if (res.statusCode != 200 || res.body is! Map<String, dynamic>) {
        warnings.add('Org profile unavailable (HTTP ${res.statusCode}).');
        return fallback;
      }
      final json = res.body as Map<String, dynamic>;
      return OrgProfile(
        login: json['login'] as String? ?? orgLogin,
        name: (json['name'] as String?)?.trim().isNotEmpty == true ? json['name'] as String : orgLogin,
        avatarUrl: json['avatar_url'] as String? ?? fallback.avatarUrl,
        htmlUrl: json['html_url'] as String? ?? fallback.htmlUrl,
        publicRepos: json['public_repos'] as int? ?? 0,
      );
    } catch (e) {
      warnings.add('Org profile fetch failed: $e');
      return fallback;
    }
  }

  Future<List<GitHubRepoDto>> _fetchRepos(List<String> warnings) async {
    try {
      final items = await _fetchPaginated(
        Uri.parse('$_apiBase/orgs/$orgLogin/repos?per_page=100&type=public'),
      );
      return items.map(GitHubRepoDto.fromJson).toList();
    } catch (e) {
      warnings.add('Repositories fetch failed: $e');
      return const [];
    }
  }

  Future<List<OpenIssue>> _fetchIssues(List<GitHubRepoDto> repos, List<String> warnings) async {
    final collected = <OpenIssue>[];
    await _forEachBounded(repos, (repo) async {
      if (collected.length >= maxIssues) return;
      try {
        final raw = await _fetchPaginated(
          Uri.parse('$_apiBase/repos/${repo.fullName}/issues?state=open&per_page=100'),
        );
        for (final item in raw) {
          if (item.containsKey('pull_request')) continue;
          if (collected.length >= maxIssues) break;
          final user = item['user'] as Map<String, dynamic>?;
          final milestoneJson = item['milestone'] as Map<String, dynamic>?;
          final labelsJson = item['labels'] as List<dynamic>? ?? const [];

          collected.add(
            OpenIssue(
              id: item['id'] as int? ?? 0,
              number: item['number'] as int? ?? 0,
              title: item['title'] as String? ?? '',
              htmlUrl: item['html_url'] as String? ?? '',
              repo: repo.fullName,
              author: user?['login'] as String? ?? 'unknown',
              comments: item['comments'] as int? ?? 0,
              updatedAt: item['updated_at'] as String? ?? '',
              labels: labelsJson
                  .whereType<Map<String, dynamic>>()
                  .map(
                    (l) => IssueLabel(
                      name: l['name'] as String? ?? '',
                      color: l['color'] as String? ?? '6cc79a',
                    ),
                  )
                  .toList(),
              milestone: milestoneJson != null
                  ? IssueMilestone(
                      title: milestoneJson['title'] as String? ?? '',
                      dueOn: milestoneJson['due_on'] as String?,
                    )
                  : null,
            ),
          );
        }
      } catch (e) {
        warnings.add('Issues fetch failed for ${repo.fullName}: $e');
      }
    });

    collected.sort((a, b) => b.updatedAt.compareTo(a.updatedAt));
    return collected;
  }

  Future<List<OpenPullRequest>> _fetchPullRequests(List<GitHubRepoDto> repos, List<String> warnings) async {
    final collected = <OpenPullRequest>[];
    await _forEachBounded(repos, (repo) async {
      if (collected.length >= maxPullRequests) return;
      try {
        final raw = await _fetchPaginated(
          Uri.parse('$_apiBase/repos/${repo.fullName}/pulls?state=open&per_page=100'),
        );
        for (final item in raw) {
          if (item['draft'] as bool? ?? false) continue;
          if (collected.length >= maxPullRequests) break;
          final user = item['user'] as Map<String, dynamic>?;
          final base = item['base'] as Map<String, dynamic>?;
          final head = item['head'] as Map<String, dynamic>?;
          final labelsJson = item['labels'] as List<dynamic>? ?? const [];

          collected.add(
            OpenPullRequest(
              id: item['id'] as int? ?? 0,
              number: item['number'] as int? ?? 0,
              title: item['title'] as String? ?? '',
              htmlUrl: item['html_url'] as String? ?? '',
              repo: repo.fullName,
              author: user?['login'] as String? ?? 'unknown',
              updatedAt: item['updated_at'] as String? ?? '',
              baseRef: base?['ref'] as String? ?? '',
              headRef: head?['ref'] as String? ?? '',
              labels: labelsJson
                  .whereType<Map<String, dynamic>>()
                  .map(
                    (l) => IssueLabel(
                      name: l['name'] as String? ?? '',
                      color: l['color'] as String? ?? '6cc79a',
                    ),
                  )
                  .toList(),
            ),
          );
        }
      } catch (e) {
        warnings.add('Pull requests fetch failed for ${repo.fullName}: $e');
      }
    });

    collected.sort((a, b) => b.updatedAt.compareTo(a.updatedAt));
    return collected;
  }

  Future<List<Contributor>> _fetchContributors(List<GitHubRepoDto> repos, List<String> warnings) async {
    final byLogin = <String, _MutableContributor>{};
    await _forEachBounded(repos, (repo) async {
      try {
        final res = await _fetcher(
          Uri.parse('$_apiBase/repos/${repo.fullName}/contributors?per_page=100&anon=0'),
          _headers(),
        );
        if (res.statusCode == 204 || res.statusCode == 404) return;
        if (res.statusCode != 200 || res.body is! List<dynamic>) {
          warnings.add('Contributors unavailable for ${repo.fullName} (HTTP ${res.statusCode}).');
          return;
        }
        for (final item in (res.body as List<dynamic>).whereType<Map<String, dynamic>>()) {
          final login = item['login'] as String? ?? '';
          if (login.isEmpty) continue;
          final count = item['contributions'] as int? ?? 0;
          final type = item['type'] as String? ?? 'User';
          final existing = byLogin[login];
          if (existing != null) {
            existing.contributions += count;
          } else {
            byLogin[login] = _MutableContributor(
              login: login,
              avatarUrl: item['avatar_url'] as String? ?? '',
              htmlUrl: item['html_url'] as String? ?? 'https://github.com/$login',
              contributions: count,
              isBot: type == 'Bot' || login.endsWith('[bot]'),
            );
          }
        }
      } catch (e) {
        warnings.add('Contributors fetch failed for ${repo.fullName}: $e');
      }
    });

    final result =
        byLogin.values
            .map(
              (c) => Contributor(
                login: c.login,
                avatarUrl: c.avatarUrl,
                htmlUrl: c.htmlUrl,
                contributions: c.contributions,
                isBot: c.isBot,
              ),
            )
            .toList()
          ..sort((a, b) => b.contributions.compareTo(a.contributions));
    return result;
  }

  Future<List<ReleaseEntry>> _fetchReleases(List<GitHubRepoDto> repos, List<String> warnings) async {
    final collected = <ReleaseEntry>[];
    await _forEachBounded(repos, (repo) async {
      try {
        final res = await _fetcher(
          Uri.parse('$_apiBase/repos/${repo.fullName}/releases?per_page=30'),
          _headers(),
        );
        if (res.statusCode == 404) return;
        if (res.statusCode != 200 || res.body is! List<dynamic>) {
          warnings.add('Releases unavailable for ${repo.fullName} (HTTP ${res.statusCode}).');
          return;
        }
        for (final item in (res.body as List<dynamic>).whereType<Map<String, dynamic>>()) {
          if (item['draft'] as bool? ?? false) continue;
          final publishedAt = item['published_at'] as String? ?? item['created_at'] as String? ?? '';
          collected.add(
            ReleaseEntry(
              id: item['id'] as int? ?? 0,
              repo: repo.fullName,
              tagName: item['tag_name'] as String? ?? '',
              name: item['name'] as String? ?? '',
              body: item['body'] as String? ?? '',
              htmlUrl: item['html_url'] as String? ?? '',
              publishedAt: publishedAt,
              prerelease: item['prerelease'] as bool? ?? false,
            ),
          );
        }
      } catch (e) {
        warnings.add('Releases fetch failed for ${repo.fullName}: $e');
      }
    });

    collected.sort((a, b) => b.publishedAt.compareTo(a.publishedAt));
    return collected.length > maxReleases ? collected.sublist(0, maxReleases) : collected;
  }

  Future<List<CommitEntry>> _fetchCommits(DateTime nowUtc, List<String> warnings) async {
    final since = nowUtc.subtract(const Duration(days: 7));
    final sinceDate =
        '${since.year.toString().padLeft(4, '0')}-'
        '${since.month.toString().padLeft(2, '0')}-'
        '${since.day.toString().padLeft(2, '0')}';

    final uri = Uri.parse(
      '$_apiBase/search/commits?q=org:$orgLogin+committer-date:>=$sinceDate&sort=committer-date&order=desc&per_page=50',
    );

    try {
      final res = await _fetcher(
        uri,
        _headers(accept: 'application/vnd.github.cloak-preview+json'),
      );
      if (res.statusCode != 200 || res.body is! Map<String, dynamic>) {
        warnings.add('Recent commits unavailable (HTTP ${res.statusCode}).');
        return const [];
      }
      final body = res.body as Map<String, dynamic>;
      final items = body['items'] as List<dynamic>? ?? const [];
      final commits = <CommitEntry>[];

      for (final item in items.whereType<Map<String, dynamic>>()) {
        final parents = item['parents'] as List<dynamic>? ?? const [];
        if (parents.length > 1) continue; // skip merge commits

        final commit = item['commit'] as Map<String, dynamic>? ?? const {};
        final message = commit['message'] as String? ?? '';
        final headline = message.split('\n').first.trim();
        final committer = commit['committer'] as Map<String, dynamic>? ?? const {};
        final author = item['author'] as Map<String, dynamic>?;
        final repo = item['repository'] as Map<String, dynamic>? ?? const {};

        commits.add(
          CommitEntry(
            sha: item['sha'] as String? ?? '',
            repo: repo['full_name'] as String? ?? '',
            headline: headline,
            author:
                author?['login'] as String? ?? (commit['author'] as Map<String, dynamic>?)?['name'] as String? ?? '',
            date: committer['date'] as String? ?? '',
            htmlUrl: item['html_url'] as String? ?? '',
          ),
        );
      }
      return commits;
    } catch (e) {
      warnings.add('Recent commits fetch failed: $e');
      return const [];
    }
  }

  Future<List<Map<String, dynamic>>> _fetchPaginated(Uri initialUri) async {
    final all = <Map<String, dynamic>>[];
    Uri? nextUri = initialUri;

    while (nextUri != null) {
      final res = await _fetcher(nextUri, _headers());
      if (res.statusCode != 200 || res.body is! List<dynamic>) {
        throw HttpException('HTTP ${res.statusCode} for $nextUri');
      }
      all.addAll((res.body as List<dynamic>).whereType<Map<String, dynamic>>());
      nextUri = _parseNextLink(res.linkHeader);
    }
    return all;
  }

  Uri? _parseNextLink(String? linkHeader) {
    if (linkHeader == null || linkHeader.isEmpty) return null;
    for (final part in linkHeader.split(',')) {
      final match = RegExp(r'<([^>]+)>;\s*rel="next"').firstMatch(part.trim());
      if (match != null) {
        return Uri.tryParse(match.group(1)!);
      }
    }
    return null;
  }

  Future<void> _forEachBounded<T>(List<T> items, Future<void> Function(T item) task) async {
    if (items.isEmpty) return;
    var index = 0;
    final workerCount = concurrency < items.length ? concurrency : items.length;
    await Future.wait(
      List.generate(workerCount, (_) async {
        while (index < items.length) {
          final current = items[index++];
          await task(current);
        }
      }),
    );
  }

  static Future<GitHubApiResponse> _defaultHttpFetcher(
    Uri uri,
    Map<String, String> headers,
  ) async {
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 15);
    try {
      final request = await client.getUrl(uri);
      headers.forEach(request.headers.set);
      final response = await request.close();
      final bodyText = await response.transform(utf8.decoder).join();
      Object? decoded;
      if (bodyText.isNotEmpty) {
        try {
          decoded = jsonDecode(bodyText);
        } catch (_) {
          decoded = bodyText;
        }
      }
      return GitHubApiResponse(
        statusCode: response.statusCode,
        body: decoded,
        linkHeader: response.headers.value('link'),
      );
    } finally {
      client.close(force: true);
    }
  }
}

class _MutableContributor {
  _MutableContributor({
    required this.login,
    required this.avatarUrl,
    required this.htmlUrl,
    required this.contributions,
    required this.isBot,
  });

  final String login;
  final String avatarUrl;
  final String htmlUrl;
  int contributions;
  final bool isBot;
}
