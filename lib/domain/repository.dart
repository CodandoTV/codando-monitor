import 'package:codando_monitor_site/domain/models/site_catalog.dart';
import 'package:codando_monitor_site/domain/models/site_content.dart';

abstract interface class SiteContentRepository {
  Map<String, SiteContent> get contents;
  List<SitePage> get pages;
  SiteContent get defaultContent;
  SitePage get defaultPage;
  SiteContent contentFor(String lang);
  SiteCatalog get catalog;
}
