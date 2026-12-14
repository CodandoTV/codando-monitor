import 'package:codando_monitor_site/domain/repository.dart';
import 'package:codando_monitor_site/ui/components/seo_head.dart';
import 'package:codando_monitor_site/ui/pages/site_page.dart';
import 'package:jaspr/server.dart';
import 'package:jaspr_router/jaspr_router.dart';

/// Root Jaspr router mapping every [SitePage] (`/` and `/en`) to [SitePageView].
class App extends StatelessComponent {
  const App({required this.repository, super.key});

  final SiteContentRepository repository;

  @override
  Component build(BuildContext context) {
    return Router(
      routes: [
        for (final page in repository.pages)
          Route(
            path: page.route,
            builder: (context, state) {
              final content = repository.contentFor(page.lang);
              return Document(
                title: content.title,
                lang: content.lang,
                base: null,
                head: buildSeoHead(content: content, page: page),
                body: SitePageView(content: content, page: page),
              );
            },
          ),
      ],
    );
  }
}
