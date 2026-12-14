import 'package:codando_monitor_site/domain/models/site_content.dart';

class PageAlternate {
  const PageAlternate({
    required this.hreflang,
    required this.href,
  });

  final String hreflang;
  final String href;
}

class SitePage {
  const SitePage({
    required this.id,
    required this.lang,
    required this.route,
    required this.canonicalUrl,
    required this.switchHref,
    required this.alternates,
  });

  final PageId id;
  final String lang;
  final String route;
  final String canonicalUrl;
  final String switchHref;
  final List<PageAlternate> alternates;
}

class SiteCatalog {
  const SiteCatalog({
    required this.contentsByLang,
    required this.pages,
    required this.defaultLang,
  });

  final Map<String, SiteContent> contentsByLang;
  final List<SitePage> pages;
  final String defaultLang;

  SiteContent get defaultContent => contentsByLang[defaultLang]!;

  SitePage get defaultPage => pages.firstWhere((page) => page.lang == defaultLang);

  SiteContent contentFor(String lang) => contentsByLang[lang] ?? defaultContent;
}
