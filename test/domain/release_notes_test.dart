import 'package:codando_monitor_site/domain/release_notes.dart';
import 'package:test/test.dart';

void main() {
  group('ReleaseNotesParser', () {
    test('strips markdown headings, links, bold, inline code, and converts bullets', () {
      const body = '''
## What's Changed
* **feat**: add `jaspr` support in [PR #12](https://github.com/CodandoTV/repo/pull/12)
- fix: remove ![img](https://example.com/a.png) broken image
> Quoted note
''';
      final lines = ReleaseNotesParser.noteLines(body);
      expect(lines, [
        "What's Changed",
        '• feat: add jaspr support in PR #12',
        '• fix: remove  broken image'.replaceAll('  ', ' '),
        'Quoted note',
      ]);
    });

    test('returns empty list for blank body', () {
      expect(ReleaseNotesParser.noteLines('   \n  '), isEmpty);
    });
  });
}
