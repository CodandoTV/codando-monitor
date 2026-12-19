import 'package:codando_monitor_site/domain/formatters.dart';
import 'package:codando_monitor_site/domain/models/contributors_summary.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:jaspr/dom.dart';
import 'package:jaspr/jaspr.dart';

/// Interactive `@client` strip showing top 5 contributors with a `+N` / "Show less" toggle.
@client
class ContributorsStrip extends StatefulComponent {
  const ContributorsStrip({
    required this.lang,
    required this.contributorsJson,
    required this.copyJson,
    super.key,
  });

  final String lang;
  final Map<String, dynamic> contributorsJson;
  final Map<String, dynamic> copyJson;

  @override
  State<ContributorsStrip> createState() => _ContributorsStripState();
}

class _ContributorsStripState extends State<ContributorsStrip> {
  static const _initialLimit = 5;
  bool _expanded = false;

  @override
  Component build(BuildContext context) {
    final summary = ContributorsSummary.fromJson(component.contributorsJson);
    final copy = DashboardCopy.fromJson(component.copyJson);
    final items = summary.items;

    final visible = _expanded || items.length <= _initialLimit ? items : items.sublist(0, _initialLimit);
    final remaining = items.length - _initialLimit;

    return section(classes: 'card contributors-card', [
      div(classes: 'card-header', [
        h2(classes: 'card-title', [Component.text(copy.contributorsTitle)]),
      ]),
      if (items.isEmpty)
        p(classes: 'empty-state', [Component.text(copy.contributorsEmpty)])
      else
        div(classes: 'contributors-strip', [
          for (final c in visible)
            a(
              href: c.htmlUrl,
              target: Target.blank,
              attributes: {'rel': 'noopener noreferrer'},
              classes: 'contributor-pill',
              [
                if (c.avatarUrl.isNotEmpty)
                  img(
                    src: c.avatarUrl,
                    alt: c.login,
                    classes: 'contributor-avatar',
                    width: 24,
                    height: 24,
                  ),
                span(classes: 'contributor-login', [Component.text(c.login)]),
                if (c.isBot) span(classes: 'badge badge-muted', [Component.text(copy.botBadge)]),
                span(classes: 'contributor-count', [
                  Component.text(MonitorFormatters.formatInt(c.contributions, lang: component.lang)),
                ]),
              ],
            ),
          if (remaining > 0)
            button(
              type: ButtonType.button,
              classes: 'btn btn-ghost btn-sm',
              onClick: () => setState(() => _expanded = !_expanded),
              [
                Component.text(_expanded ? copy.contributorsShowLess : '+$remaining'),
              ],
            ),
        ]),
    ]);
  }
}
