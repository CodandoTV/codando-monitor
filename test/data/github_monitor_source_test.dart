import 'package:codando_monitor_site/data/github_monitor_source.dart';
import 'package:codando_monitor_site/data/models/github_dto.dart';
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

    test('defaults maxIssues and maxPullRequests to 10', () {
      final source = GitHubMonitorSource(environment: const {});
      expect(source.maxIssues, 10);
      expect(source.maxPullRequests, 10);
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
  });
}
