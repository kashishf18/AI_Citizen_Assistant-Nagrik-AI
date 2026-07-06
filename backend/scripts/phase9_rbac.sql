create table admins (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  role text not null check (role in ('super_admin', 'editor', 'viewer')),
  created_at timestamptz default now()
);
