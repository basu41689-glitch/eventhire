/*
  Strengthen the application flow with direct organizer linkage,
  duplicate prevention, and backend-friendly indexes.
*/

ALTER TABLE applications
  ALTER COLUMN organizer_id SET NOT NULL;

ALTER TABLE applications
  ALTER COLUMN status SET DEFAULT 'applied';

CREATE UNIQUE INDEX IF NOT EXISTS idx_applications_worker_event_unique
  ON applications(worker_id, event_id)
  WHERE status NOT IN ('withdrawn', 'rejected');

CREATE INDEX IF NOT EXISTS idx_applications_event_created
  ON applications(event_id, applied_at DESC);

CREATE INDEX IF NOT EXISTS idx_applications_worker_created
  ON applications(worker_id, applied_at DESC);

CREATE INDEX IF NOT EXISTS idx_applications_organizer_status
  ON applications(organizer_id, status, applied_at DESC);

ALTER TABLE events
  ALTER COLUMN application_count SET DEFAULT 0;

ALTER TABLE notifications
  ALTER COLUMN read SET DEFAULT false;
