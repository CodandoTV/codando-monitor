import 'package:codando_monitor_site/data/github_monitor_source.dart';
import 'package:codando_monitor_site/data/json_site_content_data_source.dart';
import 'package:codando_monitor_site/data/repository_impl.dart';
import 'package:codando_monitor_site/domain/repository.dart';
import 'package:get_it/get_it.dart';

final GetIt getIt = GetIt.instance;

/// Registers data sources and [SiteContentRepository] in [GetIt].
Future<void> configureDependencies() async {
  if (!getIt.isRegistered<JsonSiteContentDataSource>()) {
    getIt.registerLazySingleton<JsonSiteContentDataSource>(
      () => const JsonSiteContentDataSource(),
    );
  }

  if (!getIt.isRegistered<GitHubMonitorSource>()) {
    getIt.registerLazySingleton<GitHubMonitorSource>(
      () => GitHubMonitorSource(),
    );
  }

  if (!getIt.isRegistered<SiteContentRepository>()) {
    final repository = await SiteContentRepositoryImpl.load(
      content: getIt<JsonSiteContentDataSource>(),
      github: getIt<GitHubMonitorSource>(),
    );
    getIt.registerSingleton<SiteContentRepository>(repository);
  }
}
