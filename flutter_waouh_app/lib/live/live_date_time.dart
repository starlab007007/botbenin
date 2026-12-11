import 'package:intl/intl.dart';

/// The displayed time is WAT (UTC+1), independent of the phone's time zone.
String? liveWaouhDateTime(Object? value) {
  final date = value is DateTime ? value : value is String ? DateTime.tryParse(value) : null;
  if (date == null) return null;
  return DateFormat('dd/MM/yyyy à HH:mm').format(
    date.toUtc().add(const Duration(hours: 1)),
  );
}
