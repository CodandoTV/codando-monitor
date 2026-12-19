import 'package:codando_monitor_site/domain/formatters.dart';
import 'package:codando_monitor_site/domain/models/release_entry.dart';
import 'package:codando_monitor_site/domain/models/releases_summary.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:codando_monitor_site/domain/release_notes.dart';
import 'package:jaspr/dom.dart';
import 'package:jaspr/jaspr.dart';

/// Interactive `@client` card displaying latest releases with per-release
/// note expansion and a "Show more" toggle.
@client
class ReleasesCard extends StatefulComponent {
  const ReleasesCard({
    required this.lang,
    required this.releasesJson,
    required this.copyJson,
    super.key,
  });

  final String lang;
  final Map<String, dynamic> releasesJson;
  final Map<String, dynamic> copyJson;

  @override
  State<ReleasesCard> createState() => _ReleasesCardState();
}

class _ReleasesCardState extends State<ReleasesCard> {
  static const _initialLimit = 8;
  bool _showAll = false;
  final Set<int> _expandedIds = <int>{};

  @override
  Component build(BuildContext context) {
    final summary = ReleasesSummary.fromJson(component.releasesJson);
    final copy = DashboardCopy.fromJson(component.copyJson);
    final items = summary.items;

    final visible = _showAll || items.length <= _initialLimit ? items : items.sublist(0, _initialLimit);
    final remaining = items.length - _initialLimit;

    return section(classes: 'card releases-card', [
      div(classes: 'card-header', [
        h2(classes: 'card-title', [Component.text(copy.releasesTitle)]),
      ]),
      if (items.isEmpty)
        p(classes: 'empty-state', [Component.text(copy.releasesEmpty)])
      else
        ul(classes: 'release-list', [
          for (final release in visible) _buildRelease(release, copy),
        ]),
      if (remaining > 0)
        div(classes: 'card-footer-action', [
          button(
            type: ButtonType.button,
            classes: 'btn btn-ghost btn-sm',
            onClick: () => setState(() => _showAll = !_showAll),
            [
              Component.text(
                _showAll
                    ? copy.releasesShowLess
                    : MonitorFormatters.interpolate(copy.releasesShowMore, {'n': '$remaining'}),
              ),
            ],
          ),
        ]),
    ]);
  }

  Component _buildRelease(ReleaseEntry release, DashboardCopy copy) {
    final lines = ReleaseNotesParser.noteLines(release.body);
    final isExpanded = _expandedIds.contains(release.id);
    final displayTitle = release.name.isNotEmpty ? release.name : release.tagName;

    return li(classes: 'release-item', [
      div(classes: 'release-top', [
        a(
          href: release.htmlUrl,
          target: Target.blank,
          attributes: {'rel': 'noopener noreferrer'},
          classes: 'release-title',
          [Component.text(displayTitle)],
        ),
        if (release.prerelease) span(classes: 'badge badge-warn', [Component.text(copy.releasesPrerelease)]),
      ]),
      div(classes: 'release-meta', [
        span(classes: 'release-repo', [Component.text(MonitorFormatters.shortRepo(release.repo))]),
        if (release.tagName.isNotEmpty) span([Component.text(release.tagName)]),
        if (release.publishedAt.isNotEmpty)
          span([Component.text(MonitorFormatters.timeAgo(release.publishedAt, lang: component.lang))]),
      ]),
      if (lines.isNotEmpty) ...[
        div(
          classes: isExpanded ? 'release-notes release-notes-expanded' : 'release-notes release-notes-clamped',
          [
            for (final line in lines) p([Component.text(line)]),
          ],
        ),
        if (lines.length > 2)
          button(
            type: ButtonType.button,
            classes: 'btn-link',
            onClick: () => setState(() {
              if (isExpanded) {
                _expandedIds.remove(release.id);
              } else {
                _expandedIds.add(release.id);
              }
            }),
            [Component.text(isExpanded ? copy.releasesCollapseNotes : copy.releasesExpandNotes)],
          ),
      ],
    ]);
  }
}
