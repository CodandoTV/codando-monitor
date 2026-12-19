import 'package:codando_monitor_site/domain/models/activity_summary.dart';
import 'package:codando_monitor_site/domain/models/commit_entry.dart';
import 'package:codando_monitor_site/domain/models/contributors_summary.dart';
import 'package:codando_monitor_site/domain/models/issues_summary.dart';
import 'package:codando_monitor_site/domain/models/monitor_snapshot.dart';
import 'package:codando_monitor_site/domain/models/org_profile.dart';
import 'package:codando_monitor_site/domain/models/release_entry.dart';
import 'package:codando_monitor_site/domain/models/releases_summary.dart';
import 'package:codando_monitor_site/domain/models/stars_summary.dart';
import 'package:codando_monitor_site/domain/whatsapp_digest.dart';
import 'package:test/test.dart';

void main() {
  group('WhatsAppDigest', () {
    test('caps releases at 2 per repo and 4 total, and skips bump commits', () {
      final snapshot = MonitorSnapshot(
        org: const OrgProfile(
          login: 'CodandoTV',
          name: 'CodandoTV',
          avatarUrl: '',
          htmlUrl: 'https://github.com/CodandoTV',
          publicRepos: 12,
        ),
        stars: const StarsSummary(total: 1234, repoCount: 12, topRepos: []),
        issues: const IssuesSummary(totalOpen: 5, items: [], countsByRepo: []),
        contributors: const ContributorsSummary(total: 15, items: []),
        releases: const ReleasesSummary(
          total: 5,
          items: [
            ReleaseEntry(
              id: 1,
              repo: 'CodandoTV/a',
              tagName: 'v1.0.0',
              name: 'v1.0.0',
              body: '',
              htmlUrl: 'https://r/1',
              publishedAt: '',
              prerelease: false,
            ),
            ReleaseEntry(
              id: 2,
              repo: 'CodandoTV/a',
              tagName: 'v1.0.1',
              name: 'v1.0.1',
              body: '',
              htmlUrl: 'https://r/2',
              publishedAt: '',
              prerelease: false,
            ),
            ReleaseEntry(
              id: 3,
              repo: 'CodandoTV/a',
              tagName: 'v1.0.2',
              name: 'v1.0.2',
              body: '',
              htmlUrl: 'https://r/3',
              publishedAt: '',
              prerelease: false,
            ),
            ReleaseEntry(
              id: 4,
              repo: 'CodandoTV/b',
              tagName: 'v2.0.0',
              name: 'v2.0.0',
              body: '',
              htmlUrl: 'https://r/4',
              publishedAt: '',
              prerelease: false,
            ),
            ReleaseEntry(
              id: 5,
              repo: 'CodandoTV/c',
              tagName: 'v3.0.0',
              name: 'v3.0.0',
              body: '',
              htmlUrl: 'https://r/5',
              publishedAt: '',
              prerelease: false,
            ),
          ],
        ),
        activity: const ActivitySummary(
          totalCommits: 3,
          items: [
            CommitEntry(
              sha: '1',
              repo: 'CodandoTV/a',
              headline: 'chore: bump version to 1.0.2',
              author: 'bot',
              date: '',
              htmlUrl: '',
            ),
            CommitEntry(
              sha: '2',
              repo: 'CodandoTV/a',
              headline: 'feat: add bilingual dashboard',
              author: 'dev',
              date: '',
              htmlUrl: '',
            ),
            CommitEntry(
              sha: '3',
              repo: 'CodandoTV/b',
              headline: 'fix: handle empty milestones',
              author: 'dev',
              date: '',
              htmlUrl: '',
            ),
          ],
        ),
        fetchedAtIso: '2026-12-14T15:00:00Z',
        warnings: const [],
      );

      final message = WhatsAppDigest.buildMessage(snapshot);
      expect(message, contains('🚀 *Novidades da CodandoTV*'));
      expect(message, contains('📦 *Releases*'));
      expect(message, isNot(contains('v1.0.2')));
      expect(message, contains('🛠️ *Código em movimento*'));
      expect(message, isNot(contains('bump version')));
      expect(message, contains('feat: add bilingual dashboard'));
      expect(message, contains('*1.234* estrelas em *12* repositórios • *15* contribuidores'));
      expect(message, contains('agent-skills'));
    });

    test('renders fallback when no releases or commits exist', () {
      final message = WhatsAppDigest.buildMessage(MonitorSnapshot.empty());
      expect(message, contains('Seguimos evoluindo nossos projetos open-source no GitHub:'));
      expect(message, contains('https://github.com/CodandoTV'));
    });
  });
}
