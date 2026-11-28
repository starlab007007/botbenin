import 'package:flutter/material.dart';

/// A read-only view of the room's recorded activity and next decision.
class LiveRoomJourney extends StatelessWidget {
  const LiveRoomJourney({
    super.key,
    this.flow,
    this.guidance,
    this.actionLabel,
    this.onAction,
    required this.busy,
  });

  final Map? flow, guidance;
  final String? actionLabel;
  final VoidCallback? onAction;
  final bool busy;

  Widget _line(BuildContext context, IconData icon, String label, String value, {bool current = false}) {
    const ink = Color(0xFF24487D);
    return Container(
      decoration: current
          ? BoxDecoration(color: const Color(0xFFEEF3FF), borderRadius: BorderRadius.circular(12))
          : null,
      padding: const EdgeInsets.symmetric(vertical: 7, horizontal: 4),
      child: Row(
        children: [
          Icon(icon, size: 17, color: current ? ink : const Color(0xFF45746C)),
          const SizedBox(width: 8),
          SizedBox(width: 63, child: Text(label, style: const TextStyle(fontSize: 13))),
          Expanded(child: AnimatedSwitcher(
            duration: MediaQuery.disableAnimationsOf(context) ? Duration.zero : const Duration(milliseconds: 180),
            layoutBuilder: (currentChild, previousChildren) => Stack(
              alignment: Alignment.centerLeft,
              children: [...previousChildren, if (currentChild != null) currentChild],
            ),
            child: Text(value, key: ValueKey(value), style: TextStyle(
            fontSize: 14, color: current ? ink : const Color(0xFF4D6077),
            fontWeight: current ? FontWeight.w700 : FontWeight.w400,
          )))),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final payload = flow?['schema'] == 'waouh.room_flow.v1' ? flow : null;
    final title = payload?['current'] ?? guidance?['title'] ?? 'Échange en cours';
    final label = payload?['actor'] ?? guidance?['actor_label'] ?? '';
    final status = guidance?['status'];
    String? upcoming;
    if (payload == null && status == 'active') {
      final steps = (guidance?['steps'] as List? ?? []).whereType<Map>().toList();
      final currentIndex = steps.indexWhere((step) => step['state'] == 'current');
      for (final step in steps.skip(currentIndex + 1)) {
        if (step['state'] == 'upcoming') {
          upcoming = step['label']?.toString();
          break;
        }
      }
    }
    final next = payload?['next'] ?? upcoming;
    return DecoratedBox(
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(24),
        border: Border.all(color: const Color(0xFFE0E7F1))),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Semantics(liveRegion: true, child: Column(children: [
            _line(context, Icons.check_rounded, 'Fait', (payload?['done'] ?? 'Échange ouvert').toString()),
            _line(context, Icons.circle_outlined, status == 'completed' ? 'Terminé' : 'En cours', title.toString(), current: true),
            if (next != null) _line(context, Icons.schedule, 'Ensuite', next.toString()),
          ])),
          if (label.toString().isNotEmpty) Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(label.toString(), style: const TextStyle(fontSize: 12, color: Color(0xFF435673))),
          ),
          if (guidance?['detail'] != null &&
              (status == 'blocked' || const ['payment_report', 'resume_bot'].contains(guidance?['action'])))
            Padding(padding: const EdgeInsets.only(top: 6), child: Text(guidance!['detail'].toString())),
          if (onAction != null && actionLabel != null) Padding(
            padding: const EdgeInsets.only(top: 12),
            child: FilledButton(onPressed: busy ? null : onAction, child: Text(actionLabel!)),
          ),
        ]),
      ),
    );
  }
}
