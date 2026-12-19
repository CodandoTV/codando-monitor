import 'dart:convert';
import 'dart:io';

import 'package:codando_monitor_site/domain/models/monitor_snapshot.dart';
import 'package:codando_monitor_site/domain/models/site_catalog.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:codando_monitor_site/domain/site_paths.dart';

/// Loads and validates bilingual site content from `assets/content/*.json`.
class JsonSiteContentDataSource {
  const JsonSiteContentDataSource({this.contentDirPath = 'assets/content'});

  final String contentDirPath;

  Future<SiteCatalog> load() async {
    final ptContent = await _loadFile('$contentDirPath/pt-br.json', expectedLang: 'pt-BR');
    final enContent = await _loadFile('$contentDirPath/en.json', expectedLang: 'en');

    _validateParity(ptContent, enContent);

    final contentsByLang = <String, SiteContent>{
      'pt-BR': ptContent,
      'en': enContent,
    };

    final pages = <SitePage>[
      _buildPage(lang: 'pt-BR', otherLang: 'en', siteUrl: ptContent.links.siteUrl),
      _buildPage(lang: 'en', otherLang: 'pt-BR', siteUrl: enContent.links.siteUrl),
    ];

    return SiteCatalog(
      contentsByLang: contentsByLang,
      pages: pages,
      defaultLang: 'pt-BR',
    );
  }

  Future<SiteContent> _loadFile(String path, {required String expectedLang}) async {
    final file = File(path);
    if (!await file.exists()) {
      throw StateError('Missing content file: $path');
    }
    final raw = jsonDecode(await file.readAsString()) as Map<String, dynamic>;
    final lang = raw['lang'] as String? ?? '';
    if (lang != expectedLang) {
      throw FormatException('Expected lang "$expectedLang" in $path, found "$lang"');
    }

    return SiteContent(
      lang: lang,
      langLabel: raw['langLabel'] as String? ?? lang,
      ogLocale: raw['ogLocale'] as String? ?? lang,
      switchLabel: raw['switchLabel'] as String? ?? '',
      skipLink: raw['skipLink'] as String? ?? '',
      title: raw['title'] as String? ?? '',
      description: raw['description'] as String? ?? '',
      links: SiteLinks.fromJson(raw['links'] as Map<String, dynamic>? ?? const {}),
      copy: DashboardCopy.fromJson(raw['copy'] as Map<String, dynamic>? ?? const {}),
      snapshot: MonitorSnapshot.empty(),
    );
  }

  void _validateParity(SiteContent pt, SiteContent en) {
    if (pt.links.siteUrl != en.links.siteUrl ||
        pt.links.orgUrl != en.links.orgUrl ||
        pt.links.repoUrl != en.links.repoUrl) {
      throw const FormatException('SiteLinks must be identical between pt-br.json and en.json');
    }
  }

  SitePage _buildPage({
    required String lang,
    required String otherLang,
    required String siteUrl,
  }) {
    return SitePage(
      id: PageId.home,
      lang: lang,
      route: SitePaths.pageRoute(lang),
      canonicalUrl: SitePaths.canonicalUrl(siteUrl: siteUrl, lang: lang),
      switchHref: SitePaths.relativeHref(
        fromLang: lang,
        targetPath: SitePaths.pageRoute(otherLang),
      ),
      alternates: [
        PageAlternate(
          hreflang: 'pt-BR',
          href: SitePaths.canonicalUrl(siteUrl: siteUrl, lang: 'pt-BR'),
        ),
        PageAlternate(
          hreflang: 'en',
          href: SitePaths.canonicalUrl(siteUrl: siteUrl, lang: 'en'),
        ),
        PageAlternate(
          hreflang: 'x-default',
          href: SitePaths.canonicalUrl(siteUrl: siteUrl, lang: 'pt-BR'),
        ),
      ],
    );
  }
}
