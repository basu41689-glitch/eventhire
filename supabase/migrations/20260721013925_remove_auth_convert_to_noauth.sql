/*
# Remove auth dependency — convert to no-auth (anon-accessible) app

## Overview
The app no longer uses Supabase email/password auth. Instead, a "current user" is
selected locally (localStorage) and a profile row is created on first visit. All
data is shared (no server-side ownership isolation) — the UI filters by the
selected profile ID. RLS policies are opened to the anon role so the anon-key
frontend can read/write all tables.

## Changes
1. Column defaults: remove `DEFAULT auth.uid()` from all owner columns.
   - profiles.id → DEFAULT gen_random_uuid()
   - events.organizer_id → no default (client passes explicitly)
   - applications.worker_id → no default
   - ratings.rater_id → no default
   - notifications.user_id → no default
   - analytics_reports.organizer_id → no default
2. RLS policies: drop all existing authenticated-only policies, recreate as
   `TO anon, authenticated` with `USING (true)` / `WITH CHECK (true)` since the
   data is intentionally shared in this no-auth app.
3. No data is lost — only defaults and policies change.

## Important Notes
- This is a no-auth app. All data is visible to anyone with the anon key.
- The frontend tracks the "current user" via a profile ID in localStorage.
- Profile creation happens on first visit (onboarding screen), not via signUp.
*/

-- ===== Change column defaults =====
ALTER TABLE profiles ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE events ALTER COLUMN organizer_id DROP DEFAULT;
ALTER TABLE applications ALTER COLUMN worker_id DROP DEFAULT;
ALTER TABLE ratings ALTER COLUMN rater_id DROP DEFAULT;
ALTER TABLE notifications ALTER COLUMN user_id DROP DEFAULT;
ALTER TABLE analytics_reports ALTER COLUMN organizer_id DROP DEFAULT;

-- ===== PROFILES =====
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

-- ===== EVENTS =====
DROP POLICY IF EXISTS "select_events" ON events;
CREATE POLICY "select_events" ON events FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_events" ON events;
CREATE POLICY "insert_own_events" ON events FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_own_events" ON events;
CREATE POLICY "update_own_events" ON events FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "delete_own_events" ON events;
CREATE POLICY "delete_own_events" ON events FOR DELETE
  TO anon, authenticated USING (true);

-- ===== APPLICATIONS =====
DROP POLICY IF EXISTS "select_applications" ON applications;
CREATE POLICY "select_applications" ON applications FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_applications" ON applications;
CREATE POLICY "insert_own_applications" ON applications FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_applications" ON applications;
CREATE POLICY "update_applications" ON applications FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "delete_own_applications" ON applications;
CREATE POLICY "delete_own_applications" ON applications FOR DELETE
  TO anon, authenticated USING (true);

-- ===== INTERVIEWS =====
DROP POLICY IF EXISTS "select_interviews" ON interviews;
CREATE POLICY "select_interviews" ON interviews FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_interviews" ON interviews;
CREATE POLICY "insert_interviews" ON interviews FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_interviews" ON interviews;
CREATE POLICY "update_interviews" ON interviews FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "delete_interviews" ON interviews;
CREATE POLICY "delete_interviews" ON interviews FOR DELETE
  TO anon, authenticated USING (true);

-- ===== HIRES =====
DROP POLICY IF EXISTS "select_hires" ON hires;
CREATE POLICY "select_hires" ON hires FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_hires" ON hires;
CREATE POLICY "insert_hires" ON hires FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_hires" ON hires;
CREATE POLICY "update_hires" ON hires FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "delete_hires" ON hires;
CREATE POLICY "delete_hires" ON hires FOR DELETE
  TO anon, authenticated USING (true);

-- ===== ATTENDANCE =====
DROP POLICY IF EXISTS "select_attendance" ON attendance;
CREATE POLICY "select_attendance" ON attendance FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_attendance" ON attendance;
CREATE POLICY "insert_attendance" ON attendance FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_attendance" ON attendance;
CREATE POLICY "update_attendance" ON attendance FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "delete_attendance" ON attendance;
CREATE POLICY "delete_attendance" ON attendance FOR DELETE
  TO anon, authenticated USING (true);

-- ===== PAYMENTS =====
DROP POLICY IF EXISTS "select_payments" ON payments;
CREATE POLICY "select_payments" ON payments FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_payments" ON payments;
CREATE POLICY "insert_payments" ON payments FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_payments" ON payments;
CREATE POLICY "update_payments" ON payments FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "delete_payments" ON payments;
CREATE POLICY "delete_payments" ON payments FOR DELETE
  TO anon, authenticated USING (true);

-- ===== RATINGS =====
DROP POLICY IF EXISTS "select_ratings" ON ratings;
CREATE POLICY "select_ratings" ON ratings FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_ratings" ON ratings;
CREATE POLICY "insert_own_ratings" ON ratings FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_own_ratings" ON ratings;
CREATE POLICY "update_own_ratings" ON ratings FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "delete_own_ratings" ON ratings;
CREATE POLICY "delete_own_ratings" ON ratings FOR DELETE
  TO anon, authenticated USING (true);

-- ===== NOTIFICATIONS =====
DROP POLICY IF EXISTS "select_own_notifications" ON notifications;
CREATE POLICY "select_own_notifications" ON notifications FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_notifications" ON notifications;
CREATE POLICY "insert_own_notifications" ON notifications FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_own_notifications" ON notifications;
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "delete_own_notifications" ON notifications;
CREATE POLICY "delete_own_notifications" ON notifications FOR DELETE
  TO anon, authenticated USING (true);

-- ===== ANALYTICS REPORTS =====
DROP POLICY IF EXISTS "select_analytics" ON analytics_reports;
CREATE POLICY "select_analytics" ON analytics_reports FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_analytics" ON analytics_reports;
CREATE POLICY "insert_own_analytics" ON analytics_reports FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_own_analytics" ON analytics_reports;
CREATE POLICY "update_own_analytics" ON analytics_reports FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "delete_own_analytics" ON analytics_reports;
CREATE POLICY "delete_own_analytics" ON analytics_reports FOR DELETE
  TO anon, authenticated USING (true);
