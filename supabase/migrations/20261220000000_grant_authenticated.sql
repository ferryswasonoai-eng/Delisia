-- Hak tabel untuk role authenticated. RLS tetap membatasi baris; anon tidak diberi akses.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles, public.units, public.resolutions, public.resolution_assignees, public.resolution_activity_logs to authenticated;
grant usage, select on all sequences in schema public to authenticated;
