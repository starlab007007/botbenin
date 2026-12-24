import 'package:flutter/widgets.dart';
import 'package:go_router/go_router.dart';

import 'live_models.dart';
import 'live_nexus_service.dart';

class LiveLegacyInterestException implements Exception {
  const LiveLegacyInterestException(this.message);
  final String message;
  @override
  String toString() => message;
}

/// Reprend une négociation déjà commencée avec ce vendeur.
Future<void> showLiveInterestedMatch(
    BuildContext context, LiveMatch match) async {
  if (!context.mounted) return;
  final path = Uri(path: '/app/chat', queryParameters: {'match_key': match.key}).toString();
  final router = GoRouter.of(context);
  if (router.routeInformationProvider.value.uri.toString() == path) return;
  // A Radar sheet or a Navigator page need not have its own GoRouterState.
  router.go(path, extra: match);
}

/// « Intéressé » ouvre toujours la Deal Room guidée, avec ou sans prix affiché (même règle que le Web).
/// Aucune offre ne part sans confirmation. Le serveur renvoie l'échange existant s'il y en a un.
Future<void> openLiveInterestedDiscussion(
  BuildContext context,
  NexusDiscoveryItem item,
) async {
  if (item.fabricId.trim().isEmpty) {
    throw const LiveLegacyInterestException('Annonce indisponible. Revenez aux résultats.');
  }
  if (!context.mounted) return;
  GoRouter.of(context).go(Uri(path: '/app/chat', queryParameters: {
    'fabric_id': item.fabricId,
    'unified': '1',
  }).toString());
}
