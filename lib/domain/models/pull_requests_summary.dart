import 'package:codando_monitor_site/domain/models/open_pull_request.dart';
import 'package:codando_monitor_site/domain/models/pull_request_repo_count.dart';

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
