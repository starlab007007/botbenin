import 'package:flutter/material.dart';

/// The decision and status shown at the top of an exchange.
class LiveRoomJourney extends StatelessWidget {
  const LiveRoomJourney({
    super.key,
    this.flow,
    this.guidance,
    this.actionLabel,
    this.nextAt,
    this.onAction,
    required this.busy,
  });

  final Map? flow, guidance;
  final String? actionLabel, nextAt;
  final VoidCallback? onAction;
  final bool busy;

  @override
  Widget build(BuildContext context) {
    final payload = flow?['schema'] == 'waouh.room_flow.v1' ? flow : null;
    final status = guidance?['status'];
    final completed = status == 'completed';
    final title = completed
        ? 'Échange clôturé'
        : (payload?['current'] ?? guidance?['title'] ?? 'Échange en cours').toString();
    final actor = (payload?['actor'] ?? guidance?['actor_label'] ?? '').toString();
    final showActor = !completed && !['', title].contains(actor);
    final done = payload?['done'];
    final next = payload?['next'];
    final action = guidance?['action'];
    final detail = guidance?['detail'];

    return DecoratedBox(
      decoration: BoxDecoration(
        color: completed ? const Color(0xFFF1FAF6) : Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: completed ? const Color(0xFFCFEBE0) : const Color(0xFFE0E7F1)),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Semantics(
            liveRegion: true,
            child: Row(children: [
              if (completed || onAction == null) ...[
                Icon(completed ? Icons.check_rounded : Icons.schedule,
                  color: completed ? const Color(0xFF126147) : const Color(0xFF52627A), size: 21),
                const SizedBox(width: 8),
              ],
              Expanded(child: Text(title, style: Theme.of(context).textTheme.titleMedium?.copyWith(
                color: completed ? const Color(0xFF126147) : null,
                fontWeight: FontWeight.w700,
              ))),
              if (showActor) ...[
                const SizedBox(width: 8),
                Flexible(child: Text(actor, style: const TextStyle(fontSize: 12, color: Color(0xFF435673)))),
              ],
            ]),
          ),
          if (action == 'payment_report')
            const Padding(padding: EdgeInsets.only(top: 6), child: Text('Déclaration uniquement.')),
          if (detail != null && (status == 'blocked' || action == 'resume_bot'))
            Padding(padding: const EdgeInsets.only(top: 6), child: Text(detail.toString())),
          if (onAction != null && actionLabel != null)
            Padding(
              padding: const EdgeInsets.only(top: 10),
              child: completed
                  ? Align(alignment: Alignment.centerLeft, child: TextButton(onPressed: busy ? null : onAction, child: Text(actionLabel!)))
                  : FilledButton(onPressed: busy ? null : onAction, child: Text(actionLabel!)),
            ),
          if (!completed && next != null)
            Padding(padding: const EdgeInsets.only(top: 6), child: Text('Ensuite · $next')),
          if (!completed && nextAt != null)
            Padding(padding: const EdgeInsets.only(top: 6), child: Text('Prochain passage de Bot · $nextAt')),
          if (!completed && done != null)
            ExpansionTile(
              dense: true,
              tilePadding: EdgeInsets.zero,
              title: const Text('Suivi'),
              expandedCrossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (done != null) Text('Fait · $done'),
              ],
            ),
        ]),
      ),
    );
  }
}
