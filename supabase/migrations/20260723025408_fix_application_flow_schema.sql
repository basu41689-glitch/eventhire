/*
# Fix Job Application Flow

1. Add organizer_id to applications table for direct organizer linking
2. Add application_count to events table
3. Add activity_logs table for audit trail
4. Enable realtime on notifications table
5. Add unique constraint on (worker_id, event_id) to prevent duplicate applications
*/

-- Add organizer_id to applications
ALTER TABLE applications ADD COLUMN IF NOT EXISTS organizer_id uuid REFERENCES profiles(id) ON DELETE CASCADE;

-- Add application_count to events
ALTER TABLE events ADD COLUMN IF NOT EXISTS application_count int DEFAULT 0;

-- Add unique constraint to prevent duplicate applications
DROP INDEX IF EXISTS idx_applications_unique_worker_event;
CREATE UNIQUE INDEX IF NOT EXISTS idx_applications_unique_worker_event ON applications(worker_id, event_id) WHERE status NOT IN ('withdrawn', 'rejected');

-- Add index for organizer_id on applications
CREATE INDEX IF NOT EXISTS idx_applications_organizer ON applications(organizer_id);

-- ===== ACTIVITY LOGS =====
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text DEFAULT '',
  entity_id text DEFAULT '',
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_logs" ON activity_logs;
CREATE POLICY "anon_select_logs" ON activity_logs FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_logs" ON activity_logs;
CREATE POLICY "anon_insert_logs" ON activity_logs FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- Enable realtime on notifications
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE events;
ALTER PUBLICATION supabase_realtime ADD TABLE activity_logs;

-- Backfill organizer_id for existing applications
UPDATE applications a
SET organizer_id = e.organizer_id
FROM events e
WHERE a.event_id = e.id AND a.organizer_id IS NULL;