import 'package:codando_monitor_site/domain/formatters.dart';
import 'package:codando_monitor_site/domain/models/monitor_snapshot.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:jaspr/dom.dart';
import 'package:jaspr/jaspr.dart';

/// Three KPI summary cards: Open issues, Total stars, and Contributors.
class StatCards extends StatelessComponent {
  const StatCards({
    required this.content,
    required this.snapshot,
    super.key,
  });

  final SiteContent content;
  final MonitorSnapshot snapshot;

  @override
  Component build(BuildContext context) {
    final copy = content.copy;
    final lang = content.lang;

    final starsHint = MonitorFormatters.interpolate(
      copy.statTotalStarsHint,
      {'repos': MonitorFormatters.formatInt(snapshot.stars.repoCount, lang: lang)},
    );

    return section(classes: 'stats-grid', [
      _statCard(
        label: copy.statOpenIssues,
        value: MonitorFormatters.formatInt(snapshot.issues.totalOpen, lang: lang),
        hint: copy.statOpenIssuesHint,
      ),
      _statCard(
        label: copy.statTotalStars,
        value: MonitorFormatters.formatInt(snapshot.stars.total, lang: lang),
        hint: starsHint,
      ),
      _statCard(
        label: copy.statContributors,
        value: MonitorFormatters.formatInt(snapshot.contributors.total, lang: lang),
        hint: copy.statContributorsHint,
      ),
    ]);
  }

  Component _statCard({
    required String label,
    required String value,
    required String hint,
  }) {
    return div(classes: 'card stat-card', [
      span(classes: 'stat-label', [Component.text(label)]),
      strong(classes: 'stat-value', [Component.text(value)]),
      if (hint.isNotEmpty) span(classes: 'stat-hint', [Component.text(hint)]),
    ]);
  }
}
