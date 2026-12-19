import 'package:codando_monitor_site/domain/models/open_pull_request.dart';
import 'package:codando_monitor_site/domain/models/pull_request_repo_count.dart';

/// Pure Dart helpers for filtering and counting open pull requests by repository and bot source.
abstract final class PullRequestOrganizer {
  /// Returns `true` when [pr] was opened by Renovate (`renovate[bot]` / `renovate`)
  /// or originates from a `renovate/*` branch.
  static bool isRenovate(OpenPullRequest pr) {
    final author = pr.author.trim().toLowerCase();
    final head = pr.headRef.trim().toLowerCase();
    return author == 'renovate' ||
        author == 'renovate[bot]' ||
        author == 'renovate-bot' ||
        author.startsWith('renovate[') ||
        head.startsWith('renovate/');
  }

  /// Excludes Renovate pull requests from [pullRequests] unless [includeRenovate] is `true`.
  static List<OpenPullRequest> filterRenovate(
    List<OpenPullRequest> pullRequests, {
    required bool includeRenovate,
  }) {
    if (includeRenovate) return pullRequests;
    return pullRequests.where((pr) => !isRenovate(pr)).toList();
  }

  /// Filters [pullRequests] to [repo] (trimmed, case-insensitive) when non-empty and not `'all'`.
  static List<OpenPullRequest> filterByRepo(List<OpenPullRequest> pullRequests, String repo) {
    final normalized = repo.trim().toLowerCase();
    if (normalized.isEmpty || normalized == 'all') return pullRequests;
    return pullRequests.where((pr) => pr.repo.trim().toLowerCase() == normalized).toList();
  }

  /// Computes per-repository pull request counts sorted descending by count, then alphabetically.
  static List<PullRequestRepoCount> pullRequestCounts(List<OpenPullRequest> pullRequests) {
    final map = <String, int>{};
    for (final pr in pullRequests) {
      map[pr.repo] = (map[pr.repo] ?? 0) + 1;
    }
    final entries = map.entries.map((e) => PullRequestRepoCount(repo: e.key, count: e.value)).toList()
      ..sort((a, b) {
        final byCount = b.count.compareTo(a.count);
        return byCount != 0 ? byCount : a.repo.compareTo(b.repo);
      });
    return entries;
  }

  /// Returns the GitHub non-draft open pull requests URL for [repo] (or org-wide search when `'all'`),
  /// excluding Renovate PRs unless [includeRenovate] is `true`.
  static String pullRequestsTarget({
    required String orgLogin,
    required String repo,
    bool includeRenovate = false,
  }) {
    final renovateClause = includeRenovate ? '' : '+-author%3Aapp%2Frenovate';
    if (repo.isEmpty || repo == 'all') {
      return 'https://github.com/search?q=org%3A$orgLogin+is%3Apr+is%3Aopen+draft%3Afalse$renovateClause&type=pullrequests';
    }
    return 'https://github.com/$repo/pulls?q=is%3Apr+is%3Aopen+draft%3Afalse$renovateClause';
  }
}
