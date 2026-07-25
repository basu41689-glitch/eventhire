/*
# Add increment_application_count RPC function

Atomically increments the application_count column on the events table.
Called when a worker submits a new application.
*/

CREATE OR REPLACE FUNCTION increment_application_count(event_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE events
  SET application_count = COALESCE(application_count, 0) + 1
  WHERE id = event_id;
END;
$$ LANGUAGE plpgsql;