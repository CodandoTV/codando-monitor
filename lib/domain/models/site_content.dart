import 'package:codando_monitor_site/domain/models/monitor_snapshot.dart';

enum PageId {
  home('home')
  ;

  const PageId(this.id);
  final String id;

  static PageId fromId(String id) {
    return PageId.values.firstWhere(
      (value) => value.id == id,
      orElse: () => throw FormatException('Unknown page id: $id'),
    );
  }
}

class SiteLinks {
  const SiteLinks({
    required this.siteUrl,
    required this.orgUrl,
    required this.repoUrl,
  });

  factory SiteLinks.fromJson(Map<String, dynamic> json) {
    return SiteLinks(
      siteUrl: json['siteUrl'] as String? ?? '',
      orgUrl: json['orgUrl'] as String? ?? '',
      repoUrl: json['repoUrl'] as String? ?? '',
    );
  }

  final String siteUrl;
  final String orgUrl;
  final String repoUrl;
}

class DashboardCopy {
  const DashboardCopy({
    required this.reposCount,
    required this.updatedAt,
    required this.warningsPrefix,
    required this.statOpenIssues,
    required this.statOpenIssuesHint,
    required this.statTotalStars,
    required this.statTotalStarsHint,
    required this.statContributors,
    required this.statContributorsHint,
    required this.contributorsTitle,
    required this.contributorsEmpty,
    required this.contributorsShowLess,
    required this.botBadge,
    required this.issuesTitle,
    required this.issuesAllRepos,
    required this.issuesViewOnGithub,
    required this.issuesEmpty,
    required this.issuesEmptyRepo,
    required this.issuesNoMilestone,
    required this.issuesDue,
    required this.issuesShowAll,
    required this.issuesShowLess,
    required this.issuesComments,
    required this.pullRequestsTitle,
    required this.pullRequestsAllRepos,
    required this.pullRequestsRenovate,
    required this.pullRequestsViewOnGithub,
    required this.pullRequestsEmpty,
    required this.pullRequestsEmptyRepo,
    required this.pullRequestsShowAll,
    required this.pullRequestsShowLess,
    required this.releasesTitle,
    required this.releasesEmpty,
    required this.releasesPrerelease,
    required this.releasesExpandNotes,
    required this.releasesCollapseNotes,
    required this.releasesShowMore,
    required this.releasesShowLess,
    required this.reposTitle,
    required this.reposEmpty,
    required this.reposArchived,
    required this.reposFork,
    required this.whatsappGenerate,
    required this.whatsappTitle,
    required this.whatsappSubtitle,
    required this.whatsappCopy,
    required this.whatsappCopied,
    required this.whatsappOpen,
    required this.whatsappClose,
    required this.footerSource,
  });

