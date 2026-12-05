-- 0003_security_hardening.sql
alter table private.game_question_keys enable row level security;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.sync_event_registered_count() from public, anon, authenticated;

revoke all on function public.register_for_event(uuid, text, text, text, text, text, text, text, text, text, jsonb, jsonb) from public, anon;
grant execute on function public.register_for_event(uuid, text, text, text, text, text, text, text, text, text, jsonb, jsonb) to authenticated;

revoke all on function public.start_game_attempt(text) from public, anon;
grant execute on function public.start_game_attempt(text) to authenticated;

revoke all on function public.submit_game_attempt(uuid, jsonb) from public, anon;
grant execute on function public.submit_game_attempt(uuid, jsonb) to authenticated;

revoke all on function public.admin_update_registration_status(uuid, text, text) from public, anon;
grant execute on function public.admin_update_registration_status(uuid, text, text) to authenticated;

revoke all on function public.staff_checkin_qr(uuid) from public, anon;
grant execute on function public.staff_checkin_qr(uuid) to authenticated;

revoke all on function public.admin_set_winner_status(uuid, text) from public, anon;
grant execute on function public.admin_set_winner_status(uuid, text) to authenticated;

revoke all on function public.admin_upsert_game_question(uuid, text, text, text, jsonb, text, int, text, text, jsonb, date, uuid) from public, anon;
grant execute on function public.admin_upsert_game_question(uuid, text, text, text, jsonb, text, int, text, text, jsonb, date, uuid) to authenticated;

revoke all on function public.admin_assign_role(uuid, text, boolean) from public, anon;
grant execute on function public.admin_assign_role(uuid, text, boolean) to authenticated;
