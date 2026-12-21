import 'package:codando_monitor_site/domain/formatters.dart';
import 'package:test/test.dart';

void main() {
  group('MonitorFormatters', () {
    test('formatInt uses locale-appropriate grouping', () {
      expect(MonitorFormatters.formatInt(1234, lang: 'pt-BR'), '1.234');
      expect(MonitorFormatters.formatInt(1234, lang: 'en'), '1,234');
      expect(MonitorFormatters.formatInt(42, lang: 'en'), '42');
    });

    test('shortRepo strips org prefix', () {
      expect(MonitorFormatters.shortRepo('CodandoTV/codando-monitor'), 'codando-monitor');
      expect(MonitorFormatters.shortRepo('codando-monitor'), 'codando-monitor');
    });

    test('timeAgo formats relative durations in pt-BR and en', () {
      final now = DateTime.utc(2026, 12, 14, 15, 0);
      expect(MonitorFormatters.timeAgo('2026-12-14T14:55:00Z', lang: 'pt-BR', now: now), 'há 5m');
      expect(MonitorFormatters.timeAgo('2026-12-14T14:55:00Z', lang: 'en', now: now), '5m ago');
      expect(MonitorFormatters.timeAgo('2026-12-12T15:00:00Z', lang: 'en', now: now), '2d ago');
    });

    test('formatDate formats ISO dates', () {
      expect(MonitorFormatters.formatDate('2026-12-20T00:00:00Z', lang: 'pt-BR'), '20/12/2026');
      expect(MonitorFormatters.formatDate('2026-12-20T00:00:00Z', lang: 'en'), 'Dec 20, 2026');
    });

    test('formatTime formats ISO timestamps as HHh MMmin SSse in BRT (UTC-3)', () {
      expect(MonitorFormatters.formatTime('2026-12-20T14:12:01Z'), '11h 12min 01se');
      expect(MonitorFormatters.formatTime('2026-12-21T03:23:45Z'), '00h 23min 45se');
      expect(MonitorFormatters.formatTime(''), '');
      expect(MonitorFormatters.formatTime('invalid'), '');
    });
  });
}
