import 'package:web/web.dart' as web;

void copyTextToClipboard(String text) {
  web.window.navigator.clipboard.writeText(text);
}
