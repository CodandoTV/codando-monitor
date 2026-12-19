import 'package:codando_monitor_site/domain/models/issue_repo_count.dart';
import 'package:codando_monitor_site/domain/models/open_issue.dart';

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
