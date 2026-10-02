create extension if not exists pgcrypto;

create table users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  created_at timestamptz default now()
);

create table profiles (
  user_id uuid primary key references users(id) on delete cascade,
  name text,
  location text,
  budget int,
  skills text,
  resources text,
  hours_per_day int,
  language text default 'en'
);

create table business_plans (
  id bigint generated always as identity primary key,
  user_id uuid references users(id) on delete cascade,
  business_type text,
  plan_json jsonb,
  selected boolean default false,
  created_at timestamptz default now()
);

create table transactions (
  id bigint generated always as identity primary key,
  user_id uuid references users(id) on delete cascade,
  type text check (type in ('expense', 'revenue')),
  category text,
  amount int,
  date date default current_date,
  note text
);

create table progress (
  id bigint generated always as identity primary key,
  user_id uuid references users(id) on delete cascade,
  module_id text,
  completed boolean default false,
  points int default 0
);