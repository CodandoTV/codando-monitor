import 'package:codando_monitor_site/domain/models/commit_entry.dart';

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
