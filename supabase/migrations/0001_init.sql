-- JAGA — skema awal + Row Level Security
create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  role text check (role in ('worker','employer')),
  full_name text,
  phone text,
  avatar_url text,
  verified_status text not null default 'unverified'
    check (verified_status in ('unverified','pending','verified')),
  location_lat float8,
  location_lng float8,
  radius_km int not null default 5,
  created_at timestamptz not null default now()
);

create table public.worker_categories (
  profile_id uuid references public.profiles(id) on delete cascade,
  category text not null,
  competency_score int,
  primary key (profile_id, category)
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references public.profiles(id),
  title text not null,
  category text not null,
  description text,
  location_lat float8,
  location_lng float8,
  wage_min int,
  wage_max int,
  wage_offered int not null,
  status text not null default 'published' check (status in ('draft','published','unpublished')),
  created_at timestamptz not null default now()
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  worker_id uuid not null references public.profiles(id),
  status text not null default 'applied'
    check (status in ('applied','contacted','agreed','rejected','completed')),
  created_at timestamptz not null default now(),
  unique (job_id, worker_id)
);

create table public.agreements (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) unique,
  agreement_code text not null unique, -- format: JAG-2026-XXXXXX
  agreed_wage int not null,
  duration text,
  start_date date,
  status text not null default 'ongoing' check (status in ('ongoing','completed','disputed')),
  created_at timestamptz not null default now()
);

create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  agreement_id uuid not null references public.agreements(id),
  rater_id uuid not null references public.profiles(id),
  ratee_id uuid not null references public.profiles(id),
  score int not null check (score between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (agreement_id, rater_id)
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references public.profiles(id),
  worker_id uuid not null references public.profiles(id),
  job_id uuid references public.jobs(id),
  unique (employer_id, worker_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id),
  content text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reported_by uuid not null references public.profiles(id),
  reported_profile_id uuid not null references public.profiles(id),
  agreement_id uuid references public.agreements(id),
  reason text not null,
  created_at timestamptz not null default now()
);

-- Buat profil otomatis saat user mendaftar
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'role', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ============ ROW LEVEL SECURITY ============
alter table public.profiles enable row level security;
alter table public.worker_categories enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.agreements enable row level security;
alter table public.ratings enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;

-- profiles: baca publik (kolom sensitif seperti phone hanya diekspos ke pihak
-- terkait lewat query aplikasi); update hanya milik sendiri
create policy "profiles baca publik" on public.profiles
  for select using (true);
create policy "profiles update milik sendiri" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- worker_categories
create policy "kategori baca publik" on public.worker_categories
  for select using (true);
create policy "kategori kelola milik sendiri" on public.worker_categories
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- jobs: publik hanya yang published; kelola hanya pemilik
create policy "jobs baca published atau milik sendiri" on public.jobs
  for select using (status = 'published' or employer_id = auth.uid());
create policy "jobs buat milik sendiri" on public.jobs
  for insert with check (employer_id = auth.uid());
create policy "jobs update milik sendiri" on public.jobs
  for update using (employer_id = auth.uid());
create policy "jobs hapus milik sendiri" on public.jobs
  for delete using (employer_id = auth.uid());

-- applications: worker lihat lamarannya; employer lihat pelamar job miliknya
create policy "applications pihak terkait baca" on public.applications
  for select using (
    worker_id = auth.uid()
    or exists (select 1 from public.jobs j where j.id = job_id and j.employer_id = auth.uid())
  );
create policy "applications worker melamar" on public.applications
  for insert with check (worker_id = auth.uid());
create policy "applications pihak terkait update" on public.applications
  for update using (
    worker_id = auth.uid()
    or exists (select 1 from public.jobs j where j.id = job_id and j.employer_id = auth.uid())
  );

-- agreements: hanya dua pihak terkait
create policy "agreements pihak terkait baca" on public.agreements
  for select using (
    exists (
      select 1 from public.applications a
      join public.jobs j on j.id = a.job_id
      where a.id = application_id
        and (a.worker_id = auth.uid() or j.employer_id = auth.uid())
    )
  );
create policy "agreements employer membuat" on public.agreements
  for insert with check (
    exists (
      select 1 from public.applications a
      join public.jobs j on j.id = a.job_id
      where a.id = application_id and j.employer_id = auth.uid()
    )
  );
create policy "agreements pihak terkait update" on public.agreements
  for update using (
    exists (
      select 1 from public.applications a
      join public.jobs j on j.id = a.job_id
      where a.id = application_id
        and (a.worker_id = auth.uid() or j.employer_id = auth.uid())
    )
  );

-- ratings: reputasi publik; hanya pihak kesepakatan yang selesai boleh menilai
create policy "ratings baca publik" on public.ratings
  for select using (true);
create policy "ratings pihak menilai setelah selesai" on public.ratings
  for insert with check (
    rater_id = auth.uid()
    and exists (
      select 1 from public.agreements g
      join public.applications a on a.id = g.application_id
      join public.jobs j on j.id = a.job_id
      where g.id = agreement_id
        and g.status = 'completed'
        and (a.worker_id = auth.uid() or j.employer_id = auth.uid())
    )
  );

-- conversations & messages: hanya dua pihak terkait
create policy "conversations pihak terkait" on public.conversations
  for select using (employer_id = auth.uid() or worker_id = auth.uid());
create policy "conversations pihak membuat" on public.conversations
  for insert with check (employer_id = auth.uid() or worker_id = auth.uid());

create policy "messages pihak terkait baca" on public.messages
  for select using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.employer_id = auth.uid() or c.worker_id = auth.uid())
    )
  );
create policy "messages pengirim adalah pihak" on public.messages
  for insert with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.employer_id = auth.uid() or c.worker_id = auth.uid())
    )
  );
create policy "messages tanda baca pihak" on public.messages
  for update using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.employer_id = auth.uid() or c.worker_id = auth.uid())
    )
  );

-- reports
create policy "reports buat sendiri" on public.reports
  for insert with check (reported_by = auth.uid());
create policy "reports lihat milik sendiri" on public.reports
  for select using (reported_by = auth.uid());
