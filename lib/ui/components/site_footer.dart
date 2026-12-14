import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:jaspr/dom.dart';
import 'package:jaspr/jaspr.dart';

/// Page footer with data source attribution and repository link.
class SiteFooter extends StatelessComponent {
  const SiteFooter({required this.content, super.key});

  final SiteContent content;

  @override
  Component build(BuildContext context) {
    return footer(classes: 'site-footer', [
      p([Component.text(content.copy.footerSource)]),
      p(classes: 'footer-links', [
        a(
          href: content.links.orgUrl,
          target: Target.blank,
          attributes: {'rel': 'noopener noreferrer'},
          [Component.text('@CodandoTV')],
        ),
        Component.text(' · '),
        a(
          href: content.links.repoUrl,
          target: Target.blank,
          attributes: {'rel': 'noopener noreferrer'},
          [Component.text('codando-monitor')],
        ),
      ]),
    ]);
  }
}
