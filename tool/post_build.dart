import 'dart:io';

import 'package:codando_monitor_site/domain/site_paths.dart';

/// Normalizes a static `jaspr build` output directory ([buildDir]) so `@client` islands,
/// assets, and `sitemap.xml` work under both root (`/`) and subpath (`/codando-monitor/`) hosts.
Future<void> normalizeStaticBuild(Directory buildDir) async {
  if (!await buildDir.exists()) {
    throw StateError('Static build directory does not exist: ${buildDir.path}');
  }

  final rootSegments = _normalizedSegments(buildDir.absolute.uri);

  final dartToolDir = Directory.fromUri(buildDir.uri.resolve('.dart_tool/'));
  if (await dartToolDir.exists()) {
    await dartToolDir.delete(recursive: true);
  }

  final manifestFile = File.fromUri(buildDir.uri.resolve('.build.manifest'));
  if (await manifestFile.exists()) {
    await manifestFile.delete();
  }

  await for (final entity in buildDir.list(recursive: true, followLinks: false)) {
    if (entity is! File || !entity.path.endsWith('.html')) continue;

    final fileSegments = _normalizedSegments(entity.absolute.uri);
    final relativeDirCount = fileSegments.length - rootSegments.length - 1;
    final depth = relativeDirCount < 0 ? 0 : relativeDirCount;

    final original = await entity.readAsString();
    final updated = SitePaths.relativizeClientScripts(original, depth: depth);
    if (updated != original) {
      await entity.writeAsString(updated);
    }
  }

  final sitemapFile = File.fromUri(buildDir.uri.resolve('sitemap.xml'));
  if (await sitemapFile.exists()) {
    final sitemap = await sitemapFile.readAsString();
    final normalizedSitemap = sitemap.replaceAll('/en</loc>', '/en/</loc>');
    if (normalizedSitemap != sitemap) {
      await sitemapFile.writeAsString(normalizedSitemap);
    }
  }
}

List<String> _normalizedSegments(Uri uri) {
  return uri.pathSegments.where((segment) => segment.isNotEmpty).toList();
}

Future<void> main(List<String> args) async {
  final targetPath = args.isNotEmpty ? args.first : 'build/jaspr';
  await normalizeStaticBuild(Directory(targetPath));
}
