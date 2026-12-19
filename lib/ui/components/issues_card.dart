import 'package:codando_monitor_site/domain/formatters.dart';
import 'package:codando_monitor_site/domain/issue_organizer.dart';
import 'package:codando_monitor_site/domain/models/issues_summary.dart';
import 'package:codando_monitor_site/domain/models/milestone_group.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:jaspr/dom.dart';
import 'package:jaspr/jaspr.dart';

/// Interactive `@client` card for filtering open issues by repository,
/// grouping by milestone, and expanding/collapsing long lists.
@client
class IssuesCard extends StatefulComponent {
  const IssuesCard({
    required this.lang,
    required this.orgLogin,
    required this.issuesJson,
    required this.copyJson,
    super.key,
  });

  final String lang;
  final String orgLogin;
  final Map<String, dynamic> issuesJson;
  final Map<String, dynamic> copyJson;

  @override
  State<IssuesCard> createState() => _IssuesCardState();
}

class _IssuesCardState extends State<IssuesCard> {
  String _selectedRepo = 'all';

  @override
  Component build(BuildContext context) {
    final summary = IssuesSummary.fromJson(component.issuesJson);
    final copy = DashboardCopy.fromJson(component.copyJson);
    final hasSelectedRepo =
        _selectedRepo == 'all' ||
        summary.countsByRepo.any((entry) => entry.repo.trim().toLowerCase() == _selectedRepo.trim().toLowerCase());
    final activeRepo = hasSelectedRepo ? _selectedRepo : 'all';
    final filtered = IssueOrganizer.filterByRepo(summary.items, activeRepo);
    final groups = IssueOrganizer.groupByMilestone(filtered);
    final githubTarget = IssueOrganizer.issuesTarget(
      orgLogin: component.orgLogin,
      repo: activeRepo,
    );

    return section(classes: 'card issues-card', [
      div(classes: 'card-header card-header-wrap', [
        div(classes: 'card-title-row', [
          h2(classes: 'card-title', [Component.text(copy.issuesTitle)]),
          span(classes: 'count-pill', [
            Component.text(MonitorFormatters.formatInt(filtered.length, lang: component.lang)),
          ]),
        ]),
        div(classes: 'issues-controls', [
          select(
            classes: 'repo-select',
            value: activeRepo,
            onChange: (values) => setState(() {
              _selectedRepo = values.isNotEmpty ? values.first : 'all';
            }),
            [
              option(
                key: const Key('repo-opt-all'),
                value: 'all',
                selected: activeRepo == 'all',
                [Component.text('${copy.issuesAllRepos} (${summary.totalOpen})')],
              ),
              for (final entry in summary.countsByRepo)
                option(
                  key: Key('repo-opt-${entry.repo}'),
                  value: entry.repo,
                  selected: activeRepo == entry.repo,
                  [Component.text('${MonitorFormatters.shortRepo(entry.repo)} (${entry.count})')],
                ),
            ],
          ),
          a(
            href: githubTarget,
            target: Target.blank,
            attributes: {'rel': 'noopener noreferrer'},
            classes: 'btn btn-ghost btn-sm',
            [Component.text(copy.issuesViewOnGithub)],
          ),
        ]),
      ]),
      div(classes: 'panel-body', [
        if (filtered.isEmpty)
          p(classes: 'empty-state', [
            Component.text(activeRepo == 'all' ? copy.issuesEmpty : copy.issuesEmptyRepo),
          ])
        else
          div(classes: 'milestone-groups', [
            for (final group in groups) _buildGroup(group, copy, activeRepo),
          ]),
      ]),
    ]);
  }

  Component _buildGroup(MilestoneGroup group, DashboardCopy copy, String activeRepo) {
    final title = group.title ?? copy.issuesNoMilestone;
    final dueText = group.dueOn != null && group.dueOn!.isNotEmpty
        ? MonitorFormatters.interpolate(
            copy.issuesDue,
            {'date': MonitorFormatters.formatDate(group.dueOn!, lang: component.lang)},
          )
        : null;

    return div(
      key: Key('milestone-$activeRepo-${group.title ?? "__none__"}'),
      classes: 'milestone-group',
      [
        div(classes: 'milestone-header', [
          span(classes: 'milestone-title', [Component.text(title)]),
          if (dueText != null) span(classes: 'milestone-due', [Component.text(dueText)]),
        ]),
        ul(classes: 'issue-list', [
          for (final issue in group.issues)
            li(
              key: Key('issue-${issue.id}'),
              classes: 'issue-row',
              [
                a(
                  href: issue.htmlUrl,
                  target: Target.blank,
                  attributes: {'rel': 'noopener noreferrer'},
                  classes: 'issue-link',
                  [
                    span(classes: 'issue-title', [Component.text(issue.title)]),
                  ],
                ),
                div(classes: 'issue-meta', [
                  span(classes: 'issue-repo', [
                    Component.text('${MonitorFormatters.shortRepo(issue.repo)} #${issue.number}'),
                  ]),
                  span([Component.text('@${issue.author}')]),
                  span([Component.text(MonitorFormatters.timeAgo(issue.updatedAt, lang: component.lang))]),
                  if (issue.comments > 0)
                    span([
                      Component.text(
                        MonitorFormatters.interpolate(copy.issuesComments, {'n': '${issue.comments}'}),
                      ),
                    ]),
                  for (final label in issue.labels)
                    span(classes: 'issue-label', [
                      span(
                        classes: 'label-dot',
                        attributes: {'style': 'background-color: #${label.color};'},
                        [],
                      ),
                      Component.text(label.name),
                    ]),
                ]),
              ],
            ),
        ]),
      ],
    );
  }
}
