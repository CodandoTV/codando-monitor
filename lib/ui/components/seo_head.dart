import 'package:codando_monitor_site/domain/models/site_catalog.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:codando_monitor_site/domain/site_paths.dart';
import 'package:jaspr/dom.dart';
import 'package:jaspr/jaspr.dart';

/// Builds `<head>` metadata tags for SEO, Open Graph, `hreflang` alternates, and styles.
List<Component> buildSeoHead({
  required SiteContent content,
  required SitePage page,
}) {
  final cssHref = SitePaths.relativeHref(fromLang: content.lang, targetPath: 'site.css');
  final faviconHref = SitePaths.relativeHref(fromLang: content.lang, targetPath: 'favicon.svg');

  return [
    meta(name: 'description', content: content.description),
    link(rel: 'canonical', href: page.canonicalUrl),
    for (final alt in page.alternates)
      link(
        rel: 'alternate',
        attributes: {'hreflang': alt.hreflang},
        href: alt.href,
      ),
    meta(attributes: {'property': 'og:type', 'content': 'website'}),
    meta(attributes: {'property': 'og:locale', 'content': content.ogLocale}),
    meta(attributes: {'property': 'og:title', 'content': content.title}),
    meta(attributes: {'property': 'og:description', 'content': content.description}),
    meta(attributes: {'property': 'og:url', 'content': page.canonicalUrl}),
    meta(attributes: {'property': 'og:image', 'content': content.snapshot.org.avatarUrl}),
    meta(name: 'twitter:card', content: 'summary'),
    meta(name: 'twitter:title', content: content.title),
    meta(name: 'twitter:description', content: content.description),
    link(rel: 'icon', type: 'image/svg+xml', href: faviconHref),
    link(rel: 'stylesheet', href: cssHref),
  ];
}
