import 'package:codando_monitor_site/domain/formatters.dart';
import 'package:codando_monitor_site/domain/models/site_catalog.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:codando_monitor_site/ui/components/whatsapp_digest_card.dart';
import 'package:jaspr/dom.dart';
import 'package:jaspr/jaspr.dart';

/// Top header with CodandoTV identity, repo count, snapshot timestamp,
/// WhatsApp digest trigger, and PT-BR / EN language switcher.
class SiteHeader extends StatelessComponent {
  const SiteHeader({
    required this.content,
    required this.page,
    super.key,
  });

  final SiteContent content;
  final SitePage page;

  @override
  Component build(BuildContext context) {
    final snapshot = content.snapshot;
    final org = snapshot.org;
    final copy = content.copy;

    final reposText = MonitorFormatters.interpolate(
      copy.reposCount,
      {'n': MonitorFormatters.formatInt(snapshot.stars.repoCount, lang: content.lang)},
    );
    final updatedAgo = MonitorFormatters.timeAgo(snapshot.fetchedAtIso, lang: content.lang);
    final updatedText = updatedAgo.isNotEmpty
        ? MonitorFormatters.interpolate(copy.updatedAt, {'time': updatedAgo})
        : '';

    return header(classes: 'site-header', [
      div(classes: 'header-brand', [
        if (org.avatarUrl.isNotEmpty)
          img(
            src: org.avatarUrl,
            alt: org.name,
            classes: 'org-avatar',
            width: 40,
            height: 40,
          ),
        div(classes: 'header-titles', [
          div(classes: 'header-title-row', [
            h1(classes: 'org-name', [Component.text(org.name)]),
            a(
              href: org.htmlUrl,
              target: Target.blank,
              attributes: {'rel': 'noopener noreferrer'},
              classes: 'org-handle',
              [Component.text('@${org.login}')],
            ),
          ]),
          div(classes: 'header-meta', [
            span([Component.text(reposText)]),
            if (updatedText.isNotEmpty) ...[
              span([Component.text(' · ')]),
              span([Component.text(updatedText)]),
            ],
          ]),
        ]),
      ]),
      div(classes: 'header-actions', [
        WhatsAppDigestCard(
          snapshotJson: snapshot.toJson(),
          copyJson: copy.toJson(),
        ),
        a(
          href: page.switchHref,
          classes: 'btn btn-ghost btn-sm lang-switch',
          [Component.text(content.switchLabel)],
        ),
      ]),
    ]);
  }
}
