import 'package:codando_monitor_site/domain/models/contributor.dart';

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
