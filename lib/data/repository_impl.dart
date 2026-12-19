import 'package:codando_monitor_site/data/github_monitor_source.dart';
import 'package:codando_monitor_site/data/json_site_content_data_source.dart';
import 'package:codando_monitor_site/domain/issue_organizer.dart';
import 'package:codando_monitor_site/domain/models/activity_summary.dart';
import 'package:codando_monitor_site/domain/models/contributors_summary.dart';
import 'package:codando_monitor_site/domain/models/issues_summary.dart';
import 'package:codando_monitor_site/domain/models/monitor_snapshot.dart';
import 'package:codando_monitor_site/domain/models/pull_requests_summary.dart';
import 'package:codando_monitor_site/domain/models/releases_summary.dart';
import 'package:codando_monitor_site/domain/models/repo_summary.dart';
import 'package:codando_monitor_site/domain/models/site_catalog.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:codando_monitor_site/domain/models/stars_summary.dart';
import 'package:codando_monitor_site/domain/pull_request_organizer.dart';
import 'package:codando_monitor_site/domain/repository.dart';

/// Combines localized JSON content with the projected GitHub [MonitorSnapshot].
class SiteContentRepositoryImpl implements SiteContentRepository {
  SiteContentRepositoryImpl._(this._catalog);

  final SiteCatalog _catalog;

  static Future<SiteContentRepositoryImpl> load({
    required JsonSiteContentDataSource content,
    required GitHubMonitorSource github,
  }) async {
    final baseCatalog = await content.load();
    final raw = await github.fetch();
    final snapshot = projectSnapshot(raw);

    final enrichedContents = <String, SiteContent>{
      for (final entry in baseCatalog.contentsByLang.entries) entry.key: entry.value.withSnapshot(snapshot),
    };

    return SiteContentRepositoryImpl._(
      SiteCatalog(
        contentsByLang: enrichedContents,
        pages: baseCatalog.pages,
        defaultLang: baseCatalog.defaultLang,
      ),
    );
  }

  /// Projects raw GitHub DTOs into the UI-ready [MonitorSnapshot].
  static MonitorSnapshot projectSnapshot(RawMonitorPayload raw) {
    final repoSummaries =
        raw.repos
            .map(
              (r) => RepoSummary(
                name: r.name,
                fullName: r.fullName,
                htmlUrl: r.htmlUrl,
                stars: r.stargazersCount,
                openIssues: r.openIssuesCount,
                language: r.language,
                archived: r.archived,
                fork: r.fork,
                description: r.description,
              ),
            )
            .toList()
          ..sort((a, b) => b.stars.compareTo(a.stars));

    final totalStars = repoSummaries.fold<int>(0, (sum, r) => sum + r.stars);
    final topRepos = repoSummaries.length > 8 ? repoSummaries.sublist(0, 8) : repoSummaries;

    final issueCounts = IssueOrganizer.issueCounts(raw.issues);
    final pullRequestCounts = PullRequestOrganizer.pullRequestCounts(raw.pullRequests);

    return MonitorSnapshot(
      org: raw.org,
      stars: StarsSummary(
        total: totalStars,
        repoCount: repoSummaries.length,
        topRepos: topRepos,
      ),
      issues: IssuesSummary(
        totalOpen: raw.issues.length,
        items: raw.issues,
        countsByRepo: issueCounts,
      ),
      pullRequests: PullRequestsSummary(
        totalOpen: raw.pullRequests.length,
        items: raw.pullRequests,
        countsByRepo: pullRequestCounts,
      ),
      contributors: ContributorsSummary(
        total: raw.contributors.length,
        items: raw.contributors,
      ),
      releases: ReleasesSummary(
        total: raw.releases.length,
        items: raw.releases,
      ),
      activity: ActivitySummary(
        totalCommits: raw.commits.length,
        items: raw.commits,
      ),
      fetchedAtIso: raw.fetchedAtIso,
      warnings: raw.warnings,
    );
  }

  @override
  SiteCatalog get catalog => _catalog;

  @override
  Map<String, SiteContent> get contents => _catalog.contentsByLang;

  @override
  List<SitePage> get pages => _catalog.pages;

  @override
  SiteContent get defaultContent => _catalog.defaultContent;

  @override
  SitePage get defaultPage => _catalog.defaultPage;

  @override
  SiteContent contentFor(String lang) => _catalog.contentFor(lang);
}
