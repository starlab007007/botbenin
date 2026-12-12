import 'package:flutter_test/flutter_test.dart';
import 'package:waouh_app_native/live/access_policy.dart';

void main() {
  group('WAOUH access policy', () {
    test('keeps discovery routes public and personal actions private', () {
      expect(requiresWaouhAuthentication('/app/chat'), isFalse);
      expect(requiresWaouhAuthentication('/app/avatar'), isFalse);
      expect(requiresWaouhAuthentication(waouhGuidedHomePath), isFalse);
      expect(requiresWaouhAuthentication('/app/nexus'), isFalse);
      expect(requiresWaouhAuthentication('/app/presence/checkin'), isFalse);
      expect(requiresWaouhAuthentication('/app/chat/waouh'), isTrue);
      expect(requiresWaouhAuthentication('/app/avatar/acheter'), isTrue);
      expect(requiresWaouhAuthentication('/app/diffusion'), isTrue);
      expect(requiresWaouhAuthentication('/app/profile'), isTrue);
      expect(requiresWaouhAuthentication('/app/deal-room'), isTrue);
      expect(requiresWaouhAuthentication('/app/notifications'), isTrue);
    });

    test('rejects external and auth-loop redirects', () {
      expect(normalizeWaouhNextRoute('https://example.com'), defaultPublicWaouhPath);
      expect(normalizeWaouhNextRoute('//example.com'), defaultPublicWaouhPath);
      expect(normalizeWaouhNextRoute('/app/auth/email'), defaultPublicWaouhPath);
    });

    test('old chat routes resolve to the single existing chat path', () {
      expect(canonicalWaouhRoomRoute(Uri.parse('/app/chat/room?room_id=r')), '/app/chat?room_id=r');
      expect(canonicalWaouhRoomRoute(Uri.parse('/app/chat/match/art_a_buyer_b')), '/app/chat?match_key=art_a_buyer_b');
      expect(canonicalWaouhRoomRoute(Uri.parse('/app/chat?room_id=r')), isNull);
    });
    test('preserves safe internal destinations', () {
      expect(
        normalizeWaouhNextRoute('/app/chat/42?from=radar'),
        '/app/chat/42?from=radar',
      );
      expect(
        buildWaouhAuthRoute('/app/diffusion'),
        '/app/auth?next=%2Fapp%2Fdiffusion',
      );
    });
  });
}
