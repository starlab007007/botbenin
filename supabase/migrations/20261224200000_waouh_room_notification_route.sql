-- Une alerte liée à une Deal Room ouvre cette Deal Room, et non le chat général.
-- Le déclencheur passe avant trg_waouh_smart_notifications (ordre alphabétique), qui recopie target_route dans les boutons.
create or replace function public.waouh_room_notification_route()
returns trigger language plpgsql set search_path to 'pg_catalog', 'public' as $function$
declare v_room text := substring(new.payload->>'url' from '^/app/deal-room\?room_id=([0-9a-f-]{36})(?:&|$)');
begin
  if v_room is not null and coalesce(new.payload->>'target_route', '') = '' then
    new.payload := new.payload || jsonb_build_object('target_route', '/app/chat?room_id=' || v_room);
  end if;
  return new;
end $function$;
revoke all on function public.waouh_room_notification_route() from public, anon, authenticated;
drop trigger if exists aa_waouh_room_notification_route on public.waouh_notifications;
create trigger aa_waouh_room_notification_route before insert on public.waouh_notifications
  for each row execute function public.waouh_room_notification_route();
