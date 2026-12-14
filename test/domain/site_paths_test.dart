import 'package:codando_monitor_site/domain/site_paths.dart';
import 'package:test/test.dart';

void main() {
  group('SitePaths', () {
    test('pageRoute returns / for pt-BR and /en for en', () {
      expect(SitePaths.pageRoute('pt-BR'), '/');
      expect(SitePaths.pageRoute('en'), '/en');
    });

    test('relativeHref resolves subpath-safe links', () {
      expect(SitePaths.relativeHref(fromLang: 'pt-BR', targetPath: '/en'), 'en/');
      expect(SitePaths.relativeHref(fromLang: 'en', targetPath: '/'), '../');
      expect(SitePaths.relativeHref(fromLang: 'pt-BR', targetPath: 'site.css'), 'site.css');
      expect(SitePaths.relativeHref(fromLang: 'en', targetPath: 'site.css'), '../site.css');
    });

    test('canonicalUrl appends en/ for English', () {
      expect(
        SitePaths.canonicalUrl(siteUrl: 'https://codandotv.github.io/codando-monitor/', lang: 'pt-BR'),
        'https://codandotv.github.io/codando-monitor/',
      );
      expect(
        SitePaths.canonicalUrl(siteUrl: 'https://codandotv.github.io/codando-monitor/', lang: 'en'),
        'https://codandotv.github.io/codando-monitor/en/',
      );
    });
  });
}
