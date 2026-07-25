-- Enable the pgcrypto extension for gen_random_uuid()
create extension if not exists "pgcrypto";

-- 1. Users Table
-- Supports both guest users (guest_id) and Google authenticated users (from Supabase Auth)
create table users (
  id uuid primary key default gen_random_uuid(),
  guest_id text unique,
  auth_provider text not null, -- 'guest' or 'google'
  created_at timestamptz default now()
);

-- 2. Chat Sessions Table
create table chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade not null,
  created_at timestamptz default now()
);

-- 3. Chat Messages Table
create table chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references chat_sessions(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz default now()
);

-- 4. Saved Schemes Table (Dashboard Checklist)
create table saved_schemes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade not null,
  scheme_id text not null,
  checklist jsonb default '{}'::jsonb,
  saved_at timestamptz default now(),
  unique(user_id, scheme_id)
);

-- Note: 'feedback', 'kb_documents', and 'admins' tables are created in phase 8 and phase 9 SQL files respectively.
-- RLS Policies (Optional but good practice)
-- Since the FastAPI backend uses the SERVICE_ROLE_KEY, it bypasses RLS automatically. 
-- However, enabling RLS secures the database if accessed directly via anon keys from a frontend.
alter table users enable row level security;
alter table chat_sessions enable row level security;
alter table chat_messages enable row level security;
alter table saved_schemes enable row level security;

-- (Optional) If you want to use Row Level Security via Supabase Auth:
-- create policy "Users can manage their own row" on users for all using (auth.uid() = id);
-- create policy "Users can manage their own sessions" on chat_sessions for all using (auth.uid() = user_id);
-- ... etc.

-- Indexes for performance
create index idx_chat_sessions_user_id on chat_sessions(user_id);
create index idx_chat_messages_session_id on chat_messages(session_id);
create index idx_saved_schemes_user_id on saved_schemes(user_id);
