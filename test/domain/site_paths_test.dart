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

    test('relativizeClientScripts rewrites root-relative client script tags by page depth', () {
      const html =
          '<html><head>'
          '<script src="/main.client.dart.js" defer></script>'
          '</head><body>'
          '<!--@issues_card data={"note":"/main.client.dart.js"}-->'
          '</body></html>';

      final rootHtml = SitePaths.relativizeClientScripts(html, depth: 0);
      expect(rootHtml, contains('<script src="main.client.dart.js" defer></script>'));
      expect(rootHtml, contains('<!--@issues_card data={"note":"/main.client.dart.js"}-->'));
      expect(SitePaths.relativizeClientScripts(rootHtml, depth: 0), rootHtml);

      final enHtml = SitePaths.relativizeClientScripts(html, depth: 1);
      expect(enHtml, contains('<script src="../main.client.dart.js" defer></script>'));
      expect(enHtml, contains('<!--@issues_card data={"note":"/main.client.dart.js"}-->'));
    });
  });
}
