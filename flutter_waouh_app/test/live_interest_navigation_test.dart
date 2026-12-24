import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:waouh_app_native/live/live_legacy_interest.dart';
import 'package:waouh_app_native/live/live_models.dart';
import 'package:waouh_app_native/live/live_nexus_service.dart';
import 'package:waouh_app_native/live/live_room_entry.dart';

const id = '0bff193e-1028-474e-a44f-34ad062af638';
const other = '11111111-2222-4333-8444-555555555555';

void main() {
  for (final fabric in const ['article:$id', 'catalog:$id', 'external:$id']) {
    testWidgets('« Intéressé » opens the guided Deal Room for $fabric, even with a displayed price', (tester) async {
      final item = NexusDiscoveryItem.fromJson({
        'fabric_id': fabric,
        'subject': 'Mercedes',
        'price_min': 5000000,
      });
      final router = GoRouter(initialLocation: '/results', routes: [
        GoRoute(
            path: '/results',
            builder: (context, _) => Scaffold(
                body: FilledButton(
                    onPressed: () => openLiveInterestedDiscussion(context, item),
                    child: const Text('Intéressé')))),
        GoRoute(path: '/app/chat', builder: (_, state) => const Scaffold(body: Text('Deal Room'))),
      ]);
      await tester.pumpWidget(MaterialApp.router(routerConfig: router));
      await tester.tap(find.text('Intéressé'));
      await tester.pumpAndSettle();
      expect(find.text('Deal Room'), findsOneWidget);
      expect(router.routeInformationProvider.value.uri.queryParameters, {'fabric_id': fabric, 'unified': '1'});
      await tester.pumpWidget(const SizedBox.shrink());
      router.dispose();
    });
  }

  test('« intéressé N » typed in the chat designates the displayed offer', () {
    final rows = <Map<String, dynamic>>[
      {'index': 1, 'id': id, 'source': 'waouh'},
      {'index': 2, 'id': other, 'source': 'partner'},
    ];
    expect(liveTypedInterestFabric('intéressé 1', rows), 'article:$id');
    expect(liveTypedInterestFabric('Je suis intéressée n°2', rows), 'catalog:$other');
    expect(liveTypedInterestFabric('interressé 1', rows), 'article:$id');
    expect(liveTypedInterestFabric('intéressé', rows), isNull);
    expect(liveTypedInterestFabric('intéressé 3', rows), isNull);
    expect(liveTypedInterestFabric('intéressé par un iPhone', rows), isNull);
    expect(liveTypedInterestFabric('intéressé', [rows.first]), 'article:$id');
  });

  test('a room alert opens its Deal Room before the general chat', () {
    LiveNotification alert(String url) => LiveNotification.fromJson({
          'id': 'n',
          'notification_type': 'new_buyer',
          'sent_at': '2026-12-24T12:00:00Z',
          'payload': {
            'url': url,
            'smart': {
              'schema': 'waouh.smart.v1',
              'route': '/app/chat/waouh',
              'actions': [
                {'id': 'open_context', 'label': 'Ouvrir', 'route': '/app/chat/waouh'}
              ],
            },
          },
        });
    expect(alert('/app/deal-room?room_id=$id').smartActionUrl, '/app/deal-room?room_id=$id');
    expect(alert('https://example.org/?room_id=$id').roomRoute, isNull);
    expect(alert('/app/chat/waouh').smartActionUrl, '/app/chat/waouh');
  });
}
