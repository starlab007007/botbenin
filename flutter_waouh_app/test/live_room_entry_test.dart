import 'package:flutter_test/flutter_test.dart';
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
}
