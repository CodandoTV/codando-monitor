import 'package:codando_monitor_site/domain/models/open_pull_request.dart';
import 'package:codando_monitor_site/domain/pull_request_organizer.dart';
import 'package:test/test.dart';

OpenPullRequest _pr({
  required int id,
  required String repo,
  String author = 'dev',
  String? headRef,
}) {
  return OpenPullRequest(
    id: id,
    number: id,
    title: 'PR $id',
    htmlUrl: 'https://github.com/$repo/pull/$id',
    repo: repo,
    author: author,
    updatedAt: '2026-12-01T00:00:00Z',
    baseRef: 'main',
    headRef: headRef ?? 'feat/pr-$id',
    labels: const [],
  );
}

void main() {
  group('PullRequestOrganizer', () {
    test('isRenovate and filterRenovate exclude Renovate PRs unless includeRenovate is true', () {
      final prs = [
        _pr(id: 1, repo: 'CodandoTV/roper', author: 'alice'),
        _pr(id: 2, repo: 'CodandoTV/roper', author: 'renovate[bot]', headRef: 'renovate/jaspr-0.x'),
        _pr(id: 3, repo: 'CodandoTV/alpha', author: 'renovate', headRef: 'chore/deps'),
        _pr(id: 4, repo: 'CodandoTV/beta', author: 'bob', headRef: 'renovate/major-dart'),
      ];

      expect(PullRequestOrganizer.isRenovate(prs[0]), isFalse);
      expect(PullRequestOrganizer.isRenovate(prs[1]), isTrue);
      expect(PullRequestOrganizer.isRenovate(prs[2]), isTrue);
      expect(PullRequestOrganizer.isRenovate(prs[3]), isTrue);

      final withoutRenovate = PullRequestOrganizer.filterRenovate(prs, includeRenovate: false);
      expect(withoutRenovate.map((p) => p.id).toList(), [1]);

      final withRenovate = PullRequestOrganizer.filterRenovate(prs, includeRenovate: true);
      expect(withRenovate.map((p) => p.id).toList(), [1, 2, 3, 4]);
    });

    test('filterByRepo returns all when repo is all or empty and matches case-insensitively', () {
      final prs = [
        _pr(id: 1, repo: 'CodandoTV/roper'),
        _pr(id: 2, repo: 'CodandoTV/codando-monitor'),
        _pr(id: 3, repo: 'CodandoTV/roper'),
      ];

      expect(PullRequestOrganizer.filterByRepo(prs, 'all'), hasLength(3));
      expect(PullRequestOrganizer.filterByRepo(prs, ' ALL '), hasLength(3));
      expect(PullRequestOrganizer.filterByRepo(prs, ''), hasLength(3));

      final filtered = PullRequestOrganizer.filterByRepo(prs, ' codandotv/roper ');
      expect(filtered.map((p) => p.id).toList(), [1, 3]);
    });

    test('pullRequestCounts aggregates and sorts descending by count then alphabetically', () {
      final prs = [
        _pr(id: 1, repo: 'CodandoTV/zebra'),
        _pr(id: 2, repo: 'CodandoTV/alpha'),
        _pr(id: 3, repo: 'CodandoTV/beta'),
        _pr(id: 4, repo: 'CodandoTV/beta'),
      ];

      final counts = PullRequestOrganizer.pullRequestCounts(prs);
      expect(counts.map((c) => '${c.repo}:${c.count}').toList(), [
        'CodandoTV/beta:2',
        'CodandoTV/alpha:1',
        'CodandoTV/zebra:1',
      ]);
    });

    test('pullRequestsTarget excludes Renovate by default and includes it when includeRenovate is true', () {
      expect(
        PullRequestOrganizer.pullRequestsTarget(orgLogin: 'CodandoTV', repo: 'all'),
        'https://github.com/search?q=org%3ACodandoTV+is%3Apr+is%3Aopen+draft%3Afalse+-author%3Aapp%2Frenovate&type=pullrequests',
      );
      expect(
        PullRequestOrganizer.pullRequestsTarget(orgLogin: 'CodandoTV', repo: 'all', includeRenovate: true),
        'https://github.com/search?q=org%3ACodandoTV+is%3Apr+is%3Aopen+draft%3Afalse&type=pullrequests',
      );
      expect(
        PullRequestOrganizer.pullRequestsTarget(orgLogin: 'CodandoTV', repo: 'CodandoTV/codando-monitor'),
        'https://github.com/CodandoTV/codando-monitor/pulls?q=is%3Apr+is%3Aopen+draft%3Afalse+-author%3Aapp%2Frenovate',
      );
      expect(
        PullRequestOrganizer.pullRequestsTarget(
          orgLogin: 'CodandoTV',
          repo: 'CodandoTV/codando-monitor',
          includeRenovate: true,
        ),
        'https://github.com/CodandoTV/codando-monitor/pulls?q=is%3Apr+is%3Aopen+draft%3Afalse',
      );
    });
  });
}
