# Setting up the public team board (Supabase)

The website (GitHub Pages) and the Android app show a team board of everyone who plays.
Scores are stored in a free Supabase database. This takes about five minutes.

## 1. Create a project

1. Go to https://supabase.com and sign up (the free plan is enough).
2. Click **New project**. Pick a name such as `tri-board`, set a database password (keep it to yourself), and choose the **Singapore** region.
3. Wait for the project to finish setting up.

## 2. Turn on anonymous sign-ins

Players never make an account. The game signs each player in anonymously in the background.

1. Go to **Authentication** -> **Sign In / Providers** (on some dashboards: **Authentication** -> **Providers**).
2. Turn on **Allow anonymous sign-ins** and save.

## 3. Create the board table

Open **SQL Editor**, paste everything below, and click **Run**.

```sql
create table if not exists public.board (
  user_id   uuid primary key default auth.uid() references auth.users on delete cascade,
  name      text not null check (char_length(name) between 1 and 24),
  look      jsonb not null default '{}'::jsonb,
  type      text,
  scenarios int  not null default 0 check (scenarios between 0 and 100),
  pct       int  not null default 0 check (pct between 0 and 100),
  stars     int  not null default 0 check (stars between 0 and 12),
  notes     int  not null default 0 check (notes between 0 and 100),
  chapters  int  not null default 0 check (chapters between 0 and 4),
  updated   timestamptz not null default now()
);

alter table public.board enable row level security;

-- Anyone can see the board.
create policy "anyone can read the board" on public.board
  for select using (true);

-- Each player can add, change and remove only their own row.
create policy "players add their own row" on public.board
  for insert to authenticated with check (user_id = auth.uid());
create policy "players update their own row" on public.board
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "players remove their own row" on public.board
  for delete to authenticated using (user_id = auth.uid());

-- Let the game use the table (newer Supabase projects need this).
grant select on public.board to anon, authenticated;
grant insert, update, delete on public.board to authenticated;
```

## 4. Send the two public values

Go to **Project Settings** -> **API** (or **Data API**) and copy:

- **Project URL**, which looks like `https://abcdefgh.supabase.co`
- the **anon public** key (a long string starting with `eyJ`), or the **publishable** key (starting with `sb_publishable_`)

These two are meant to be public: they go into the game's code, and the rules above decide what they can do.
**Do not share the `service_role` or secret key**, or your database password.

## Looking after the board

- To remove someone (for example an inappropriate name), open **Table Editor** -> **board**, select the row and delete it.
- Players can remove themselves at any time on the game's Team page.
- The free plan pauses a project after a week with no visits; open the Supabase dashboard to wake it up.
