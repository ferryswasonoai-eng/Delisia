-- Delisia: skema modul BOD Resolution (Postgres / Supabase).
-- SUMBER: disimpulkan dari mockup monitoring-bod-reso.html (lampiran tidak memuat DDL SQLite).
-- ASUMSI tipe data ditandai [ASUMSI]. Belum diterapkan ke database.

create extension if not exists pgcrypto;

-- Profil pengguna (1:1 dengan auth.users). Role mendukung menu Access Management. [ASUMSI]
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  unit text,
  role text not null default 'viewer' check (role in ('admin','corsec','viewer')),
  created_at timestamptz not null default now()
);

-- Master unit/PIC (dropdown "Choose PIC" / "Assign To").
create table public.units (
  id bigint generated always as identity primary key,
  name text not null unique,
  kind text not null default 'other' check (kind in ('group','director','bm','other')), -- [ASUMSI]
  is_active boolean not null default true
);

-- Resolusi BOD (satu baris tabel Monitoring BOD Reso).
create table public.resolutions (
  id uuid primary key default gen_random_uuid(),
  meeting_date date not null,
  doc_number text not null,                    -- mis. 11/CS.01/CS-01/VI/2026
  category text not null default 'General',    -- [ASUMSI: teks bebas]
  agenda text not null,
  discussion text,
  decision text,
  due_date date,                               -- null = 'To be announced'
  directorate text,                            -- [ASUMSI: teks bebas]
  status text not null default 'No Action'
    check (status in ('No Action','Open','In Progress','Done','ASKAPPROVAL:DIRECTOR')), -- [ASUMSI]
  progress smallint not null default 0 check (progress between 0 and 100),
  next_action text,
  note text,
  priority text not null default 'Normal' check (priority in ('Normal','High','Critical')),
  assign_message text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index resolutions_meeting_date_idx on public.resolutions (meeting_date desc);
create index resolutions_status_idx on public.resolutions (status);
create index resolutions_created_by_idx on public.resolutions (created_by);

-- Penugasan RACI. Aturan UI: min 1 R (maks 2 unit), maks 1 A, C dan I tidak dibatasi.
create table public.resolution_assignees (
  resolution_id uuid not null references public.resolutions(id) on delete cascade,
  unit_id bigint not null references public.units(id),
  raci text not null check (raci in ('R','A','C','I')),
  primary key (resolution_id, unit_id)
);
create index resolution_assignees_unit_idx on public.resolution_assignees (unit_id);

-- Log aktivitas ("View Activity"). [ASUMSI: UI saat ini hanya mensintesis dari data baris]
create table public.resolution_activity_logs (
  id bigint generated always as identity primary key,
  resolution_id uuid not null references public.resolutions(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  detail jsonb,
  created_at timestamptz not null default now()
);
create index resolution_activity_logs_res_idx on public.resolution_activity_logs (resolution_id, created_at desc);
create index resolution_activity_logs_actor_idx on public.resolution_activity_logs (actor_id);

create function public.enforce_raci_limits() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.raci = 'R' and (select count(*) from public.resolution_assignees
       where resolution_id = new.resolution_id and raci = 'R'
         and unit_id <> new.unit_id) >= 2 then
    raise exception 'Maksimal 2 unit Responsible per resolusi';
  end if;
  if new.raci = 'A' and (select count(*) from public.resolution_assignees
       where resolution_id = new.resolution_id and raci = 'A'
         and unit_id <> new.unit_id) >= 1 then
    raise exception 'Maksimal 1 Accountable per resolusi';
  end if;
  return new;
end $$;
create trigger raci_limits before insert or update on public.resolution_assignees
  for each row execute function public.enforce_raci_limits();

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger resolutions_touch before update on public.resolutions
  for each row execute function public.touch_updated_at();

create function public.current_role_name() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = (select auth.uid())
$$;
revoke execute on function public.current_role_name() from public, anon;
grant execute on function public.current_role_name() to authenticated;

alter table public.profiles enable row level security;
alter table public.units enable row level security;
alter table public.resolutions enable row level security;
alter table public.resolution_assignees enable row level security;
alter table public.resolution_activity_logs enable row level security;

create policy profiles_self_or_admin_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.current_role_name()) = 'admin');
create policy profiles_admin_write on public.profiles for all to authenticated
  using ((select public.current_role_name()) = 'admin')
  with check ((select public.current_role_name()) = 'admin');

create policy units_read on public.units for select to authenticated using (true);
create policy units_admin_write on public.units for all to authenticated
  using ((select public.current_role_name()) in ('admin','corsec'))
  with check ((select public.current_role_name()) in ('admin','corsec'));

create policy resolutions_read on public.resolutions for select to authenticated using (true);
create policy resolutions_write on public.resolutions for all to authenticated
  using ((select public.current_role_name()) in ('admin','corsec'))
  with check ((select public.current_role_name()) in ('admin','corsec'));

create policy assignees_read on public.resolution_assignees for select to authenticated using (true);
create policy assignees_write on public.resolution_assignees for all to authenticated
  using ((select public.current_role_name()) in ('admin','corsec'))
  with check ((select public.current_role_name()) in ('admin','corsec'));

create policy logs_read on public.resolution_activity_logs for select to authenticated using (true);
create policy logs_insert on public.resolution_activity_logs for insert to authenticated
  with check ((select public.current_role_name()) in ('admin','corsec') and actor_id = (select auth.uid()));
