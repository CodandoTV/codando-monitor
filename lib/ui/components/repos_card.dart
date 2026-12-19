import 'package:codando_monitor_site/domain/formatters.dart';
import 'package:codando_monitor_site/domain/models/repo_summary.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:jaspr/dom.dart';
import 'package:jaspr/jaspr.dart';

/// Displays the top 8 public repositories by star count.
class ReposCard extends StatelessComponent {
  const ReposCard({
    required this.content,
    required this.repos,
    super.key,
  });

  final SiteContent content;
  final List<RepoSummary> repos;

  @override
  Component build(BuildContext context) {
    final copy = content.copy;
    final lang = content.lang;

    return section(classes: 'card repos-card', [
      div(classes: 'card-header', [
        h2(classes: 'card-title', [Component.text(copy.reposTitle)]),
      ]),
      if (repos.isEmpty)
        p(classes: 'empty-state', [Component.text(copy.reposEmpty)])
      else
        div(classes: 'repos-grid', [
          for (final repo in repos)
            a(
              href: repo.htmlUrl,
              target: Target.blank,
              attributes: {'rel': 'noopener noreferrer'},
              classes: 'repo-tile',
              [
                div(classes: 'repo-tile-top', [
                  strong(classes: 'repo-name', [Component.text(repo.name)]),
                  span(classes: 'repo-stars', [
                    Component.text('★ ${MonitorFormatters.formatInt(repo.stars, lang: lang)}'),
                  ]),
                ]),
                if (repo.description.isNotEmpty) p(classes: 'repo-desc', [Component.text(repo.description)]),
                div(classes: 'repo-badges', [
                  if (repo.language != null && repo.language!.isNotEmpty)
                    span(classes: 'badge badge-lang', [Component.text(repo.language!)]),
                  if (repo.archived) span(classes: 'badge badge-muted', [Component.text(copy.reposArchived)]),
                  if (repo.fork) span(classes: 'badge badge-muted', [Component.text(copy.reposFork)]),
                ]),
              ],
            ),
        ]),
    ]);
  }
}
