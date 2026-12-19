import 'package:codando_monitor_site/data/json_site_content_data_source.dart';
import 'package:test/test.dart';

void main() {
  group('JsonSiteContentDataSource', () {
    test('loads pt-BR and en content with matching links and alternates', () async {
      final catalog = await const JsonSiteContentDataSource().load();

      expect(catalog.defaultLang, 'pt-BR');
      expect(catalog.contentsByLang.keys, containsAll(['pt-BR', 'en']));
      expect(catalog.pages, hasLength(2));

      final ptPage = catalog.pages.firstWhere((p) => p.lang == 'pt-BR');
      final enPage = catalog.pages.firstWhere((p) => p.lang == 'en');

      expect(ptPage.route, '/');
      expect(ptPage.switchHref, 'en/');
      expect(enPage.route, '/en');
      expect(enPage.switchHref, '../');
      expect(ptPage.alternates.map((a) => a.hreflang), ['pt-BR', 'en', 'x-default']);
      expect(catalog.contentFor('pt-BR').copy.pullRequestsTitle, 'Pull requests abertos');
      expect(catalog.contentFor('en').copy.pullRequestsTitle, 'Open pull requests');
      expect(catalog.contentFor('pt-BR').copy.pullRequestsRenovate, 'Renovate');
      expect(catalog.contentFor('en').copy.pullRequestsRenovate, 'Renovate');
    });
  });
}