  factory DashboardCopy.fromJson(Map<String, dynamic> json) {
    return DashboardCopy(
      reposCount: json['reposCount'] as String? ?? '{n} repos',
      updatedAt: json['updatedAt'] as String? ?? 'Updated {time}',
      warningsPrefix: json['warningsPrefix'] as String? ?? 'Partial data:',
      statOpenIssues: json['statOpenIssues'] as String? ?? 'Open issues',
      statOpenIssuesHint: json['statOpenIssuesHint'] as String? ?? '',
      statTotalStars: json['statTotalStars'] as String? ?? 'Total stars',
      statTotalStarsHint: json['statTotalStarsHint'] as String? ?? '{repos} repositories',
      statContributors: json['statContributors'] as String? ?? 'Contributors',
      statContributorsHint: json['statContributorsHint'] as String? ?? '',
      contributorsTitle: json['contributorsTitle'] as String? ?? 'Contributors',
      contributorsEmpty: json['contributorsEmpty'] as String? ?? 'No contributors found.',
      contributorsShowLess: json['contributorsShowLess'] as String? ?? 'Show less',
      botBadge: json['botBadge'] as String? ?? 'bot',
      issuesTitle: json['issuesTitle'] as String? ?? 'Open issues',
      issuesAllRepos: json['issuesAllRepos'] as String? ?? 'All repositories',
      issuesViewOnGithub: json['issuesViewOnGithub'] as String? ?? 'View on GitHub',
      issuesEmpty: json['issuesEmpty'] as String? ?? 'No open issues.',
      issuesEmptyRepo: json['issuesEmptyRepo'] as String? ?? 'No open issues in this repository.',
      issuesNoMilestone: json['issuesNoMilestone'] as String? ?? 'No milestone',
      issuesDue: json['issuesDue'] as String? ?? 'Due {date}',
      issuesShowAll: json['issuesShowAll'] as String? ?? 'Show all ({n})',
      issuesShowLess: json['issuesShowLess'] as String? ?? 'Show less',
      issuesComments: json['issuesComments'] as String? ?? '{n} comments',
      pullRequestsTitle: json['pullRequestsTitle'] as String? ?? 'Open pull requests',
      pullRequestsAllRepos: json['pullRequestsAllRepos'] as String? ?? 'All repositories',
      pullRequestsRenovate: json['pullRequestsRenovate'] as String? ?? 'Renovate',
      pullRequestsViewOnGithub: json['pullRequestsViewOnGithub'] as String? ?? 'View on GitHub',
      pullRequestsEmpty: json['pullRequestsEmpty'] as String? ?? 'No open pull requests.',
      pullRequestsEmptyRepo: json['pullRequestsEmptyRepo'] as String? ?? 'No open pull requests in this repository.',
      pullRequestsShowAll: json['pullRequestsShowAll'] as String? ?? 'Show all ({n})',
      pullRequestsShowLess: json['pullRequestsShowLess'] as String? ?? 'Show less',
      releasesTitle: json['releasesTitle'] as String? ?? 'Latest releases',
      releasesEmpty: json['releasesEmpty'] as String? ?? 'No releases found.',
      releasesPrerelease: json['releasesPrerelease'] as String? ?? 'pre-release',
      releasesExpandNotes: json['releasesExpandNotes'] as String? ?? 'Expand notes',
      releasesCollapseNotes: json['releasesCollapseNotes'] as String? ?? 'Collapse notes',
      releasesShowMore: json['releasesShowMore'] as String? ?? 'Show more ({n})',
      releasesShowLess: json['releasesShowLess'] as String? ?? 'Show less',
      reposTitle: json['reposTitle'] as String? ?? 'Top repositories',
      reposEmpty: json['reposEmpty'] as String? ?? 'No repositories found.',
      reposArchived: json['reposArchived'] as String? ?? 'archived',
      reposFork: json['reposFork'] as String? ?? 'fork',
      whatsappGenerate: json['whatsappGenerate'] as String? ?? 'Generate message',
      whatsappTitle: json['whatsappTitle'] as String? ?? 'WhatsApp community update',
      whatsappSubtitle: json['whatsappSubtitle'] as String? ?? '',
      whatsappCopy: json['whatsappCopy'] as String? ?? 'Copy',
      whatsappCopied: json['whatsappCopied'] as String? ?? 'Copied!',
      whatsappOpen: json['whatsappOpen'] as String? ?? 'Open in WhatsApp',
      whatsappClose: json['whatsappClose'] as String? ?? 'Close',
      footerSource: json['footerSource'] as String? ?? '',
    );
  }

  final String reposCount;
  final String updatedAt;
  final String warningsPrefix;
  final String statOpenIssues;
  final String statOpenIssuesHint;
  final String statTotalStars;
  final String statTotalStarsHint;
  final String statContributors;
  final String statContributorsHint;
  final String contributorsTitle;
  final String contributorsEmpty;
  final String contributorsShowLess;
  final String botBadge;
  final String issuesTitle;
  final String issuesAllRepos;
  final String issuesViewOnGithub;
  final String issuesEmpty;
  final String issuesEmptyRepo;
  final String issuesNoMilestone;
  final String issuesDue;
  final String issuesShowAll;
  final String issuesShowLess;
  final String issuesComments;
  final String pullRequestsTitle;
  final String pullRequestsAllRepos;
  final String pullRequestsRenovate;
  final String pullRequestsViewOnGithub;
  final String pullRequestsEmpty;
  final String pullRequestsEmptyRepo;
  final String pullRequestsShowAll;
  final String pullRequestsShowLess;
  final String releasesTitle;
  final String releasesEmpty;
  final String releasesPrerelease;
  final String releasesExpandNotes;
  final String releasesCollapseNotes;
  final String releasesShowMore;
  final String releasesShowLess;
  final String reposTitle;
  final String reposEmpty;
  final String reposArchived;
  final String reposFork;
  final String whatsappGenerate;
  final String whatsappTitle;
  final String whatsappSubtitle;
  final String whatsappCopy;
  final String whatsappCopied;
  final String whatsappOpen;
  final String whatsappClose;
  final String footerSource;

