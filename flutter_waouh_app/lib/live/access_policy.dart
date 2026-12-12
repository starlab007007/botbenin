const defaultPublicWaouhPath = '/app/chat';
const waouhGuidedHomePath = '/app/avatar/accueil';

const waouhAuthRequiredPrefixes = <String>[
  '/app/chat/',
  '/app/avatar/',
  '/app/missions',
  '/app/deal-room',
  '/app/ia',
  '/app/bots',
  '/app/agents',
  '/app/whatsapp',
  '/app/stock',
  '/app/presence',
  '/app/diffusion',
  '/app/partner',
  '/app/profile',
  '/app/notifications',
];

bool requiresWaouhAuthentication(String path) {
  if (path == defaultPublicWaouhPath || path == waouhGuidedHomePath || path == '/app/presence/checkin') return false;
  for (final prefix in waouhAuthRequiredPrefixes) {
    if (prefix.endsWith('/')) {
      if (path.startsWith(prefix)) return true;
    } else if (path == prefix || path.startsWith('$prefix/')) {
      return true;
    }
  }
  return false;
}

String normalizeWaouhNextRoute(
  String? value, {
  String fallback = defaultPublicWaouhPath,
}) {
  final raw = value?.trim() ?? '';
  if (raw.isEmpty || !raw.startsWith('/') || raw.startsWith('//')) {
    return fallback;
  }

  final uri = Uri.tryParse(raw);
  if (uri == null || uri.hasScheme || uri.host.isNotEmpty) return fallback;
  if (uri.path.startsWith('/app/auth')) return fallback;

  return canonicalWaouhRoomRoute(uri) ?? uri.toString();
}

String buildWaouhAuthRoute(String next) {
  final safe = normalizeWaouhNextRoute(next);
  return '/app/auth?next=${Uri.encodeComponent(safe)}';
}

/// Legacy server notification links and the native room route refer to the same room.
/// Preserve the query so authentication can resume the precise conversation.
String? canonicalWaouhRoomRoute(Uri uri) {
  if (uri.hasScheme || uri.hasAuthority) return null;
  if (uri.path == '/app/chat/room' || uri.path == '/app/deal-room') {
    return uri.replace(path: '/app/chat').toString();
  }
  if (uri.path == '/app/chat/waouh') {
    return uri.replace(path: '/app/chat', queryParameters: {
      ...uri.queryParameters, 'bot': '1',
    }).toString();
  }
  if (uri.path.startsWith('/app/chat/match/')) {
    return uri.replace(path: '/app/chat', queryParameters: {
      ...uri.queryParameters, 'match_key': uri.pathSegments.last,
    }).toString();
  }
  return null;
}

/// Query selectors refer to private discussions although the chat landing is public.
bool requiresWaouhChatTargetAuthentication(Uri uri) => uri.path == '/app/chat' && uri.queryParameters.keys.any(const {'room_id','fabric_id','component_id','match_key','bot'}.contains);
