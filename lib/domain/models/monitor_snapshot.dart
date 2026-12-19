import 'package:codando_monitor_site/domain/models/activity_summary.dart';
import 'package:codando_monitor_site/domain/models/contributors_summary.dart';
import 'package:codando_monitor_site/domain/models/issues_summary.dart';
import 'package:codando_monitor_site/domain/models/org_profile.dart';
import 'package:codando_monitor_site/domain/models/pull_requests_summary.dart';
import 'package:codando_monitor_site/domain/models/releases_summary.dart';
import 'package:codando_monitor_site/domain/models/stars_summary.dart';

/// Immutable domain model for the CodandoTV GitHub monitor snapshot.
///
/// Supports `toJson()` / `fromJson()` for Jaspr `@client` island hydration.
class MonitorSnapshot {
  const MonitorSnapshot({
    required this.org,
    required this.stars,
    required this.issues,
    this.pullRequests = const PullRequestsSummary(totalOpen: 0, items: [], countsByRepo: []),
    required this.contributors,
    required this.releases,
    required this.activity,
    required this.fetchedAtIso,
    required this.warnings,
  });

  factory MonitorSnapshot.empty({
    String fetchedAtIso = '',
    List<String> warnings = const [],
  }) {
    return MonitorSnapshot(
      org: const OrgProfile(
        login: 'CodandoTV',
        name: 'CodandoTV',
        avatarUrl: 'https://github.com/CodandoTV.png',
        htmlUrl: 'https://github.com/CodandoTV',
        publicRepos: 0,
      ),
      stars: const StarsSummary(total: 0, repoCount: 0, topRepos: []),
      issues: const IssuesSummary(totalOpen: 0, items: [], countsByRepo: []),
      pullRequests: const PullRequestsSummary(totalOpen: 0, items: [], countsByRepo: []),
      contributors: const ContributorsSummary(total: 0, items: []),
      releases: const ReleasesSummary(total: 0, items: []),
      activity: const ActivitySummary(totalCommits: 0, items: []),
      fetchedAtIso: fetchedAtIso,
      warnings: warnings,
    );
  }

  factory MonitorSnapshot.fromJson(Map<String, dynamic> json) {
    return MonitorSnapshot(
      org: OrgProfile.fromJson(json['org'] as Map<String, dynamic>),
      stars: StarsSummary.fromJson(json['stars'] as Map<String, dynamic>),
      issues: IssuesSummary.fromJson(json['issues'] as Map<String, dynamic>),
      pullRequests: json['pullRequests'] != null
          ? PullRequestsSummary.fromJson(json['pullRequests'] as Map<String, dynamic>)
          : const PullRequestsSummary(totalOpen: 0, items: [], countsByRepo: []),
      contributors: ContributorsSummary.fromJson(json['contributors'] as Map<String, dynamic>),
      releases: ReleasesSummary.fromJson(json['releases'] as Map<String, dynamic>),
      activity: ActivitySummary.fromJson(json['activity'] as Map<String, dynamic>),
      fetchedAtIso: json['fetchedAtIso'] as String? ?? '',
      warnings: (json['warnings'] as List<dynamic>? ?? const []).cast<String>(),
    );
  }

  final OrgProfile org;
  final StarsSummary stars;
  final IssuesSummary issues;
  final PullRequestsSummary pullRequests;
  final ContributorsSummary contributors;
  final ReleasesSummary releases;
  final ActivitySummary activity;
  final String fetchedAtIso;
  final List<String> warnings;

  Map<String, dynamic> toJson() => {
    'org': org.toJson(),
    'stars': stars.toJson(),
    'issues': issues.toJson(),
    'pullRequests': pullRequests.toJson(),
    'contributors': contributors.toJson(),
    'releases': releases.toJson(),
    'activity': activity.toJson(),
    'fetchedAtIso': fetchedAtIso,
    'warnings': warnings,
  };
}
