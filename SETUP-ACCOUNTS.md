# Setting up accounts and access codes

Four steps in your Supabase project (https://supabase.com/dashboard, then your TRI project). About 10 minutes.
Do them in this order.

## 1. Sign-in settings

**Authentication → Sign In / Providers**

- Under **User Signups**: keep **Allow new users to sign up** on.
- Turn **Allow anonymous sign-ins** off. The old public board used these; the new game doesn't.
- Open **Email** and turn **Confirm email** off, then save. Players sign in with a username, not an email, so there's nothing to confirm. While this is on, nobody can register.
- While you're there, set **Minimum password length** to 8, if it's offered.

**Authentication → Rate Limits**

- Raise **Rate limit for sign ups and sign ins** to **150** (per 5 minutes). A class of 40 registering at once from one office network would otherwise be blocked for a few minutes.

## 2. Create the tables and rules

**SQL Editor → New query**: paste everything in `supabase/accounts.sql`, then press **Run**.
It should finish with "Success. No rows returned". It's safe to run again later.

This also clears the old public team board, which is replaced by a board for each class.

## 3. Make your admin account

Still in the SQL Editor, in a new query, run this with **your own email**:

```sql
insert into public.admin_invites values ('your-email@example.com');
```

Then **Authentication → Users → Add user → Create new user**:
- the same email, and a strong password you don't use anywhere else
- tick **Auto Confirm User**

Only emails you invite this way can become admins. Each invite is used once.

## 4. Sign in to the admin dashboard

Open `admin.html` on the game's website (for example https://loyloyyy.github.io/Tri-game/admin.html once it's live) and sign in with that email and password.

## Before you sell

- **Upgrade Supabase to the Pro plan** (about US$25 a month). Free projects pause after a week without visits, and that would stop a paid course on the day.
- Keep your Supabase password, the **secret** key and the **service_role** key private. The game only uses the publishable key, which is meant to be public.
