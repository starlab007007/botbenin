import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

class LiveRoomProposalSheet extends StatefulWidget {
  const LiveRoomProposalSheet({
    super.key,
    required this.room,
    this.amount,
  });

  final Map<String, dynamic> room;
  final num? amount;

  @override
  State<LiveRoomProposalSheet> createState() => _LiveRoomProposalSheetState();
}

class _LiveRoomProposalSheetState extends State<LiveRoomProposalSheet> {
  final _form = GlobalKey<FormState>();
  late final Map<String, TextEditingController> _fields;
  late bool _delivery;
  bool _more = false;
  bool get _product => widget.room['kind'] != 'service' && widget.room['kind'] != 'project';

  @override
  void initState() {
    super.initState();
    final agreement = widget.room['agreement'] as Map?;
    final terms = agreement?['terms'] as Map? ?? {};
    final title = widget.room['title'];
    _delivery = terms['delivery_mode'] == 'delivery';
    _fields = {
      for (final entry in <String, Object?>{
        'amount': widget.amount ?? terms['amount'] ?? widget.room['price'],
        'quantity': terms['quantity'] ?? 1,
        'scope': terms['scope'] ?? title,
        'deadline': terms['deadline'] ?? 'Sous 48 h',
        'payment': terms['payment'] ?? 'À la remise',
        'exclusions': terms['exclusions'] ?? 'À préciser',
        'expected_result': terms['expected_result'] ?? title,
        'delivery_address': terms['delivery_address'],
        'delivery_fee': terms['delivery_fee'],
      }.entries)
        entry.key: TextEditingController(text: entry.value?.toString()),
    };
    _more = _value('expected_result').length < 3 || (_product && _value('scope').length < 3);
  }

  @override
  void dispose() {
    for (final controller in _fields.values) {
      controller.dispose();
    }
    super.dispose();
  }

  String _value(String key) => _fields[key]!.text.trim();
  num? _number(String key) => num.tryParse(_value(key).replaceAll(',', '.'));

  Widget _field(String key, String label, {int min = 1, bool numeric = false, bool optional = false}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: TextFormField(
        controller: _fields[key],
        keyboardType: numeric ? const TextInputType.numberWithOptions(decimal: true) : TextInputType.text,
        decoration: InputDecoration(labelText: label),
        onChanged: (_) => setState(() {}),
        validator: (_) {
          if (optional && _value(key).isEmpty) return null;
          if (numeric) {
            final value = _number(key);
            if (value == null || !value.isFinite || value < min || value > 1e10 ||
                key == 'quantity' && (value != value.round() || value > 100000)) {
              return 'Vérifiez ce montant ou cette quantité.';
            }
          } else if (_value(key).length < min) {
            return 'Complétez ce champ.';
          }
          return null;
        },
      ),
    );
  }

  void _send() {
    if (!_form.currentState!.validate()) return;
    final fee = _number('delivery_fee');
    Navigator.of(context).pop({
      'amount': _number('amount'),
      'quantity': _number('quantity')?.round(),
      for (final key in ['scope', 'deadline', 'payment', 'exclusions', 'expected_result']) key: _value(key),
      if (_product || _delivery) 'delivery_mode': _delivery ? 'delivery' : 'pickup',
      if (_delivery) 'delivery_address': _value('delivery_address'),
      if (_delivery && fee != null && fee > 0) 'delivery_fee': fee,
    });
  }

  @override
  Widget build(BuildContext context) {
    final amount = _number('amount');
    final fee = _number('delivery_fee') ?? 0;
    final showTotal = _delivery && fee > 0 && fee.isFinite && amount != null && amount.isFinite;
    return SingleChildScrollView(
      padding: EdgeInsets.fromLTRB(20, 8, 20, 20 + MediaQuery.viewInsetsOf(context).bottom),
      child: Form(key: _form, child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text('Votre proposition', style: Theme.of(context).textTheme.headlineSmall),
        const SizedBox(height: 14),
        _field('amount', _product ? 'Prix hors livraison · F CFA' : 'Montant · F CFA', numeric: true),
        if (_product || _delivery) ...[
          SegmentedButton<bool>(
            segments: const [
              ButtonSegment(value: false, label: Text('Retrait')),
              ButtonSegment(value: true, label: Text('Livraison')),
            ],
            selected: {_delivery},
            onSelectionChanged: (selected) => setState(() => _delivery = selected.single),
          ),
          const SizedBox(height: 12),
        ],
        if (_delivery) ...[
          _field('delivery_address', 'Adresse de livraison', min: 5),
          _field('delivery_fee', 'Frais de livraison · F CFA', min: 0, numeric: true, optional: true),
        ],
        if (!_product) ...[
          _field('scope', 'Périmètre', min: 3),
          _field('deadline', 'Délai', min: 3),
        ],
        if (showTotal) Text('Prix + frais saisis · ${NumberFormat.decimalPattern('fr').format(amount + fee)} F CFA'),
        TextButton(
          onPressed: () => setState(() => _more = !_more),
          child: Text(_more ? 'Réduire les conditions' : '${_value('deadline')} · ${_value('payment')}'),
        ),
        if (_more) ...[
          _field('quantity', 'Quantité', numeric: true),
          if (_product) ...[
            _field('scope', 'Périmètre', min: 3),
            _field('deadline', 'Délai', min: 3),
          ],
          _field('payment', 'Paiement convenu', min: 2),
          _field('expected_result', 'Résultat attendu', min: 3),
          _field('exclusions', 'Exclusions'),
        ],
        FilledButton(onPressed: _send, child: const Text('Envoyer la proposition')),
      ])),
    );
  }
}
