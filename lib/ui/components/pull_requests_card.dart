import 'package:codando_monitor_site/domain/formatters.dart';
import 'package:codando_monitor_site/domain/models/open_pull_request.dart';
import 'package:codando_monitor_site/domain/models/pull_requests_summary.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:codando_monitor_site/domain/pull_request_organizer.dart';
import 'package:jaspr/dom.dart';
import 'package:jaspr/jaspr.dart';

/// Interactive `@client` card for filtering non-draft open pull requests by repository,
/// toggling Renovate PRs, and expanding/collapsing long lists.
@client
class PullRequestsCard extends StatefulComponent {
  const PullRequestsCard({
    required this.lang,
    required this.orgLogin,
    required this.pullRequestsJson,
    required this.copyJson,
    super.key,
  });

  final String lang;
  final String orgLogin;
  final Map<String, dynamic> pullRequestsJson;
  final Map<String, dynamic> copyJson;

  @override
  State<PullRequestsCard> createState() => _PullRequestsCardState();
}

class _PullRequestsCardState extends State<PullRequestsCard> {
  static const _initialLimit = 10;
  String _selectedRepo = 'all';
  bool _includeRenovate = false;
  bool _showAll = false;

  @override
  Component build(BuildContext context) {
    final summary = PullRequestsSummary.fromJson(component.pullRequestsJson);
    final copy = DashboardCopy.fromJson(component.copyJson);
    final renovateFiltered = PullRequestOrganizer.filterRenovate(
      summary.items,
      includeRenovate: _includeRenovate,
    );
    final repoCounts = PullRequestOrganizer.pullRequestCounts(renovateFiltered);
    final hasSelectedRepo =
        _selectedRepo == 'all' ||
        repoCounts.any((entry) => entry.repo.trim().toLowerCase() == _selectedRepo.trim().toLowerCase());
    final activeRepo = hasSelectedRepo ? _selectedRepo : 'all';
    final filtered = PullRequestOrganizer.filterByRepo(renovateFiltered, activeRepo);
    final githubTarget = PullRequestOrganizer.pullRequestsTarget(
      orgLogin: component.orgLogin,
      repo: activeRepo,
      includeRenovate: _includeRenovate,
    );

    final visible = _showAll || filtered.length <= _initialLimit ? filtered : filtered.sublist(0, _initialLimit);
    final hasMore = filtered.length > _initialLimit;

    return section(classes: 'card pull-requests-card', [
      div(classes: 'card-header card-header-wrap', [
        div(classes: 'card-title-row', [
          h2(classes: 'card-title', [Component.text(copy.pullRequestsTitle)]),
          span(classes: 'count-pill', [
            Component.text(MonitorFormatters.formatInt(filtered.length, lang: component.lang)),
          ]),
        ]),
        div(classes: 'issues-controls', [
          label(classes: 'checkbox-toggle', [
            input<bool>(
              type: InputType.checkbox,
              checked: _includeRenovate,
              onChange: (checked) => setState(() {
                _includeRenovate = checked;
                _showAll = false;
              }),
            ),
            span([Component.text(copy.pullRequestsRenovate)]),
          ]),
          select(
            classes: 'repo-select',
            value: activeRepo,
            onChange: (values) => setState(() {
              _selectedRepo = values.isNotEmpty ? values.first : 'all';
              _showAll = false;
            }),
            [
              option(
                key: const Key('pr-repo-opt-all'),
                value: 'all',
                selected: activeRepo == 'all',
                [Component.text('${copy.pullRequestsAllRepos} (${renovateFiltered.length})')],
              ),
              for (final entry in repoCounts)
                option(
                  key: Key('pr-repo-opt-${entry.repo}'),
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
            [Component.text(copy.pullRequestsViewOnGithub)],
          ),
        ]),
      ]),
      if (filtered.isEmpty)
        p(classes: 'empty-state', [
          Component.text(activeRepo == 'all' ? copy.pullRequestsEmpty : copy.pullRequestsEmptyRepo),
        ])
      else
        ul(classes: 'pr-list', [
          for (final pr in visible) _buildPullRequest(pr),
        ]),
      if (hasMore)
        div(classes: 'card-footer-action', [
          button(
            type: ButtonType.button,
            classes: 'btn btn-ghost btn-sm',
            onClick: () => setState(() => _showAll = !_showAll),
            [
              Component.text(
                _showAll
                    ? copy.pullRequestsShowLess
                    : MonitorFormatters.interpolate(
                        copy.pullRequestsShowAll,
                        {'n': MonitorFormatters.formatInt(filtered.length, lang: component.lang)},
                      ),
              ),
            ],
          ),
        ]),
    ]);
  }

  Component _buildPullRequest(OpenPullRequest pr) {
    return li(
      key: Key('pr-${pr.id}'),
      classes: 'pr-row',
      [
        a(
          href: pr.htmlUrl,
          target: Target.blank,
          attributes: {'rel': 'noopener noreferrer'},
          classes: 'issue-link',
          [
            span(classes: 'issue-title', [Component.text(pr.title)]),
          ],
        ),
        div(classes: 'issue-meta', [
          span(classes: 'issue-repo', [
            Component.text('${MonitorFormatters.shortRepo(pr.repo)} #${pr.number}'),
          ]),
          if (pr.headRef.isNotEmpty && pr.baseRef.isNotEmpty)
            span(classes: 'pr-branch', [
              Component.text('${pr.headRef} → ${pr.baseRef}'),
            ]),
          span([Component.text('@${pr.author}')]),
          if (pr.updatedAt.isNotEmpty)
            span([Component.text(MonitorFormatters.timeAgo(pr.updatedAt, lang: component.lang))]),
          for (final label in pr.labels)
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
    );
  }
}
