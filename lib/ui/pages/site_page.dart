import 'package:codando_monitor_site/domain/models/site_catalog.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:codando_monitor_site/ui/components/contributors_strip.dart';
import 'package:codando_monitor_site/ui/components/issues_card.dart';
import 'package:codando_monitor_site/ui/components/pull_requests_card.dart';
import 'package:codando_monitor_site/ui/components/releases_card.dart';
import 'package:codando_monitor_site/ui/components/repos_card.dart';
import 'package:codando_monitor_site/ui/components/site_footer.dart';
import 'package:codando_monitor_site/ui/components/site_header.dart';
import 'package:codando_monitor_site/ui/components/stat_cards.dart';
import 'package:jaspr/dom.dart';
import 'package:jaspr/jaspr.dart';

/// Main dashboard page view for a given locale ([content] and [page]).
class SitePageView extends StatelessComponent {
  const SitePageView({
    required this.content,
    required this.page,
    super.key,
  });

  final SiteContent content;
  final SitePage page;

  @override
  Component build(BuildContext context) {
    final snapshot = content.snapshot;
    final copyJson = content.copy.toJson();

    return div(classes: 'page-shell', [
      a(href: '#main', classes: 'skip-link', [Component.text(content.skipLink)]),
      SiteHeader(content: content, page: page),
      main_(id: 'main', classes: 'main-content', [
        if (snapshot.warnings.isNotEmpty)
          div(classes: 'warnings-banner', [
            strong([Component.text('${content.copy.warningsPrefix} ')]),
            Component.text(snapshot.warnings.join(' · ')),
          ]),
        StatCards(content: content, snapshot: snapshot),
        ContributorsStrip(
          lang: content.lang,
          contributorsJson: snapshot.contributors.toJson(),
          copyJson: copyJson,
        ),
        div(classes: 'dashboard-split', [
          IssuesCard(
            lang: content.lang,
            orgLogin: snapshot.org.login,
            issuesJson: snapshot.issues.toJson(),
            copyJson: copyJson,
          ),
          PullRequestsCard(
            lang: content.lang,
            orgLogin: snapshot.org.login,
            pullRequestsJson: snapshot.pullRequests.toJson(),
            copyJson: copyJson,
          ),
        ]),
        ReleasesCard(
          lang: content.lang,
          releasesJson: snapshot.releases.toJson(),
          copyJson: copyJson,
        ),
        ReposCard(content: content, repos: snapshot.stars.topRepos),
      ]),
      SiteFooter(content: content),
    ]);
  }
}
