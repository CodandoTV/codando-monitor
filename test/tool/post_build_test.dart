import 'dart:io';

import 'package:test/test.dart';

import '../../tool/post_build.dart';

void main() {
  group('normalizeStaticBuild', () {
    test('relativizes client scripts by directory depth, normalizes sitemap, and trims transient artifacts', () async {
      final tempDir = await Directory.systemTemp.createTemp('codando_monitor_post_build_test_');
      addTearDown(() async {
        if (await tempDir.exists()) {
          await tempDir.delete(recursive: true);
        }
      });

      final rootIndex = File('${tempDir.path}/index.html');
      final enDir = Directory('${tempDir.path}/en');
      await enDir.create(recursive: true);
      final enIndex = File('${enDir.path}/index.html');
      final sitemap = File('${tempDir.path}/sitemap.xml');
      final dartToolDir = Directory('${tempDir.path}/.dart_tool');
      await dartToolDir.create(recursive: true);
      await File('${dartToolDir.path}/package_config.json').writeAsString('{}');
      final manifest = File('${tempDir.path}/.build.manifest');
      await manifest.writeAsString('manifest');

      await rootIndex.writeAsString(
        '<!DOCTYPE html><html lang="pt-BR"><head>'
        '<script src="/main.client.dart.js" defer></script>'
        '</head><body></body></html>',
      );
      await enIndex.writeAsString(
        '<!DOCTYPE html><html lang="en"><head>'
        '<script src="/main.client.dart.js" defer></script>'
        '</head><body></body></html>',
      );
      await sitemap.writeAsString(
        '<urlset>'
        '<url><loc>https://codandotv.github.io/codando-monitor/</loc></url>'
        '<url><loc>https://codandotv.github.io/codando-monitor/en</loc></url>'
        '</urlset>',
      );

      await normalizeStaticBuild(tempDir);

      expect(await rootIndex.readAsString(), contains('<script src="main.client.dart.js" defer></script>'));
      expect(await enIndex.readAsString(), contains('<script src="../main.client.dart.js" defer></script>'));
      expect(
        await sitemap.readAsString(),
        contains('<loc>https://codandotv.github.io/codando-monitor/en/</loc>'),
      );
      expect(await dartToolDir.exists(), isFalse);
      expect(await manifest.exists(), isFalse);
    });
  });
}
