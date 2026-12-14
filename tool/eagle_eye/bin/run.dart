import 'dart:convert';
import 'dart:io';

/// Lightweight Eagle Eye architecture boundary checker for `eagle_eye_config.json`.
void main() {
  final root = Directory.current.path;
  final configFile = File('$root/eagle_eye_config.json');
  if (!configFile.existsSync()) {
    stderr.writeln('Missing eagle_eye_config.json at $root');
    exitCode = 1;
    return;
  }

  final config = jsonDecode(configFile.readAsStringSync()) as Map<String, dynamic>;
  final rules = (config['rules'] as List<dynamic>).cast<Map<String, dynamic>>();

  final libDir = Directory('$root/lib');
  if (!libDir.existsSync()) {
    stdout.writeln('No lib/ directory found; skipping.');
    return;
  }

  final dartFiles = libDir
      .listSync(recursive: true)
      .whereType<File>()
      .where((f) => f.path.endsWith('.dart'))
      .toList()
    ..sort((a, b) => a.path.compareTo(b.path));

  final violations = <String>[];
  final importPattern = RegExp(r'''^\s*(?:import|export)\s+['"]([^'"]+)['"]''', multiLine: true);

  for (final file in dartFiles) {
    final relPath = file.path.substring(root.length + 1).replaceAll('\\', '/');
    final content = file.readAsStringSync();
    final imports = importPattern.allMatches(content).map((m) => m.group(1)!).toList();

    for (final rule in rules) {
      final fromGlob = rule['from'] as String;
      if (!_matchesGlob(relPath, fromGlob)) continue;

      final ruleName = rule['name'] as String;
      final allow = (rule['allow'] as List<dynamic>?)?.cast<String>();
      final deny = (rule['deny'] as List<dynamic>?)?.cast<String>();

      for (final imp in imports) {
        if (allow != null && !allow.any((pattern) => _matchesGlob(imp, pattern))) {
          violations.add('[$ruleName] $relPath imports disallowed "$imp"');
        }
        if (deny != null && deny.any((pattern) => _matchesGlob(imp, pattern))) {
          violations.add('[$ruleName] $relPath imports forbidden "$imp"');
        }
      }
    }
  }

  if (violations.isNotEmpty) {
    stderr.writeln('Eagle Eye architecture violations (${violations.length}):');
    for (final v in violations) {
      stderr.writeln('  - $v');
    }
    exitCode = 1;
    return;
  }

  stdout.writeln('Eagle Eye: ${rules.length} rules checked across ${dartFiles.length} files. 0 violations.');
}

bool _matchesGlob(String value, String glob) {
  final escaped = RegExp.escape(glob)
      .replaceAll(r'\*\*', '.*')
      .replaceAll(r'\*', '[^/]*');
  return RegExp('^$escaped\$').hasMatch(value);
}