  Map<String, dynamic> toJson() => {
    'reposCount': reposCount,
    'updatedAt': updatedAt,
    'warningsPrefix': warningsPrefix,
    'statOpenIssues': statOpenIssues,
    'statOpenIssuesHint': statOpenIssuesHint,
    'statTotalStars': statTotalStars,
    'statTotalStarsHint': statTotalStarsHint,
    'statContributors': statContributors,
    'statContributorsHint': statContributorsHint,
    'contributorsTitle': contributorsTitle,
    'contributorsEmpty': contributorsEmpty,
    'contributorsShowLess': contributorsShowLess,
    'botBadge': botBadge,
    'issuesTitle': issuesTitle,
    'issuesAllRepos': issuesAllRepos,
    'issuesViewOnGithub': issuesViewOnGithub,
    'issuesEmpty': issuesEmpty,
    'issuesEmptyRepo': issuesEmptyRepo,
    'issuesNoMilestone': issuesNoMilestone,
    'issuesDue': issuesDue,
    'issuesShowAll': issuesShowAll,
    'issuesShowLess': issuesShowLess,
    'issuesComments': issuesComments,
    'pullRequestsTitle': pullRequestsTitle,
    'pullRequestsAllRepos': pullRequestsAllRepos,
    'pullRequestsRenovate': pullRequestsRenovate,
    'pullRequestsViewOnGithub': pullRequestsViewOnGithub,
    'pullRequestsEmpty': pullRequestsEmpty,
    'pullRequestsEmptyRepo': pullRequestsEmptyRepo,
    'pullRequestsShowAll': pullRequestsShowAll,
    'pullRequestsShowLess': pullRequestsShowLess,
    'releasesTitle': releasesTitle,
    'releasesEmpty': releasesEmpty,
    'releasesPrerelease': releasesPrerelease,
    'releasesExpandNotes': releasesExpandNotes,
    'releasesCollapseNotes': releasesCollapseNotes,
    'releasesShowMore': releasesShowMore,
    'releasesShowLess': releasesShowLess,
    'reposTitle': reposTitle,
    'reposEmpty': reposEmpty,
    'reposArchived': reposArchived,
    'reposFork': reposFork,
    'whatsappGenerate': whatsappGenerate,
    'whatsappTitle': whatsappTitle,
    'whatsappSubtitle': whatsappSubtitle,
    'whatsappCopy': whatsappCopy,
    'whatsappCopied': whatsappCopied,
    'whatsappOpen': whatsappOpen,
    'whatsappClose': whatsappClose,
    'footerSource': footerSource,
  };
}

class SiteContent {
  const SiteContent({
    required this.lang,
    required this.langLabel,
    required this.ogLocale,
    required this.switchLabel,
    required this.skipLink,
    required this.title,
    required this.description,
    required this.links,
    required this.copy,
    required this.snapshot,
  });

  final String lang;
  final String langLabel;
  final String ogLocale;
  final String switchLabel;
  final String skipLink;
  final String title;
  final String description;
  final SiteLinks links;
  final DashboardCopy copy;
  final MonitorSnapshot snapshot;

  SiteContent withSnapshot(MonitorSnapshot nextSnapshot) {
    return SiteContent(
      lang: lang,
      langLabel: langLabel,
      ogLocale: ogLocale,
      switchLabel: switchLabel,
      skipLink: skipLink,
      title: title,
      description: description,
      links: links,
      copy: copy,
      snapshot: nextSnapshot,
    );
  }
}
