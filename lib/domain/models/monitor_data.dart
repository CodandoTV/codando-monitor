/// Immutable domain models for the CodandoTV GitHub monitor snapshot.
///
/// All models support `toJson()` / `fromJson()` for Jaspr `@client` island hydration.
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

class OrgProfile {
  const OrgProfile({
    required this.login,
    required this.name,
    required this.avatarUrl,
    required this.htmlUrl,
    required this.publicRepos,
  });

  factory OrgProfile.fromJson(Map<String, dynamic> json) {
    return OrgProfile(
      login: json['login'] as String? ?? 'CodandoTV',
      name: json['name'] as String? ?? 'CodandoTV',
      avatarUrl: json['avatarUrl'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? 'https://github.com/CodandoTV',
      publicRepos: json['publicRepos'] as int? ?? 0,
    );
  }

  final String login;
  final String name;
  final String avatarUrl;
  final String htmlUrl;
  final int publicRepos;

  Map<String, dynamic> toJson() => {
    'login': login,
    'name': name,
    'avatarUrl': avatarUrl,
    'htmlUrl': htmlUrl,
    'publicRepos': publicRepos,
  };
}

class StarsSummary {
  const StarsSummary({
    required this.total,
    required this.repoCount,
    required this.topRepos,
  });

  factory StarsSummary.fromJson(Map<String, dynamic> json) {
    return StarsSummary(
      total: json['total'] as int? ?? 0,
      repoCount: json['repoCount'] as int? ?? 0,
      topRepos: (json['topRepos'] as List<dynamic>? ?? const [])
          .map((e) => RepoSummary.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }

  final int total;
  final int repoCount;
  final List<RepoSummary> topRepos;

  Map<String, dynamic> toJson() => {
    'total': total,
    'repoCount': repoCount,
    'topRepos': topRepos.map((e) => e.toJson()).toList(),
  };
}

class RepoSummary {
  const RepoSummary({
    required this.name,
    required this.fullName,
    required this.htmlUrl,
    required this.stars,
    required this.openIssues,
    required this.language,
    required this.archived,
    required this.fork,
    required this.description,
  });

  factory RepoSummary.fromJson(Map<String, dynamic> json) {
    return RepoSummary(
      name: json['name'] as String? ?? '',
      fullName: json['fullName'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? '',
      stars: json['stars'] as int? ?? 0,
      openIssues: json['openIssues'] as int? ?? 0,
      language: json['language'] as String?,
      archived: json['archived'] as bool? ?? false,
      fork: json['fork'] as bool? ?? false,
      description: json['description'] as String? ?? '',
    );
  }

  final String name;
  final String fullName;
  final String htmlUrl;
  final int stars;
  final int openIssues;
  final String? language;
  final bool archived;
  final bool fork;
  final String description;

  Map<String, dynamic> toJson() => {
    'name': name,
    'fullName': fullName,
    'htmlUrl': htmlUrl,
    'stars': stars,
    'openIssues': openIssues,
    'language': language,
    'archived': archived,
    'fork': fork,
    'description': description,
  };
}

class IssuesSummary {
  const IssuesSummary({
    required this.totalOpen,
    required this.items,
    required this.countsByRepo,
  });

  factory IssuesSummary.fromJson(Map<String, dynamic> json) {
    return IssuesSummary(
      totalOpen: json['totalOpen'] as int? ?? 0,
      items: (json['items'] as List<dynamic>? ?? const [])
          .map((e) => OpenIssue.fromJson(e as Map<String, dynamic>))
          .toList(),
      countsByRepo: (json['countsByRepo'] as List<dynamic>? ?? const [])
          .map((e) => IssueRepoCount.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }

  final int totalOpen;
  final List<OpenIssue> items;
  final List<IssueRepoCount> countsByRepo;

  Map<String, dynamic> toJson() => {
    'totalOpen': totalOpen,
    'items': items.map((e) => e.toJson()).toList(),
    'countsByRepo': countsByRepo.map((e) => e.toJson()).toList(),
  };
}

class IssueRepoCount {
  const IssueRepoCount({required this.repo, required this.count});

  factory IssueRepoCount.fromJson(Map<String, dynamic> json) {
    return IssueRepoCount(
      repo: json['repo'] as String? ?? '',
      count: json['count'] as int? ?? 0,
    );
  }

  final String repo;
  final int count;

  Map<String, dynamic> toJson() => {'repo': repo, 'count': count};
}

class OpenIssue {
  const OpenIssue({
    required this.id,
    required this.number,
    required this.title,
    required this.htmlUrl,
    required this.repo,
    required this.author,
    required this.comments,
    required this.updatedAt,
    required this.labels,
    this.milestone,
  });

  factory OpenIssue.fromJson(Map<String, dynamic> json) {
    return OpenIssue(
      id: json['id'] as int? ?? 0,
      number: json['number'] as int? ?? 0,
      title: json['title'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? '',
      repo: json['repo'] as String? ?? '',
      author: json['author'] as String? ?? '',
      comments: json['comments'] as int? ?? 0,
      updatedAt: json['updatedAt'] as String? ?? '',
      labels: (json['labels'] as List<dynamic>? ?? const [])
          .map((e) => IssueLabel.fromJson(e as Map<String, dynamic>))
          .toList(),
      milestone: json['milestone'] != null ? IssueMilestone.fromJson(json['milestone'] as Map<String, dynamic>) : null,
    );
  }

  final int id;
  final int number;
  final String title;
  final String htmlUrl;
  final String repo;
  final String author;
  final int comments;
  final String updatedAt;
  final List<IssueLabel> labels;
  final IssueMilestone? milestone;

  Map<String, dynamic> toJson() => {
    'id': id,
    'number': number,
    'title': title,
    'htmlUrl': htmlUrl,
    'repo': repo,
    'author': author,
    'comments': comments,
    'updatedAt': updatedAt,
    'labels': labels.map((e) => e.toJson()).toList(),
    'milestone': milestone?.toJson(),
  };
}

class IssueLabel {
  const IssueLabel({required this.name, required this.color});

  factory IssueLabel.fromJson(Map<String, dynamic> json) {
    return IssueLabel(
      name: json['name'] as String? ?? '',
      color: json['color'] as String? ?? '6cc79a',
    );
  }

  final String name;
  final String color;

  Map<String, dynamic> toJson() => {'name': name, 'color': color};
}

class IssueMilestone {
  const IssueMilestone({required this.title, this.dueOn});

  factory IssueMilestone.fromJson(Map<String, dynamic> json) {
    return IssueMilestone(
      title: json['title'] as String? ?? '',
      dueOn: json['dueOn'] as String?,
    );
  }

  final String title;
  final String? dueOn;

  Map<String, dynamic> toJson() => {'title': title, 'dueOn': dueOn};
}

class MilestoneGroup {
  const MilestoneGroup({
    required this.title,
    required this.dueOn,
    required this.issues,
  });

  final String? title;
  final String? dueOn;
  final List<OpenIssue> issues;
}

class PullRequestsSummary {
  const PullRequestsSummary({
    required this.totalOpen,
    required this.items,
    required this.countsByRepo,
  });

  factory PullRequestsSummary.fromJson(Map<String, dynamic> json) {
    return PullRequestsSummary(
      totalOpen: json['totalOpen'] as int? ?? 0,
      items: (json['items'] as List<dynamic>? ?? const [])
          .map((e) => OpenPullRequest.fromJson(e as Map<String, dynamic>))
          .toList(),
      countsByRepo: (json['countsByRepo'] as List<dynamic>? ?? const [])
          .map((e) => PullRequestRepoCount.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }

  final int totalOpen;
  final List<OpenPullRequest> items;
  final List<PullRequestRepoCount> countsByRepo;

  Map<String, dynamic> toJson() => {
    'totalOpen': totalOpen,
    'items': items.map((e) => e.toJson()).toList(),
    'countsByRepo': countsByRepo.map((e) => e.toJson()).toList(),
  };
}

class PullRequestRepoCount {
  const PullRequestRepoCount({required this.repo, required this.count});

  factory PullRequestRepoCount.fromJson(Map<String, dynamic> json) {
    return PullRequestRepoCount(
      repo: json['repo'] as String? ?? '',
      count: json['count'] as int? ?? 0,
    );
  }

  final String repo;
  final int count;

  Map<String, dynamic> toJson() => {'repo': repo, 'count': count};
}

class OpenPullRequest {
  const OpenPullRequest({
    required this.id,
    required this.number,
    required this.title,
    required this.htmlUrl,
    required this.repo,
    required this.author,
    required this.updatedAt,
    required this.baseRef,
    required this.headRef,
    required this.labels,
  });

  factory OpenPullRequest.fromJson(Map<String, dynamic> json) {
    return OpenPullRequest(
      id: json['id'] as int? ?? 0,
      number: json['number'] as int? ?? 0,
      title: json['title'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? '',
      repo: json['repo'] as String? ?? '',
      author: json['author'] as String? ?? '',
      updatedAt: json['updatedAt'] as String? ?? '',
      baseRef: json['baseRef'] as String? ?? '',
      headRef: json['headRef'] as String? ?? '',
      labels: (json['labels'] as List<dynamic>? ?? const [])
          .map((e) => IssueLabel.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }

  final int id;
  final int number;
  final String title;
  final String htmlUrl;
  final String repo;
  final String author;
  final String updatedAt;
  final String baseRef;
  final String headRef;
  final List<IssueLabel> labels;

  Map<String, dynamic> toJson() => {
    'id': id,
    'number': number,
    'title': title,
    'htmlUrl': htmlUrl,
    'repo': repo,
    'author': author,
    'updatedAt': updatedAt,
    'baseRef': baseRef,
    'headRef': headRef,
    'labels': labels.map((e) => e.toJson()).toList(),
  };
}

class ContributorsSummary {
  const ContributorsSummary({required this.total, required this.items});

  factory ContributorsSummary.fromJson(Map<String, dynamic> json) {
    return ContributorsSummary(
      total: json['total'] as int? ?? 0,
      items: (json['items'] as List<dynamic>? ?? const [])
          .map((e) => Contributor.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }

  final int total;
  final List<Contributor> items;

  Map<String, dynamic> toJson() => {
    'total': total,
    'items': items.map((e) => e.toJson()).toList(),
  };
}

class Contributor {
  const Contributor({
    required this.login,
    required this.avatarUrl,
    required this.htmlUrl,
    required this.contributions,
    required this.isBot,
  });

  factory Contributor.fromJson(Map<String, dynamic> json) {
    return Contributor(
      login: json['login'] as String? ?? '',
      avatarUrl: json['avatarUrl'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? '',
      contributions: json['contributions'] as int? ?? 0,
      isBot: json['isBot'] as bool? ?? false,
    );
  }

  final String login;
  final String avatarUrl;
  final String htmlUrl;
  final int contributions;
  final bool isBot;

  Map<String, dynamic> toJson() => {
    'login': login,
    'avatarUrl': avatarUrl,
    'htmlUrl': htmlUrl,
    'contributions': contributions,
    'isBot': isBot,
  };
}

class ReleasesSummary {
  const ReleasesSummary({required this.total, required this.items});

  factory ReleasesSummary.fromJson(Map<String, dynamic> json) {
    return ReleasesSummary(
      total: json['total'] as int? ?? 0,
      items: (json['items'] as List<dynamic>? ?? const [])
          .map((e) => ReleaseEntry.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }

  final int total;
  final List<ReleaseEntry> items;

  Map<String, dynamic> toJson() => {
    'total': total,
    'items': items.map((e) => e.toJson()).toList(),
  };
}

class ReleaseEntry {
  const ReleaseEntry({
    required this.id,
    required this.repo,
    required this.tagName,
    required this.name,
    required this.body,
    required this.htmlUrl,
    required this.publishedAt,
    required this.prerelease,
  });

  factory ReleaseEntry.fromJson(Map<String, dynamic> json) {
    return ReleaseEntry(
      id: json['id'] as int? ?? 0,
      repo: json['repo'] as String? ?? '',
      tagName: json['tagName'] as String? ?? '',
      name: json['name'] as String? ?? '',
      body: json['body'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? '',
      publishedAt: json['publishedAt'] as String? ?? '',
      prerelease: json['prerelease'] as bool? ?? false,
    );
  }

  final int id;
  final String repo;
  final String tagName;
  final String name;
  final String body;
  final String htmlUrl;
  final String publishedAt;
  final bool prerelease;

  Map<String, dynamic> toJson() => {
    'id': id,
    'repo': repo,
    'tagName': tagName,
    'name': name,
    'body': body,
    'htmlUrl': htmlUrl,
    'publishedAt': publishedAt,
    'prerelease': prerelease,
  };
}

class ActivitySummary {
  const ActivitySummary({required this.totalCommits, required this.items});

  factory ActivitySummary.fromJson(Map<String, dynamic> json) {
    return ActivitySummary(
      totalCommits: json['totalCommits'] as int? ?? 0,
      items: (json['items'] as List<dynamic>? ?? const [])
          .map((e) => CommitEntry.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }

  final int totalCommits;
  final List<CommitEntry> items;

  Map<String, dynamic> toJson() => {
    'totalCommits': totalCommits,
    'items': items.map((e) => e.toJson()).toList(),
  };
}

class CommitEntry {
  const CommitEntry({
    required this.sha,
    required this.repo,
    required this.headline,
    required this.author,
    required this.date,
    required this.htmlUrl,
  });

  factory CommitEntry.fromJson(Map<String, dynamic> json) {
    return CommitEntry(
      sha: json['sha'] as String? ?? '',
      repo: json['repo'] as String? ?? '',
      headline: json['headline'] as String? ?? '',
      author: json['author'] as String? ?? '',
      date: json['date'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? '',
    );
  }

  final String sha;
  final String repo;
  final String headline;
  final String author;
  final String date;
  final String htmlUrl;

  Map<String, dynamic> toJson() => {
    'sha': sha,
    'repo': repo,
    'headline': headline,
    'author': author,
    'date': date,
    'htmlUrl': htmlUrl,
  };
}
