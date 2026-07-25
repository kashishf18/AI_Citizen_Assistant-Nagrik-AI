-- =============================================================
-- Nagrik AI — Full Database Migration (idempotent, safe to re-run)
-- Run this in your Supabase SQL Editor
-- =============================================================

-- 1. users table
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  auth_provider text,
  supabase_auth_id text unique,
  guest_id text unique,
  name text,
  created_at timestamptz default now()
);
alter table users add column if not exists supabase_auth_id text unique;
alter table users add column if not exists name text;
create index if not exists idx_users_supabase_auth_id on users(supabase_auth_id);
create index if not exists idx_users_guest_id on users(guest_id);

-- 2. chat_sessions table
create table if not exists chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  created_at timestamptz default now()
);
create index if not exists idx_chat_sessions_user_id on chat_sessions(user_id);

-- 3. chat_messages table
create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references chat_sessions(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  sources jsonb,
  created_at timestamptz default now()
);
alter table chat_messages add column if not exists sources jsonb;
create index if not exists idx_chat_messages_session_id on chat_messages(session_id);

-- 4. saved_schemes table
create table if not exists saved_schemes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  scheme_id text not null,
  checklist jsonb default '{}',
  saved_at timestamptz default now(),
  unique(user_id, scheme_id)
);
create index if not exists idx_saved_schemes_user_id on saved_schemes(user_id);

-- 5. feedback table (optional, for future use)
create table if not exists feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  message_id uuid,
  rating int check (rating between 1 and 5),
  comment text,
  created_at timestamptz default now()
);
