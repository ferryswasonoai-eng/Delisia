-- Data ILUSTRASI (bukan data BOD sebenarnya) agar Assign To / Update Progress
-- dapat disimpan ke database. Ganti dengan data resmi lewat Master Data.
insert into public.units (name, kind) values
  ('Direktorat Contoh A', 'director'),
  ('Direktorat Contoh B', 'director'),
  ('Direktorat Contoh C', 'director'),
  ('Tim Contoh', 'other')
on conflict (name) do nothing;

insert into public.resolutions (meeting_date, doc_number, category, agenda, discussion, decision, due_date, status, progress)
select * from (values
  ('2026-05-06'::date, 'ILUSTRASI-001', 'General', 'BoD''s Agenda & Activities Update', 'Discussion 01', '[Ilustrasi] Keputusan contoh 1.1', '2026-07-05'::date, 'In Progress', 40),
  ('2026-05-06'::date, 'ILUSTRASI-001', 'General', 'BoD''s Agenda & Activities Update', 'Discussion 02', '[Ilustrasi] Keputusan contoh 1.2', null::date, 'No Action', 0),
  ('2026-05-06'::date, 'ILUSTRASI-002', 'General', 'BOC Meeting Material Update', 'Discussion 01', '[Ilustrasi] Keputusan contoh 2.1', '2026-08-01'::date, 'Done', 100),
  ('2026-05-06'::date, 'ILUSTRASI-002', 'General', 'BOC Meeting Material Update', 'Discussion 02', '[Ilustrasi] Keputusan contoh 2.2', '2026-06-15'::date, 'In Progress', 60)
) v(meeting_date, doc_number, category, agenda, discussion, decision, due_date, status, progress)
where not exists (select 1 from public.resolutions);
