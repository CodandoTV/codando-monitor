import 'package:codando_monitor_site/domain/models/repo_summary.dart';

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
