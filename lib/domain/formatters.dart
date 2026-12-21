/// Pure Dart formatting helpers for numbers, dates, repo names, and copy interpolation.
abstract final class MonitorFormatters {
  /// Formats an integer with locale-appropriate grouping (`1.234` for `pt-BR`, `1,234` for `en`).
  static String formatInt(int value, {String lang = 'pt-BR'}) {
    final sep = lang == 'pt-BR' ? '.' : ',';
    final isNegative = value < 0;
    final digits = value.abs().toString();
    final buffer = StringBuffer();
    for (var i = 0; i < digits.length; i++) {
      if (i > 0 && (digits.length - i) % 3 == 0) {
        buffer.write(sep);
      }
      buffer.write(digits[i]);
    }
    return isNegative ? '-${buffer.toString()}' : buffer.toString();
  }

  /// Strips an `org/` prefix from `org/repo`.
  static String shortRepo(String fullName) {
    final idx = fullName.indexOf('/');
    return idx >= 0 ? fullName.substring(idx + 1) : fullName;
  }

  /// Formats an ISO-8601 timestamp into a concise relative string (`5m ago` / `há 5m`).
  static String timeAgo(String iso, {String lang = 'pt-BR', DateTime? now}) {
    if (iso.isEmpty) return '';
    final parsed = DateTime.tryParse(iso)?.toUtc();
    if (parsed == null) return '';

    final reference = (now ?? DateTime.now()).toUtc();
    final diff = reference.difference(parsed);
    final minutes = diff.inMinutes;
    final hours = diff.inHours;
    final days = diff.inDays;

    if (lang == 'pt-BR') {
      if (minutes < 1) return 'agora';
      if (minutes < 60) return 'há ${minutes}m';
      if (hours < 24) return 'há ${hours}h';
      if (days < 30) return 'há ${days}d';
      final months = (days / 30).floor();
      return 'há ${months}m';
    }

    if (minutes < 1) return 'just now';
    if (minutes < 60) return '${minutes}m ago';
    if (hours < 24) return '${hours}h ago';
    if (days < 30) return '${days}d ago';
    final months = (days / 30).floor();
    return '${months}mo ago';
  }

  /// Formats an ISO-8601 date string into `DD/MM/YYYY` (`pt-BR`) or `MMM D, YYYY` (`en`).
  static String formatDate(String iso, {String lang = 'pt-BR'}) {
    if (iso.isEmpty) return '';
    final parsed = DateTime.tryParse(iso)?.toUtc();
    if (parsed == null) return '';

    if (lang == 'pt-BR') {
      final d = parsed.day.toString().padLeft(2, '0');
      final m = parsed.month.toString().padLeft(2, '0');
      return '$d/$m/${parsed.year}';
    }

    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    return '${months[parsed.month - 1]} ${parsed.day}, ${parsed.year}';
  }

  /// Formats an ISO-8601 timestamp into `HHh MMmin SSse` in BRT (`UTC-3`).
  static String formatTime(String iso) {
    if (iso.isEmpty) return '';
    final parsed = DateTime.tryParse(iso)?.toUtc();
    if (parsed == null) return '';

    final brt = parsed.subtract(const Duration(hours: 3));
    final h = brt.hour.toString().padLeft(2, '0');
    final m = brt.minute.toString().padLeft(2, '0');
    final s = brt.second.toString().padLeft(2, '0');
    return '${h}h ${m}min ${s}se';
  }

  /// Replaces `{key}` placeholders in [template] with values from [values].
  static String interpolate(String template, Map<String, String> values) {
    var result = template;
    values.forEach((key, value) {
      result = result.replaceAll('{$key}', value);
    });
    return result;
  }
}
