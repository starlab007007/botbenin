import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../main.dart' as legacy;
import 'live_chat_screens.dart';
import 'live_deal_room.dart';
import 'live_inbox_production.dart';
import 'live_match_chat_v2.dart';
import 'live_models.dart';

/// Every exchange lives in the existing /app/chat workspace. Legacy URLs only
/// resolve to a tab; a tab never materializes an additional negotiation.
class LiveChatWorkspace extends StatefulWidget {
  const LiveChatWorkspace({super.key, required this.uri, this.initial});
  final Uri uri;
  final LiveMatch? initial;
  @override State<LiveChatWorkspace> createState()=>_LiveChatWorkspaceState();
}
class _LiveChatWorkspaceState extends State<LiveChatWorkspace> {
  final Map<String,Widget> deals={};
  final Map<String,String> titles={};
  final Map<String,String> roomAliases={};
  String active='bot';
  bool botOpened=true;
  Widget? search;
  String searchTitle='Recherche';
  String? owner;
  @override void initState(){super.initState();_update();}
  @override void didUpdateWidget(covariant LiveChatWorkspace old){
    super.didUpdateWidget(old);
    if(old.uri!=widget.uri || old.initial!=widget.initial) _update();
  }
  void _update(){
    final p=widget.uri.queryParameters;
    final match=widget.initial;
    final key=p['match_key']??match?.key;
    if(key!=null && key.isNotEmpty){
      final tab='match:$key';
      titles[tab]=match?.title??titles[tab]??'Discussion';
      deals[tab]??=LiveMatchChatV2(key:ValueKey(tab),matchKey:key,initial:match,embedded:true,onClose:()=>_close(tab));
      active=tab;
    }else if(p.keys.any(const {'room_id','fabric_id','component_id'}.contains)){
      final ref=p['room_id']??p['fabric_id']??p['component_id'];
      final tab=roomAliases[ref]??'room:$ref';
      deals[tab]??=LiveDealRoomScreen(key:ValueKey(tab),roomId:p['room_id'],fabricId:p['fabric_id'],componentId:p['component_id'],saleArticleId:p['sale_article_id'],decisionVersion:p['decision_version'],delegate:p['delegate']=='1',embedded:true,onClose:()=>_close(tab),onResolved:(id,title)=>_resolved(tab,id,title));
      active=tab;
    }else{active=p['tab']=='inbox'?'inbox':'bot';if(active=='bot')botOpened=true;}
  }
  void _resolved(String tab,String id,String title){
    if(!mounted||!deals.containsKey(tab))return;
    if(roomAliases[id]==tab&&titles[tab]==title)return;
    setState((){
      final existing=roomAliases[id];
      if(existing!=null&&existing!=tab&&deals.containsKey(existing)){
        deals.remove(tab);titles.remove(tab);if(active==tab)active=existing;
      }else{roomAliases[id]=tab;titles[tab]=title;}
    });
  }
  void _openSearch(Widget page,String goal){setState((){search=page;searchTitle=goal;active='search';});}
  void _closeSearch(){setState((){search=null;active='bot';botOpened=true;});}
  void _close(String tab){setState((){deals.remove(tab);titles.remove(tab);roomAliases.removeWhere((_,value)=>value==tab);active='bot';botOpened=true;});context.go('/app/chat?bot=1');}
  void _select(String tab){setState((){active=tab;if(tab=='bot')botOpened=true;});}
  @override Widget build(BuildContext context){
    final auth=context.watch<legacy.AuthController>();
    final id=auth.user?.id;
    if(owner!=id){if(owner!=null){deals.clear();titles.clear();roomAliases.clear();active='inbox';botOpened=false;search=null;}owner=id;}
    if(!auth.signedIn)return const LiveInboxProductionScreen();
    final selected=active;
    Widget tab(String key,String title,IconData icon,{bool closable=false})=>Padding(
      padding:const EdgeInsets.only(right:6),
      child:ChoiceChip(
        avatar:Icon(icon,size:16),
        label:Row(mainAxisSize:MainAxisSize.min,children:[Text(title),if(closable)GestureDetector(onTap:()=>key=='search'?_closeSearch():_close(key),child:const Padding(padding:EdgeInsets.only(left:6),child:Icon(Icons.close,size:16)))]),
        selected:selected==key,onSelected:(_)=>_select(key),
        selectedColor:const Color(0xFFD2F2E9),
      ),
    );
    return Scaffold(
      appBar:AppBar(title:Row(children:[Image.asset('assets/bot/bot_avatar.png',width:34,height:34),const SizedBox(width:8),const Text('WAOUH One')]),backgroundColor:Colors.white),
      body:Column(children:[
        SingleChildScrollView(scrollDirection:Axis.horizontal,padding:const EdgeInsets.symmetric(horizontal:8),child:Row(children:[
          tab('inbox','Échanges',Icons.menu),
          tab('bot','Bot · Avatar IA',Icons.smart_toy_outlined),
          if(search!=null)tab('search','RECHERCHE · $searchTitle',Icons.search,closable:true),
          for(final entry in deals.entries)tab(entry.key, 'DEAL ROOM · ${titles[entry.key]??'Échange'}',Icons.forum_outlined,closable:true),
        ])),
        const Divider(height:1),
        Expanded(child:Stack(children:[
          Positioned.fill(key:const ValueKey('inbox'),child:Offstage(offstage:selected!='inbox',child:const LiveInboxProductionScreen())),
          if(botOpened)Positioned.fill(key:const ValueKey('bot'),child:Offstage(offstage:selected!='bot',child:LiveMainChatScreen(embedded:true,onSearch:_openSearch))),
          if(search!=null)Positioned.fill(key:const ValueKey('search'),child:Offstage(offstage:selected!='search',child:search!)),
          for(final entry in deals.entries)Positioned.fill(key:ValueKey(entry.key),child:Offstage(offstage:selected!=entry.key,child:entry.value)),
        ])),
      ]),
    );
  }
}
