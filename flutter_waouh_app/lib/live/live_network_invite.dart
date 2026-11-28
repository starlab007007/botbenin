import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

class LiveNetworkInvite extends StatelessWidget {
  const LiveNetworkInvite({super.key});

  @override
  Widget build(BuildContext context) {
    return Align(
      alignment: Alignment.centerLeft,
      child: TextButton(
        onPressed: () async {
          var opened = false;
          try {
            opened = await launchUrl(
              Uri.https('bot.bj', '/reseau-waouh'),
              mode: LaunchMode.externalApplication,
            );
          } catch (_) {
            // Report launcher failures in the current screen.
          }
          if (!opened && context.mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text('Le réseau WAOUH est momentanément inaccessible.'),
              ),
            );
          }
        },
        child: const Text('Inviter un acheteur sur WAOUH'),
      ),
    );
  }
}
