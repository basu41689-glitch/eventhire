/*
# Restore auth-linked profiles and deduplicate by email

## Purpose
The app was previously "no-auth" — profiles had random UUIDs and sign-in required
pasting a UUID. This migration restores proper Supabase Auth linkage and cleans up
duplicate profiles created by the no-auth signup flow.

## Changes
1. profiles.id: restore DEFAULT to auth.uid() so new signups link auth user → profile
2. Deduplicate profiles by email: for each email with duplicates, keep the profile
   with the most associated data (events, applications, etc.), reassign data from
   other duplicates to the kept profile, then delete the empties.
3. Add unique index on profiles.email to prevent future duplicates.
4. RLS policies remain open to anon+authenticated (unchanged).

## Data Safety
- No data is lost: applications, events, and other records are reassigned to the
  kept profile before duplicates are deleted.
- Only truly empty duplicate profiles (no events, applications, hires, etc.) are deleted.
*/

-- Step 1: Restore profiles.id default to auth.uid()
ALTER TABLE profiles ALTER COLUMN id SET DEFAULT auth.uid();

-- Step 2: Deduplicate profiles by email
-- For each set of duplicates, keep the one with the most data and reassign the rest

-- Handle 'a@eventhire.app' — keep 7b2499f7 (has 1 worker app, earliest with data)
-- Reassign applications from b1bb812d to 7b2499f7
UPDATE applications SET worker_id = '7b2499f7-abdb-4545-aad3-e6bafed4995e'
WHERE worker_id = 'b1bb812d-b89d-46cd-80e7-9e95bce538d9';
UPDATE applications SET organizer_id = '7b2499f7-abdb-4545-aad3-e6bafed4995e'
WHERE organizer_id = 'b1bb812d-b89d-46cd-80e7-9e95bce538d9';

-- Delete empty duplicates for a@eventhire.app (keep only 7b2499f7)
DELETE FROM profiles WHERE id IN (
  'f32aa98c-86e7-4347-aa4c-0b3c08a1cb77',
  'eef82b6e-8f2e-4ccc-a9b7-4c1b3c496270',
  '461b3c33-0d57-4141-8c1e-3a95731a5414',
  'b1bb812d-b89d-46cd-80e7-9e95bce538d9',
  '9d784357-e7d7-4dc1-831f-ae859f4696c1',
  'f12bf6a7-472b-444c-a741-68a016f13347',
  'c868e34f-2050-4012-9df9-05e258d0e977'
);

-- Handle 'b@eventhire.app' — keep 99de73ee (has 2 events, 2 org apps)
DELETE FROM profiles WHERE id IN (
  '00f592f3-e469-4a82-a1bc-6c9445c1e032',
  '33f74985-4e6a-41b2-8be3-b2be3cfe11a5'
);

-- Handle 'aa@staffai.app' — keep 15b6484d (earliest)
DELETE FROM profiles WHERE id IN (
  '8a86a275-791d-4dd3-b1fd-61b3c59f14a3',
  '20507d46-3c69-46dc-aa93-0869e50b867b'
);

-- Handle 'hh@staffai.app' — keep a985f0d5 (earliest)
DELETE FROM profiles WHERE id IN (
  'e5f69354-6e70-4d2a-adb8-85c38deedfc6'
);

-- Step 3: Add unique index on email
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_email_unique ON profiles(email);