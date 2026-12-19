import 'package:codando_monitor_site/domain/issue_organizer.dart';
import 'package:codando_monitor_site/domain/models/issue_milestone.dart';
import 'package:codando_monitor_site/domain/models/open_issue.dart';
import 'package:test/test.dart';

OpenIssue _issue({
  required int id,
  required String repo,
  String? milestoneTitle,
  String? dueOn,
}) {
  return OpenIssue(
    id: id,
    number: id,
    title: 'Issue $id',
    htmlUrl: 'https://github.com/$repo/issues/$id',
    repo: repo,
    author: 'dev',
    comments: 0,
    updatedAt: '2026-12-01T00:00:00Z',
    labels: const [],
    milestone: milestoneTitle != null ? IssueMilestone(title: milestoneTitle, dueOn: dueOn) : null,
  );
}

void main() {
  group('IssueOrganizer', () {
    test('filterByRepo returns all when repo is all or empty', () {
      final issues = [
        _issue(id: 1, repo: 'CodandoTV/a'),
        _issue(id: 2, repo: 'CodandoTV/b'),
      ];
      expect(IssueOrganizer.filterByRepo(issues, 'all'), hasLength(2));
      expect(IssueOrganizer.filterByRepo(issues, ' ALL '), hasLength(2));
      expect(IssueOrganizer.filterByRepo(issues, ''), hasLength(2));
      expect(IssueOrganizer.filterByRepo(issues, 'CodandoTV/a'), hasLength(1));
    });

    test('filterByRepo matches selected repository case-insensitively and excludes other repos milestones', () {
      final issues = [
        _issue(id: 1, repo: 'CodandoTV/roper', milestoneTitle: '1.0.0'),
        _issue(id: 2, repo: 'CodandoTV/codando-monitor', milestoneTitle: '2.0.0'),
        _issue(id: 3, repo: 'CodandoTV/roper'),
      ];

      final filtered = IssueOrganizer.filterByRepo(issues, ' codandotv/roper ');
      expect(filtered.map((i) => i.id).toList(), [1, 3]);
      expect(filtered.every((i) => i.repo == 'CodandoTV/roper'), isTrue);

      final groups = IssueOrganizer.groupByMilestone(filtered);
      expect(groups.map((g) => g.title).toList(), ['1.0.0', null]);
    });

    test('groupByMilestone sorts naturally and places no-milestone last', () {
      final issues = [
        _issue(id: 1, repo: 'CodandoTV/a', milestoneTitle: '10.0.0v'),
        _issue(id: 2, repo: 'CodandoTV/a'),
        _issue(id: 3, repo: 'CodandoTV/a', milestoneTitle: '2.1.0v', dueOn: '2026-12-20T00:00:00Z'),
        _issue(id: 4, repo: 'CodandoTV/a', milestoneTitle: '1.1.0v'),
        _issue(id: 5, repo: 'CodandoTV/a', milestoneTitle: '2.1.0v', dueOn: '2026-12-30T00:00:00Z'),
      ];

      final groups = IssueOrganizer.groupByMilestone(issues);
      expect(groups.map((g) => g.title).toList(), ['1.1.0v', '2.1.0v', '10.0.0v', null]);
      expect(groups[1].dueOn, '2026-12-20T00:00:00Z');
      expect(groups[1].issues, hasLength(2));
    });

    test('issueCounts aggregates and sorts descending by count', () {
      final issues = [
        _issue(id: 1, repo: 'CodandoTV/a'),
        _issue(id: 2, repo: 'CodandoTV/b'),
        _issue(id: 3, repo: 'CodandoTV/b'),
      ];
      final counts = IssueOrganizer.issueCounts(issues);
      expect(counts.first.repo, 'CodandoTV/b');
      expect(counts.first.count, 2);
      expect(counts.last.repo, 'CodandoTV/a');
      expect(counts.last.count, 1);
    });

    test('issuesTarget returns org search or repo issues URL', () {
      expect(
        IssueOrganizer.issuesTarget(orgLogin: 'CodandoTV', repo: 'all'),
        'https://github.com/search?q=org%3ACodandoTV+is%3Aissue+is%3Aopen&type=issues',
      );
      expect(
        IssueOrganizer.issuesTarget(orgLogin: 'CodandoTV', repo: 'CodandoTV/codando-monitor'),
        'https://github.com/CodandoTV/codando-monitor/issues',
      );
    });
  });
}
