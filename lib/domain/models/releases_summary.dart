import 'package:codando_monitor_site/domain/models/release_entry.dart';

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
