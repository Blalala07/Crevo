-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES (Creator details)
create table profiles (
  id UUID PRIMARY KEY references auth.users on delete cascade,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP with time zone default now(),
  updated_at TIMESTAMP with time zone default now()
);

-- SUBSCRIPTIONS (Crevo SaaS)
create table subscriptions (
  id UUID PRIMARY KEY default uuid_generate_v4(),
  user_id UUID references profiles(id) on delete cascade not null,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  status TEXT, -- trialing | active | past_due | canceled
  plan_tier TEXT default 'starter', -- 'starter' | 'pro'
  trial_ends_at TIMESTAMP with time zone,
  current_period_end TIMESTAMP with time zone,
  created_at TIMESTAMP with time zone default now()
);

-- PRODUCTS (Items being sold - Inferred requirement)
create table products (
  id UUID PRIMARY KEY default uuid_generate_v4(),
  user_id UUID references profiles(id) on delete cascade not null,
  name TEXT not null,
  description TEXT,
  price NUMERIC default 0,
  currency TEXT default 'usd',
  url TEXT, -- The external URL for the product (e.g. Gumroad link)
  created_at TIMESTAMP with time zone default now()
);

-- POSTS (Content)
create table posts (
  id UUID PRIMARY KEY default uuid_generate_v4(),
  user_id UUID references profiles(id) on delete cascade not null,
  content TEXT,
  platform TEXT default 'linkedin',
  status TEXT default 'draft', -- draft | published | scheduled
  product_id UUID references products(id), -- Link post to a specific product
  scheduled_for TIMESTAMP with time zone,
  published_at TIMESTAMP with time zone,
  created_at TIMESTAMP with time zone default now()
);

-- POST ANALYTICS (Aggregated stats)
create table post_analytics (
  post_id UUID PRIMARY KEY references posts(id) on delete cascade,
  views INT default 0,
  clicks INT default 0,
  conversions INT default 0,
  revenue NUMERIC default 0,
  last_updated_at TIMESTAMP with time zone default now()
);

-- PURCHASES (Transactions)
create table purchases (
  id UUID PRIMARY KEY default uuid_generate_v4(),
  user_id UUID references profiles(id) on delete cascade not null, -- The seller (creator)
  product_id UUID references products(id),
  buyer_email TEXT,
  amount NUMERIC not null,
  currency TEXT default 'usd',
  referrer_post_id UUID references posts(id), -- The Magic Link
  stripe_payment_intent_id TEXT,
  created_at TIMESTAMP with time zone default now()
);

-- ROW LEVEL SECURITY (RLS)
alter table profiles enable row level security;
alter table subscriptions enable row level security;
alter table products enable row level security;
alter table posts enable row level security;
alter table post_analytics enable row level security;
alter table purchases enable row level security;

-- Policies
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

create policy "Users can view own subscription" on subscriptions for select using (auth.uid() = user_id);

create policy "Users can CRUD own products" on products for all using (auth.uid() = user_id);
create policy "Users can CRUD own posts" on posts for all using (auth.uid() = user_id);
create policy "Users can view own analytics" on post_analytics for select using ( exists (select 1 from posts where posts.id = post_analytics.post_id and posts.user_id = auth.uid()) );
create policy "Users can view own sales" on purchases for select using (auth.uid() = user_id);

-- Functions & Triggers
-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
