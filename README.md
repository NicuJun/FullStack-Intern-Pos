# Test - Next.js URL Shortener (complete)

## Quick start

1. Copy `.env.example` to `.env.local` and fill values (Supabase project URL, anon key, service role key).
2. Install dependencies: `npm install`
3. Run dev server: `npm run dev`
4. Open http://localhost:3000

## Supabase setup

- Create table using `sql/schema.sql` in Supabase SQL editor.
- Enable RLS and policies as in the SQL file.
- In Supabase Dashboard → Settings → API:
  - Add `http://localhost:3000` to Allowed origins.
  - Copy `anon key` and `service_role key` into `.env.local`.

## Notes
- Do NOT commit `SUPABASE_SERVICE_ROLE_KEY` to public repos.
- If you see deprecation warnings (punycode) you can update dependencies.
