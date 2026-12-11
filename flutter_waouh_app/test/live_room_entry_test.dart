import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/material.dart';
import '../lib/live/live_waouh_flow_ui.dart';
import '../lib/live/live_room_entry.dart';

void main() {
  const id = '0bff193e-1028-474e-a44f-34ad062af638';
  const article = '11111111-2222-3333-4444-555555555555';
  test('unpriced partner result retains the catalogue identity', () {
    expect(liveRoomFabric({'source':'partner','id':id,'price_min':null}, allowGenericId:true), 'catalog:$id');
    expect(liveRoomFabric({'source':'partner','article_id':id}), 'catalog:$id');
    expect(liveRoomFabric({'catalog_id':id,'article_id':article}), 'catalog:$id');
  });
  test('stable identities are used without inventing internal articles', () {
    expect(liveRoomFabric({'fabric_id':'catalog:$id','article_id':article}), 'catalog:$id');
    expect(liveRoomFabric({'article_id':article}), 'article:$article');
    expect(liveRoomFabric({'source':'radar','source_id':id}), 'radar:$id');
    expect(liveRoomFabric({'source':'unknown','id':id},allowGenericId:true), isNull);
    expect(liveRoomFabric({'fabric_id':'invalid'}), isNull);
  });
  testWidgets('unpriced result shows both explicit paths and the timestamp', (tester) async {
    var manual = 0, bot = 0;
    await tester.pumpWidget(MaterialApp(home: Scaffold(body: SingleChildScrollView(child:
      WaouhOfferCard(title:'Carreaux',priceLabel:'Prix à demander',tag:WaouhPriceTag.ask,
        city:'Abomey-Calavi',observedAt:'11/12/2026 à 22:35',showPriceTag:false,
        actionLabel:'Demander le prix',botLabel:'Bot demande le prix',
        onWant:()=>manual++,onBot:()=>bot++)))));
    expect(find.text('11/12/2026 à 22:35'), findsOneWidget);
    await tester.tap(find.text('Demander le prix'));
    await tester.tap(find.text('Bot demande le prix'));
    expect(manual,1);
    expect(bot,1);
  });
}
