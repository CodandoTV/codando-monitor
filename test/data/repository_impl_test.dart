import 'package:codando_monitor_site/data/github_monitor_source.dart';
import 'package:codando_monitor_site/data/json_site_content_data_source.dart';
import 'package:codando_monitor_site/data/models/github_dto.dart';
import 'package:codando_monitor_site/data/repository_impl.dart';
import 'package:codando_monitor_site/domain/models/issue_label.dart';
import 'package:codando_monitor_site/domain/models/monitor_snapshot.dart';
import 'package:codando_monitor_site/domain/models/open_pull_request.dart';
import 'package:codando_monitor_site/domain/models/org_profile.dart';
import 'package:test/test.dart';

void main() {
  group('SiteContentRepositoryImpl', () {
    test('projects stars, top 8 repos, and attaches snapshot to both locales', () async {
      final repos = List.generate(
        10,
        (i) => GitHubRepoDto(
          name: 'repo-$i',
          fullName: 'CodandoTV/repo-$i',
          htmlUrl: 'https://github.com/CodandoTV/repo-$i',
          stargazersCount: i * 10,
          openIssuesCount: 0,
          language: 'Dart',
          archived: false,
          fork: false,
          description: '',
        ),
      );

      final raw = RawMonitorPayload(
        org: const OrgProfile(
          login: 'CodandoTV',
          name: 'CodandoTV',
          avatarUrl: '',
          htmlUrl: 'https://github.com/CodandoTV',
          publicRepos: 10,
        ),
        repos: repos,
        issues: const [],
        pullRequests: const [
          OpenPullRequest(
            id: 50,
            number: 7,
            title: 'Add PR panel',
            htmlUrl: 'https://github.com/CodandoTV/repo-1/pull/7',
            repo: 'CodandoTV/repo-1',
            author: 'alice',
            updatedAt: '2026-12-14T12:00:00Z',
            baseRef: 'main',
            headRef: 'feat/pr-panel',
            labels: [IssueLabel(name: 'ui', color: '6cc79a')],
          ),
        ],
        contributors: const [],
        releases: const [],
        commits: const [],
        fetchedAtIso: '2026-12-14T15:00:00Z',
        warnings: const [],
      );

      final snapshot = SiteContentRepositoryImpl.projectSnapshot(raw);
      expect(snapshot.stars.total, 450);
      expect(snapshot.stars.repoCount, 10);
      expect(snapshot.stars.topRepos, hasLength(8));
      expect(snapshot.stars.topRepos.first.stars, 90);
      expect(snapshot.pullRequests.totalOpen, 1);
      expect(snapshot.pullRequests.countsByRepo.single.repo, 'CodandoTV/repo-1');
      expect(snapshot.pullRequests.countsByRepo.single.count, 1);

      final roundTripped = MonitorSnapshot.fromJson(snapshot.toJson());
      expect(roundTripped.pullRequests.totalOpen, 1);
      expect(roundTripped.pullRequests.items.single.headRef, 'feat/pr-panel');
      expect(roundTripped.pullRequests.items.single.baseRef, 'main');

      final repo = await SiteContentRepositoryImpl.load(
        content: const JsonSiteContentDataSource(),
        github: GitHubMonitorSource(environment: {'MONITOR_SKIP_GITHUB': '1'}),
      );
      expect(repo.contentFor('pt-BR').snapshot.org.login, 'CodandoTV');
      expect(repo.contentFor('en').snapshot.org.login, 'CodandoTV');
    });
  });
}
