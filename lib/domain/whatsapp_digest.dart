import 'package:codando_monitor_site/domain/formatters.dart';
import 'package:codando_monitor_site/domain/models/commit_entry.dart';
import 'package:codando_monitor_site/domain/models/monitor_snapshot.dart';
import 'package:codando_monitor_site/domain/models/release_entry.dart';

/// Builds the Brazilian Portuguese WhatsApp community digest message from a [MonitorSnapshot].
abstract final class WhatsAppDigest {
  static final _bumpHeadlinePattern = RegExp(
    r'^(?:chore(?:\([^)]*\))?:\s*)?(?:bump|release|prepare|update version)\b|^v?\d+\.\d+\.\d+',
    caseSensitive: false,
  );

  /// Generates the formatted WhatsApp digest in Brazilian Portuguese.
  static String buildMessage(MonitorSnapshot snapshot) {
    final buffer = StringBuffer()
      ..writeln('🚀 *Novidades da CodandoTV*')
      ..writeln();

    final pickedReleases = _pickReleases(snapshot.releases.items);
    if (pickedReleases.isNotEmpty) {
      buffer.writeln('📦 *Releases*');
      for (final r in pickedReleases) {
        final repo = MonitorFormatters.shortRepo(r.repo);
        final tag = r.tagName.isNotEmpty ? r.tagName : r.name;
        buffer.writeln('• *$repo* ($tag) — ${r.htmlUrl}');
      }
      buffer.writeln();
    }

    final pickedCommits = _pickCommits(snapshot.activity.items);
    if (pickedCommits.isNotEmpty) {
      buffer.writeln('🛠️ *Código em movimento*');
      for (final c in pickedCommits) {
        final repo = MonitorFormatters.shortRepo(c.repo);
        buffer.writeln('• *$repo*: ${c.headline}');
      }
      buffer.writeln();
    }

    if (pickedReleases.isEmpty && pickedCommits.isEmpty) {
      buffer
        ..writeln('Seguimos evoluindo nossos projetos open-source no GitHub:')
        ..writeln(snapshot.org.htmlUrl)
        ..writeln();
    }

    final stars = MonitorFormatters.formatInt(snapshot.stars.total, lang: 'pt-BR');
    final repos = MonitorFormatters.formatInt(snapshot.stars.repoCount, lang: 'pt-BR');
    final contributors = MonitorFormatters.formatInt(snapshot.contributors.total, lang: 'pt-BR');
    buffer
      ..writeln('📊 *$stars* estrelas em *$repos* repositórios • *$contributors* contribuidores')
      ..writeln()
      ..writeln('Quer contribuir com código, ideias ou testar nossas ferramentas de IA centradas em humanos?')
      ..write('Conheça também nossas *agent-skills* e repositórios em ${snapshot.org.htmlUrl}');

    return buffer.toString();
  }

  static List<ReleaseEntry> _pickReleases(List<ReleaseEntry> releases) {
    final picked = <ReleaseEntry>[];
    final perRepo = <String, int>{};

    for (final release in releases) {
      final count = perRepo[release.repo] ?? 0;
      if (count >= 2) continue;
      picked.add(release);
      perRepo[release.repo] = count + 1;
      if (picked.length >= 4) break;
    }
    return picked;
  }

  static List<CommitEntry> _pickCommits(List<CommitEntry> commits) {
    final picked = <CommitEntry>[];
    final seenRepos = <String>{};

    for (final commit in commits) {
      if (seenRepos.contains(commit.repo)) continue;
      if (_bumpHeadlinePattern.hasMatch(commit.headline.trim())) continue;
      picked.add(commit);
      seenRepos.add(commit.repo);
      if (picked.length >= 4) break;
    }
    return picked;
  }
}
