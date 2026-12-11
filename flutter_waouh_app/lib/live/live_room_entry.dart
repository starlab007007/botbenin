/// Stable Deal Room source identity; never promote a price-less catalogue row
/// into a fictitious article. Explicit references take precedence over generic ids.
String? liveRoomFabric(Map<String, dynamic> row, {bool allowGenericId = false}) {
  final uuid = RegExp(r'^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$', caseSensitive: false);
  String value(String key) => '${row[key] ?? ''}'.trim();
  final fabric = value('fabric_id');
  final parts = fabric.split(':');
  if (parts.length == 2 && const ['article','catalog','buyer','external','radar','legacy_external'].contains(parts.first) && uuid.hasMatch(parts.last)) return fabric;
  final source = value('source').isNotEmpty ? value('source').toLowerCase() : value('source_key').toLowerCase();
  final catalog = value('catalog_id');
  if (uuid.hasMatch(catalog)) return 'catalog:$catalog';
  final article = value('article_id');
  final id = value('id');
  final ref = value('source_id');
  if (const ['partner','catalog'].contains(source)) {
    for (final candidate in [article,ref,if(allowGenericId) id]) {
      if (uuid.hasMatch(candidate)) return 'catalog:$candidate';
    }
  }
  if (uuid.hasMatch(article)) return 'article:$article';
  if (source == 'radar' && uuid.hasMatch(ref)) return 'radar:$ref';
  if (source == 'external' && uuid.hasMatch(ref)) return 'external:$ref';
  if (allowGenericId && const ['','waouh','chat','waouh_app'].contains(source) && uuid.hasMatch(id)) return 'article:$id';
  return null;
}
