// Where the game's accounts, access codes and team board live (a Supabase project).
// The key below is Supabase's "publishable" key: it is meant to be public. What each
// player may do is decided by the database rules in supabase/accounts.sql.
export const BOARD = { url: 'https://kjwsvoluhedrjvikljrz.supabase.co', key: 'sb_publishable_UseAla90Ue-FbMgePsJTgA_82YdIVXx' };

// Players must register with an access code and sign in.
// Usernames are turned into sign-in addresses at this domain; no email is ever sent.
export const ACCOUNTS = { required: true, domain: 'players.example.com' };
