enum LiveDiscoveryOrigin {
  waouh('Sur WAOUH'),
  external('Sources externes'),
  unknown('Source à vérifier');

  const LiveDiscoveryOrigin(this.label);
  final String label;
}

LiveDiscoveryOrigin liveDiscoveryOrigin({
  String? fabricId,
  Object? source,
  Object? sourceUrl,
  String? articleId,
}) {
  final key = (source is String ? source : '').trim().toLowerCase();
  final url = sourceUrl is String ? Uri.tryParse(sourceUrl) : null;
  final web = url != null && const ['http', 'https'].contains(url.scheme) && url.host.isNotEmpty;
  final waouhHost = url != null && (url.host == 'bot.bj' || url.host.endsWith('.bot.bj'));
  if (web && !waouhHost) return LiveDiscoveryOrigin.external;
  final id = fabricId ?? '';
  if (id.startsWith('buyer:') || const ['waouh_app', 'waouh', 'flutter', 'mobile', 'web', 'chat'].contains(key)) {
    return LiveDiscoveryOrigin.waouh;
  }
  if (key.isNotEmpty && !const ['unknown', 'nexus', 'signal'].contains(key)) return LiveDiscoveryOrigin.external;
  if (RegExp(r'^(external|signal|radar|catalog|scout):').hasMatch(id)) return LiveDiscoveryOrigin.external;
  if (id.startsWith('article:') || (articleId ?? '').isNotEmpty || (web && waouhHost)) return LiveDiscoveryOrigin.waouh;
  return LiveDiscoveryOrigin.unknown;
}

LiveDiscoveryOrigin liveResultOrigin(Map<String, dynamic> row) => liveDiscoveryOrigin(
  fabricId: row['fabric_id']?.toString(),
  source: row['source_key'] ?? row['source'],
  sourceUrl: row['source_url'] ?? (row['source'] is Map ? row['source']['url'] : null),
  articleId: row['article_id']?.toString(),
);
