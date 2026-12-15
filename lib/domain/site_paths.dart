/// Helpers for page-relative links and canonical URLs that work both at `/`
/// locally and under a `/codando-monitor/` subpath on GitHub Pages.
abstract final class SitePaths {
  /// Returns the Jaspr route path for [lang] (`/` for `pt-BR`, `/en` for `en`).
  static String pageRoute(String lang) {
    return lang == 'pt-BR' ? '/' : '/en';
  }

  /// Returns a page-relative href from [fromLang] to [targetPath].
  ///
  /// For example:
  /// - from `pt-BR` (`/`) to `/en` -> `en/`
  /// - from `en` (`/en/`) to `/` -> `../`
  /// - from `pt-BR` (`/`) to `site.css` -> `site.css`
  /// - from `en` (`/en/`) to `site.css` -> `../site.css`
  static String relativeHref({required String fromLang, required String targetPath}) {
    final normalized = targetPath.startsWith('/') ? targetPath.substring(1) : targetPath;
    if (fromLang == 'pt-BR') {
      if (normalized.isEmpty) return './';
      return normalized == 'en' ? 'en/' : normalized;
    }
    // fromLang == 'en' (served at /en/)
    if (normalized.isEmpty) return '../';
    if (normalized == 'en') return './';
    return '../$normalized';
  }

  /// Returns the canonical URL for [lang] given [siteUrl].
  static String canonicalUrl({required String siteUrl, required String lang}) {
    final base = siteUrl.endsWith('/') ? siteUrl : '$siteUrl/';
    return lang == 'pt-BR' ? base : '${base}en/';
  }

  /// Rewrites root-relative Jaspr client bundle `<script src="/main.client.dart...">` tags
  /// in [html] to page-relative paths for the given directory [depth] (`0` for `index.html`,
  /// `1` for `en/index.html`, etc.) so `@client` islands hydrate under subpath deployments.
  static String relativizeClientScripts(String html, {required int depth}) {
    final prefix = depth <= 0 ? '' : List.filled(depth, '../').join();
    final pattern = RegExp(r'(<script\b[^>]*?\bsrc=")/(main\.client\.dart\.[^"]+")');
    return html.replaceAllMapped(pattern, (match) => '${match.group(1)}$prefix${match.group(2)}');
  }
}
