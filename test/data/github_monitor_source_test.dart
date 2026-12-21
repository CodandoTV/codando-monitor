import 'package:codando_monitor_site/data/github_monitor_source.dart';
import 'package:codando_monitor_site/data/models/github_dto.dart';
import 'package:codando_monitor_site/domain/models/commit_entry.dart';
import 'package:codando_monitor_site/domain/models/contributor.dart';
import 'package:codando_monitor_site/domain/models/open_issue.dart';
import 'package:codando_monitor_site/domain/models/open_pull_request.dart';
import 'package:codando_monitor_site/domain/models/org_profile.dart';
import 'package:codando_monitor_site/domain/models/release_entry.dart';
import 'package:test/test.dart';

void main() {
  group('GitHubMonitorSource', () {
    test('skips network when MONITOR_SKIP_GITHUB=1', () async {
      final source = GitHubMonitorSource(
        environment: {'MONITOR_SKIP_GITHUB': '1'},
        now: () => DateTime.utc(2026, 12, 14, 15, 0),
      );

      final payload = await source.fetch();
      expect(payload.repos, isEmpty);
      expect(payload.pullRequests, isEmpty);
      expect(payload.warnings, isNotEmpty);
      expect(payload.fetchedAtIso, '2026-12-14T15:00:00.000Z');
    });

    test('keeps non-Renovate pull requests when Renovate PRs outnumber the initial display limit', () async {
      final source = GitHubMonitorSource(
        environment: const {},
        now: () => DateTime.utc(2026, 12, 14, 15, 0),
        fetcher: (uri, headers) async {
          final path = uri.path;
          if (path == '/orgs/CodandoTV/repos') {
            return const GitHubApiResponse(
              statusCode: 200,
              body: [
                {'name': 'bots', 'full_name': 'CodandoTV/bots', 'open_issues_count': 12, 'fork': false},
                {'name': 'app', 'full_name': 'CodandoTV/app', 'open_issues_count': 1, 'fork': false},
              ],
            );
          }
          if (path == '/repos/CodandoTV/bots/pulls') {
            return GitHubApiResponse(
              statusCode: 200,
              body: [
                for (var i = 0; i < 12; i++)
                  {
                    'id': 1000 + i,
                    'number': i,
                    'title': 'Update dependency $i',
                    'user': {'login': 'renovate[bot]'},
                    'head': {'ref': 'renovate/dep-$i'},
                    'base': {'ref': 'main'},
                    'updated_at': '2026-12-14T10:00:00Z',
                  },
              ],
            );
          }
          if (path == '/repos/CodandoTV/app/pulls') {
            return const GitHubApiResponse(
              statusCode: 200,
              body: [
                {
                  'id': 1,
                  'number': 8,
                  'title': 'Human pull request',
                  'user': {'login': 'alice'},
                  'head': {'ref': 'feat/panel'},
                  'base': {'ref': 'main'},
                  'updated_at': '2026-12-01T10:00:00Z',
                },
              ],
            );
          }
          if (path.endsWith('/issues') || path.endsWith('/contributors') || path.endsWith('/releases')) {
            return const GitHubApiResponse(statusCode: 200, body: []);
          }
          return const GitHubApiResponse(statusCode: 404, body: null);
        },
      );

      final payload = await source.fetch();
      expect(payload.pullRequests, hasLength(13));
      expect(payload.pullRequests.map((pr) => pr.title), contains('Human pull request'));
    });

    test('paginates repos, filters PRs from issues, excludes draft PRs/releases, and skips merge commits', () async {
      final source = GitHubMonitorSource(
        environment: const {},
        now: () => DateTime.utc(2026, 12, 14, 15, 0),
        fetcher: (uri, headers) async {
          final path = uri.path;
          final page = uri.queryParameters['page'];

          if (path == '/orgs/CodandoTV') {
            return const GitHubApiResponse(
              statusCode: 200,
              body: {
                'login': 'CodandoTV',
                'name': 'CodandoTV',
                'avatar_url': 'https://github.com/CodandoTV.png',
                'html_url': 'https://github.com/CodandoTV',
                'public_repos': 2,
              },
            );
          }

          if (path == '/orgs/CodandoTV/repos' && page == null) {
            return const GitHubApiResponse(
              statusCode: 200,
              linkHeader: '<https://api.github.com/orgs/CodandoTV/repos?page=2>; rel="next"',
              body: [
                {
                  'name': 'alpha',
                  'full_name': 'CodandoTV/alpha',
                  'html_url': 'https://github.com/CodandoTV/alpha',
                  'stargazers_count': 10,
                  'open_issues_count': 1,
                  'language': 'Dart',
                  'archived': false,
                  'fork': false,
                  'description': 'Alpha repo',
                },
              ],
            );
          }

          if (path == '/orgs/CodandoTV/repos' && page == '2') {
            return const GitHubApiResponse(
              statusCode: 200,
              body: [
                {
                  'name': 'forked',
                  'full_name': 'CodandoTV/forked',
                  'html_url': 'https://github.com/CodandoTV/forked',
                  'stargazers_count': 5,
                  'open_issues_count': 0,
                  'language': 'Dart',
                  'archived': false,
                  'fork': true,
                  'description': 'Forked repo',
                },
              ],
            );
          }

          if (path == '/repos/CodandoTV/alpha/issues') {
            return const GitHubApiResponse(
              statusCode: 200,
              body: [
                {
                  'id': 1,
                  'number': 10,
                  'title': 'Real issue',
                  'html_url': 'https://github.com/CodandoTV/alpha/issues/10',
                  'user': {'login': 'alice'},
                  'comments': 2,
                  'updated_at': '2026-12-14T10:00:00Z',
                  'labels': [],
                },
                {
                  'id': 2,
                  'number': 11,
                  'title': 'Pull request',
                  'html_url': 'https://github.com/CodandoTV/alpha/pull/11',
                  'pull_request': {'url': '...'},
                  'user': {'login': 'bob'},
                  'comments': 0,
                  'updated_at': '2026-12-14T11:00:00Z',
                  'labels': [],
                },
              ],
            );
          }

          if (path == '/repos/CodandoTV/alpha/pulls') {
            return const GitHubApiResponse(
              statusCode: 200,
              body: [
                {
                  'id': 201,
                  'number': 11,
                  'title': 'Ready pull request',
                  'html_url': 'https://github.com/CodandoTV/alpha/pull/11',
                  'draft': false,
                  'user': {'login': 'bob'},
                  'updated_at': '2026-12-14T11:00:00Z',
                  'base': {'ref': 'main'},
                  'head': {'ref': 'feat/ready'},
                  'labels': [
                    {'name': 'enhancement', 'color': 'a2eeef'},
                  ],
                },
                {
                  'id': 202,
                  'number': 12,
                  'title': 'WIP draft pull request',
                  'html_url': 'https://github.com/CodandoTV/alpha/pull/12',
                  'draft': true,
                  'user': {'login': 'charlie'},
                  'updated_at': '2026-12-14T12:00:00Z',
                  'base': {'ref': 'main'},
                  'head': {'ref': 'feat/wip'},
                  'labels': [],
                },
              ],
            );
          }

          if (path == '/repos/CodandoTV/alpha/contributors') {
            return const GitHubApiResponse(
              statusCode: 200,
              body: [
                {
                  'login': 'alice',
                  'avatar_url': 'https://a/alice.png',
                  'html_url': 'https://github.com/alice',
                  'contributions': 12,
                  'type': 'User',
                },
              ],
            );
          }

          if (path == '/repos/CodandoTV/alpha/releases') {
            return const GitHubApiResponse(
              statusCode: 200,
              body: [
                {
                  'id': 100,
                  'tag_name': 'v1.0.0',
                  'name': 'v1.0.0',
                  'body': 'Initial release',
                  'html_url': 'https://github.com/CodandoTV/alpha/releases/tag/v1.0.0',
                  'published_at': '2026-12-14T09:00:00Z',
                  'prerelease': false,
                  'draft': false,
                },
                {
                  'id': 101,
                  'tag_name': 'v1.1.0-draft',
                  'name': 'Draft',
                  'body': '',
                  'html_url': '',
                  'published_at': '2026-12-14T10:00:00Z',
                  'prerelease': false,
                  'draft': true,
                },
              ],
            );
          }

          if (path == '/search/commits') {
            return const GitHubApiResponse(
              statusCode: 200,
              body: {
                'items': [
                  {
                    'sha': 'abc',
                    'html_url': 'https://github.com/CodandoTV/alpha/commit/abc',
                    'parents': [
                      {'sha': 'p1'},
                    ],
                    'commit': {
                      'message': 'feat: add feature',
                      'committer': {'date': '2026-12-14T08:00:00Z'},
                      'author': {'name': 'Alice'},
                    },
                    'author': {'login': 'alice'},
                    'repository': {'full_name': 'CodandoTV/alpha'},
                  },
                  {
                    'sha': 'def',
                    'html_url': 'https://github.com/CodandoTV/alpha/commit/def',
                    'parents': [
                      {'sha': 'p1'},
                      {'sha': 'p2'},
                    ],
                    'commit': {
                      'message': 'Merge pull request #11',
                      'committer': {'date': '2026-12-14T09:00:00Z'},
                      'author': {'name': 'Alice'},
                    },
                    'author': {'login': 'alice'},
                    'repository': {'full_name': 'CodandoTV/alpha'},
                  },
                ],
              },
            );
          }

          return const GitHubApiResponse(statusCode: 404, body: null);
        },
      );

      final payload = await source.fetch();
      expect(payload.warnings, isEmpty);
      expect(payload.repos, hasLength(2));
      expect(payload.issues, hasLength(1));
      expect(payload.issues.first.title, 'Real issue');
      expect(payload.pullRequests, hasLength(1));
      expect(payload.pullRequests.first.title, 'Ready pull request');
      expect(payload.pullRequests.first.author, 'bob');
      expect(payload.pullRequests.first.baseRef, 'main');
      expect(payload.pullRequests.first.headRef, 'feat/ready');
      expect(payload.pullRequests.first.labels.single.name, 'enhancement');
      expect(payload.contributors, hasLength(1));
      expect(payload.releases, hasLength(1));
      expect(payload.releases.first.tagName, 'v1.0.0');
      expect(payload.commits, hasLength(1));
      expect(payload.commits.first.headline, 'feat: add feature');
    });

    test('excludes merged and closed pull requests from open pull requests', () async {
      final source = GitHubMonitorSource(
        orgLogin: 'CodandoTV',
        now: () => DateTime.utc(2026, 12, 14, 12),
        fetcher: (uri, headers) async {
          final path = uri.path;
          if (path == '/orgs/CodandoTV') {
            return const GitHubApiResponse(statusCode: 200, body: {'login': 'CodandoTV'});
          }
          if (path == '/orgs/CodandoTV/repos') {
            return const GitHubApiResponse(
              statusCode: 200,
              body: [
                {'name': 'alpha', 'full_name': 'CodandoTV/alpha', 'open_issues_count': 3, 'fork': false},
              ],
            );
          }
          if (path == '/repos/CodandoTV/alpha/pulls') {
            return const GitHubApiResponse(
              statusCode: 200,
              body: [
                {
                  'id': 301,
                  'number': 21,
                  'title': 'Open PR',
                  'html_url': 'https://github.com/CodandoTV/alpha/pull/21',
                  'draft': false,
                  'state': 'open',
                  'merged_at': null,
                  'updated_at': '2026-12-14T10:00:00Z',
                  'user': {'login': 'alice'},
                  'base': {'ref': 'main'},
                  'head': {'ref': 'feat/open'},
                },
                {
                  'id': 302,
                  'number': 22,
                  'title': 'Already merged PR',
                  'html_url': 'https://github.com/CodandoTV/alpha/pull/22',
                  'draft': false,
                  'state': 'open',
                  'merged_at': '2026-12-14T09:30:00Z',
                  'updated_at': '2026-12-14T09:30:00Z',
                  'user': {'login': 'bob'},
                  'base': {'ref': 'main'},
                  'head': {'ref': 'feat/merged'},
                },
                {
                  'id': 303,
                  'number': 23,
                  'title': 'Closed PR',
                  'html_url': 'https://github.com/CodandoTV/alpha/pull/23',
                  'draft': false,
                  'state': 'closed',
                  'merged_at': null,
                  'updated_at': '2026-12-14T09:00:00Z',
                  'user': {'login': 'carol'},
                  'base': {'ref': 'main'},
                  'head': {'ref': 'feat/closed'},
                },
              ],
            );
          }
          return const GitHubApiResponse(statusCode: 200, body: []);
        },
      );

      final payload = await source.fetch();
      expect(payload.pullRequests, hasLength(1));
      expect(payload.pullRequests.single.title, 'Open PR');
    });
  });

  group('Model fromJson conversion', () {
    test('converts GitHub API maps and preserves toJson hydration round-trips', () {
      final pr = OpenPullRequest.fromJson(
        const {
          'id': 201,
          'number': 11,
          'title': 'Ready pull request',
          'html_url': 'https://github.com/CodandoTV/alpha/pull/11',
          'user': {'login': 'bob'},
          'updated_at': '2026-12-14T11:00:00Z',
          'base': {'ref': 'main'},
          'head': {'ref': 'feat/ready'},
          'labels': [
            {'name': 'enhancement', 'color': 'a2eeef'},
          ],
        },
        repo: 'CodandoTV/alpha',
      );
      expect(pr.repo, 'CodandoTV/alpha');
      expect(pr.author, 'bob');
      expect(pr.baseRef, 'main');
      expect(pr.headRef, 'feat/ready');
      expect(pr.labels.single.name, 'enhancement');
      expect(OpenPullRequest.fromJson(pr.toJson()).toJson(), pr.toJson());

      final issue = OpenIssue.fromJson(
        const {
          'id': 1,
          'number': 10,
          'title': 'Real issue',
          'html_url': 'https://github.com/CodandoTV/alpha/issues/10',
          'user': {'login': 'alice'},
          'comments': 2,
          'updated_at': '2026-12-14T10:00:00Z',
          'labels': [
            {'name': 'bug', 'color': 'd73a4a'},
          ],
          'milestone': {'title': '1.0.0', 'due_on': '2026-12-31T00:00:00Z'},
        },
        repo: 'CodandoTV/alpha',
      );
      expect(issue.author, 'alice');
      expect(issue.milestone?.dueOn, '2026-12-31T00:00:00Z');
      expect(OpenIssue.fromJson(issue.toJson()).toJson(), issue.toJson());

      final org = OrgProfile.fromJson(const {
        'login': 'CodandoTV',
        'name': '  ',
        'avatar_url': 'https://github.com/CodandoTV.png',
        'html_url': 'https://github.com/CodandoTV',
        'public_repos': 12,
      });
      expect(org.name, 'CodandoTV');
      expect(org.publicRepos, 12);
      expect(OrgProfile.fromJson(org.toJson()).toJson(), org.toJson());

      final contributor = Contributor.fromJson(const {
        'login': 'renovate[bot]',
        'avatar_url': 'https://a/renovate.png',
        'contributions': 5,
        'type': 'Bot',
      });
      expect(contributor.isBot, isTrue);
      expect(contributor.htmlUrl, 'https://github.com/renovate[bot]');
      expect(Contributor.fromJson(contributor.toJson()).toJson(), contributor.toJson());

      final release = ReleaseEntry.fromJson(
        const {
          'id': 100,
          'tag_name': 'v1.0.0',
          'name': 'Release 1.0.0',
          'body': 'Notes',
          'html_url': 'https://github.com/CodandoTV/alpha/releases/tag/v1.0.0',
          'created_at': '2026-12-14T09:00:00Z',
          'prerelease': true,
        },
        repo: 'CodandoTV/alpha',
      );
      expect(release.tagName, 'v1.0.0');
      expect(release.publishedAt, '2026-12-14T09:00:00Z');
      expect(ReleaseEntry.fromJson(release.toJson()).toJson(), release.toJson());

      final commit = CommitEntry.fromJson(const {
        'sha': 'abc',
        'html_url': 'https://github.com/CodandoTV/alpha/commit/abc',
        'commit': {
          'message': 'feat: add feature\n\ndetailed body',
          'committer': {'date': '2026-12-14T08:00:00Z'},
          'author': {'name': 'Alice'},
        },
        'author': {'login': 'alice'},
        'repository': {'full_name': 'CodandoTV/alpha'},
      });
      expect(commit.headline, 'feat: add feature');
      expect(commit.author, 'alice');
      expect(commit.repo, 'CodandoTV/alpha');
      expect(CommitEntry.fromJson(commit.toJson()).toJson(), commit.toJson());
    });
  });
}
