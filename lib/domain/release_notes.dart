/// Strips markdown formatting from GitHub release notes into clean plain-text lines.
abstract final class ReleaseNotesParser {
  static final _imagePattern = RegExp(r'!\[[^\]]*\]\([^)]*\)');
  static final _linkPattern = RegExp(r'\[([^\]]+)\]\([^)]*\)');
  static final _headingPattern = RegExp(r'^\s{0,3}#{1,6}\s*');
  static final _bulletPattern = RegExp(r'^\s*[-*+]\s+');
  static final _boldUnderscorePattern = RegExp(r'__([^_]+)__');
  static final _boldAsteriskPattern = RegExp(r'\*\*([^*]+)\*\*');
  static final _inlineCodePattern = RegExp(r'`([^`]+)`');
  static final _blockquotePattern = RegExp(r'^\s*>\s*');

  /// Converts a markdown [body] into a list of plain-text lines.
  static List<String> noteLines(String body) {
    if (body.trim().isEmpty) return const [];

    final lines = body.replaceAll('\r\n', '\n').split('\n');
    final result = <String>[];

    for (final raw in lines) {
      var line = raw.trim();
      if (line.isEmpty) continue;
      if (line.startsWith('```')) continue;
      if (RegExp(r'^[-*_]{3,}$').hasMatch(line)) continue;

      final isBullet = _bulletPattern.hasMatch(line);
      line = line
          .replaceAll(_imagePattern, '')
          .replaceAllMapped(_linkPattern, (m) => m.group(1) ?? '')
          .replaceFirst(_headingPattern, '')
          .replaceFirst(_bulletPattern, '')
          .replaceFirst(_blockquotePattern, '')
          .replaceAllMapped(_boldUnderscorePattern, (m) => m.group(1) ?? '')
          .replaceAllMapped(_boldAsteriskPattern, (m) => m.group(1) ?? '')
          .replaceAllMapped(_inlineCodePattern, (m) => m.group(1) ?? '')
          .replaceAll(RegExp(r'\s{2,}'), ' ')
          .trim();

      if (line.isEmpty) continue;
      result.add(isBullet ? '• $line' : line);
    }

    return result;
  }
}
