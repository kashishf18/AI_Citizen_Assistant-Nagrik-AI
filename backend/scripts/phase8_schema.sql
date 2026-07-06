create table feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  message_id uuid,
  rating int not null, -- e.g. 1 = thumbs up, -1 = thumbs down
  comment text,
  created_at timestamp default now()
);

create table kb_documents (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  scheme_id text,
  chunk_count int,
  indexed_at timestamp default now(),
  status text default 'active' -- 'active' | 'pending' | 'deleted'
);

alter table feedback enable row level security;
alter table kb_documents enable row level security;
