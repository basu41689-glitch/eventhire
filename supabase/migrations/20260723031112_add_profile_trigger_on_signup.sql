/*
# Auto-create profile on auth signup via trigger

## Purpose
Fixes the root cause of "Profile not found" after signup. A Postgres trigger on
auth.users automatically inserts a matching row into profiles whenever a new auth
user is created. This guarantees the profile exists BEFORE the frontend receives
the SIGNED_IN session event, eliminating the race condition where the profile
query runs before the profile row is committed.

## Changes
1. Create or replace function `handle_new_user()` that inserts a profile row with
   id = NEW.id (the auth user's UUID), email = NEW.email, full_name and role from
   the user's metadata.
2. Create a trigger `on_auth_user_created` AFTER INSERT on auth.users that calls
   this function. Drop first for idempotency.
3. No data loss — only affects new signups.

## Important Notes
- The trigger runs server-side with elevated privileges, so it works regardless
  of RLS policies or the client's role (anon/authenticated).
- Existing auth users without profiles are unaffected; the signIn flow still
  has a graceful recovery path.
*/

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, otp_verified)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'worker'),
    false
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();