import 'package:codando_monitor_site/app.dart';
import 'package:codando_monitor_site/di/service_locator.dart';
import 'package:codando_monitor_site/domain/repository.dart';
import 'package:codando_monitor_site/main.server.options.dart';
import 'package:jaspr/server.dart';

Future<void> main() async {
  Jaspr.initializeApp(options: defaultServerOptions);
  await configureDependencies();

  final repository = getIt<SiteContentRepository>();
  runApp(App(repository: repository));
}
