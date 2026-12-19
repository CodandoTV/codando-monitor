import 'package:codando_monitor_site/domain/models/monitor_snapshot.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';
import 'package:codando_monitor_site/domain/whatsapp_digest.dart';
import 'package:codando_monitor_site/ui/components/clipboard_helper.dart';
import 'package:jaspr/dom.dart';
import 'package:jaspr/jaspr.dart';

/// Interactive `@client` island for generating, editing, copying, and sharing
/// the Brazilian Portuguese WhatsApp community digest.
@client
class WhatsAppDigestCard extends StatefulComponent {
  const WhatsAppDigestCard({
    required this.snapshotJson,
    required this.copyJson,
    super.key,
  });

  final Map<String, dynamic> snapshotJson;
  final Map<String, dynamic> copyJson;

  @override
  State<WhatsAppDigestCard> createState() => _WhatsAppDigestCardState();
}

class _WhatsAppDigestCardState extends State<WhatsAppDigestCard> {
  bool _open = false;
  bool _copied = false;
  late String _message;

  @override
  void initState() {
    super.initState();
    final snapshot = MonitorSnapshot.fromJson(component.snapshotJson);
    _message = WhatsAppDigest.buildMessage(snapshot);
  }

  void _copyToClipboard() {
    copyTextToClipboard(_message);
    setState(() => _copied = true);
  }

  @override
  Component build(BuildContext context) {
    final copy = DashboardCopy.fromJson(component.copyJson);
    final waUrl = 'https://wa.me/?text=${Uri.encodeComponent(_message)}';

    return div(classes: 'whatsapp-control', [
      button(
        type: ButtonType.button,
        classes: 'btn btn-primary btn-sm',
        onClick: () => setState(() {
          _open = !_open;
          _copied = false;
        }),
        [Component.text(copy.whatsappGenerate)],
      ),
      if (_open)
        div(classes: 'whatsapp-drawer card', [
          div(classes: 'whatsapp-drawer-header', [
            div([
              h3(classes: 'card-title', [Component.text(copy.whatsappTitle)]),
              if (copy.whatsappSubtitle.isNotEmpty)
                p(classes: 'whatsapp-subtitle', [Component.text(copy.whatsappSubtitle)]),
            ]),
            button(
              type: ButtonType.button,
              classes: 'btn btn-ghost btn-sm',
              onClick: () => setState(() => _open = false),
              [Component.text(copy.whatsappClose)],
            ),
          ]),
          textarea(
            classes: 'whatsapp-textarea',
            rows: 10,
            onInput: (value) => setState(() {
              _message = value;
              _copied = false;
            }),
            [Component.text(_message)],
          ),
          div(classes: 'whatsapp-actions', [
            button(
              type: ButtonType.button,
              classes: 'btn btn-secondary btn-sm',
              onClick: _copyToClipboard,
              [Component.text(_copied ? copy.whatsappCopied : copy.whatsappCopy)],
            ),
            a(
              href: waUrl,
              target: Target.blank,
              attributes: {'rel': 'noopener noreferrer'},
              classes: 'btn btn-primary btn-sm',
              [Component.text(copy.whatsappOpen)],
            ),
          ]),
        ]),
    ]);
  }
}
