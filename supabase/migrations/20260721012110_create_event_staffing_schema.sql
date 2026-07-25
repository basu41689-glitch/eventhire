/*
# Event Staffing Platform Schema (retry of create_event_staffing_schema)

Fix: remove invalid IF EXISTS from CREATE POLICY statements.
Idempotent: tables use IF NOT EXISTS, policies use DROP POLICY IF EXISTS first.
*/

-- ===== PROFILES =====
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid(),
  email text NOT NULL,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'worker' CHECK (role IN ('organizer','worker','admin')),
  phone text DEFAULT '',
  avatar_url text DEFAULT '',
  location text DEFAULT '',
  bio text DEFAULT '',
  skills text[] DEFAULT '{}',
  experience_years int DEFAULT 0,
  resume_url text DEFAULT '',
  otp_code text DEFAULT '',
  otp_verified boolean NOT NULL DEFAULT false,
  otp_verified_at timestamptz,
  ai_score int DEFAULT 0,
  ai_summary text DEFAULT '',
  ai_tags text[] DEFAULT '{}',
  ai_analyzed_at timestamptz,
  avg_rating numeric(3,2) DEFAULT 0,
  events_completed int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ===== EVENTS =====
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  category text DEFAULT '',
  venue text DEFAULT '',
  address text DEFAULT '',
  city text DEFAULT '',
  start_time timestamptz,
  end_time timestamptz,
  pay_rate numeric(10,2) DEFAULT 0,
  currency text DEFAULT 'USD',
  headcount int DEFAULT 1,
  filled_count int DEFAULT 0,
  required_skills text[] DEFAULT '{}',
  required_experience int DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','open','matching','closed','completed','cancelled')),
  ai_matching_run boolean DEFAULT false,
  image_url text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_events" ON events;
CREATE POLICY "select_events" ON events FOR SELECT
  TO authenticated USING (
    organizer_id = auth.uid()
    OR status IN ('open','matching','closed','completed')
  );

DROP POLICY IF EXISTS "insert_own_events" ON events;
CREATE POLICY "insert_own_events" ON events FOR INSERT
  TO authenticated WITH CHECK (organizer_id = auth.uid());

DROP POLICY IF EXISTS "update_own_events" ON events;
CREATE POLICY "update_own_events" ON events FOR UPDATE
  TO authenticated USING (organizer_id = auth.uid()) WITH CHECK (organizer_id = auth.uid());

DROP POLICY IF EXISTS "delete_own_events" ON events;
CREATE POLICY "delete_own_events" ON events FOR DELETE
  TO authenticated USING (organizer_id = auth.uid());

-- ===== APPLICATIONS =====
CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  worker_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'applied' CHECK (status IN ('applied','matched','shortlisted','interview_scheduled','hired','rejected','withdrawn')),
  ai_match_score int DEFAULT 0,
  ai_match_reason text DEFAULT '',
  ai_resume_verified boolean DEFAULT false,
  ai_resume_notes text DEFAULT '',
  cover_note text DEFAULT '',
  applied_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_applications" ON applications;
CREATE POLICY "select_applications" ON applications FOR SELECT
  TO authenticated USING (
    worker_id = auth.uid()
    OR EXISTS (SELECT 1 FROM events e WHERE e.id = applications.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_applications" ON applications;
CREATE POLICY "insert_own_applications" ON applications FOR INSERT
  TO authenticated WITH CHECK (worker_id = auth.uid());

DROP POLICY IF EXISTS "update_applications" ON applications;
CREATE POLICY "update_applications" ON applications FOR UPDATE
  TO authenticated USING (
    worker_id = auth.uid()
    OR EXISTS (SELECT 1 FROM events e WHERE e.id = applications.event_id AND e.organizer_id = auth.uid())
  ) WITH CHECK (
    worker_id = auth.uid()
    OR EXISTS (SELECT 1 FROM events e WHERE e.id = applications.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_applications" ON applications;
CREATE POLICY "delete_own_applications" ON applications FOR DELETE
  TO authenticated USING (worker_id = auth.uid());

-- ===== INTERVIEWS =====
CREATE TABLE IF NOT EXISTS interviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  worker_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  scheduled_at timestamptz,
  location text DEFAULT '',
  notes text DEFAULT '',
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','completed','cancelled')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE interviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_interviews" ON interviews;
CREATE POLICY "select_interviews" ON interviews FOR SELECT
  TO authenticated USING (
    worker_id = auth.uid()
    OR EXISTS (SELECT 1 FROM events e WHERE e.id = interviews.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_interviews" ON interviews;
CREATE POLICY "insert_interviews" ON interviews FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM events e WHERE e.id = interviews.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_interviews" ON interviews;
CREATE POLICY "update_interviews" ON interviews FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM events e WHERE e.id = interviews.event_id AND e.organizer_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM events e WHERE e.id = interviews.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_interviews" ON interviews;
CREATE POLICY "delete_interviews" ON interviews FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM events e WHERE e.id = interviews.event_id AND e.organizer_id = auth.uid())
  );

-- ===== HIRES =====
CREATE TABLE IF NOT EXISTS hires (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  worker_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  application_id uuid NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  joining_instructions_sent boolean DEFAULT false,
  joined_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE hires ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_hires" ON hires;
CREATE POLICY "select_hires" ON hires FOR SELECT
  TO authenticated USING (
    worker_id = auth.uid()
    OR EXISTS (SELECT 1 FROM events e WHERE e.id = hires.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_hires" ON hires;
CREATE POLICY "insert_hires" ON hires FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM events e WHERE e.id = hires.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_hires" ON hires;
CREATE POLICY "update_hires" ON hires FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM events e WHERE e.id = hires.event_id AND e.organizer_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM events e WHERE e.id = hires.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_hires" ON hires;
CREATE POLICY "delete_hires" ON hires FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM events e WHERE e.id = hires.event_id AND e.organizer_id = auth.uid())
  );

-- ===== ATTENDANCE =====
CREATE TABLE IF NOT EXISTS attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  worker_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  hire_id uuid NOT NULL REFERENCES hires(id) ON DELETE CASCADE,
  shift_date date NOT NULL,
  check_in timestamptz,
  check_out timestamptz,
  status text NOT NULL DEFAULT 'absent' CHECK (status IN ('present','absent','late','excused')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_attendance" ON attendance;
CREATE POLICY "select_attendance" ON attendance FOR SELECT
  TO authenticated USING (
    worker_id = auth.uid()
    OR EXISTS (SELECT 1 FROM events e WHERE e.id = attendance.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_attendance" ON attendance;
CREATE POLICY "insert_attendance" ON attendance FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM events e WHERE e.id = attendance.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_attendance" ON attendance;
CREATE POLICY "update_attendance" ON attendance FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM events e WHERE e.id = attendance.event_id AND e.organizer_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM events e WHERE e.id = attendance.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_attendance" ON attendance;
CREATE POLICY "delete_attendance" ON attendance FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM events e WHERE e.id = attendance.event_id AND e.organizer_id = auth.uid())
  );

-- ===== PAYMENTS =====
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  worker_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  hire_id uuid NOT NULL REFERENCES hires(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL DEFAULT 0,
  currency text DEFAULT 'USD',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','paid','failed','refunded')),
  method text DEFAULT 'bank_transfer',
  reference text DEFAULT '',
  paid_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_payments" ON payments;
CREATE POLICY "select_payments" ON payments FOR SELECT
  TO authenticated USING (
    worker_id = auth.uid()
    OR EXISTS (SELECT 1 FROM events e WHERE e.id = payments.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_payments" ON payments;
CREATE POLICY "insert_payments" ON payments FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM events e WHERE e.id = payments.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_payments" ON payments;
CREATE POLICY "update_payments" ON payments FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM events e WHERE e.id = payments.event_id AND e.organizer_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM events e WHERE e.id = payments.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_payments" ON payments;
CREATE POLICY "delete_payments" ON payments FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM events e WHERE e.id = payments.event_id AND e.organizer_id = auth.uid())
  );

-- ===== RATINGS =====
CREATE TABLE IF NOT EXISTS ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  rater_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  ratee_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  score int NOT NULL DEFAULT 5 CHECK (score >= 1 AND score <= 5),
  review text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_ratings" ON ratings;
CREATE POLICY "select_ratings" ON ratings FOR SELECT
  TO authenticated USING (
    rater_id = auth.uid() OR ratee_id = auth.uid()
    OR EXISTS (SELECT 1 FROM events e WHERE e.id = ratings.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_ratings" ON ratings;
CREATE POLICY "insert_own_ratings" ON ratings FOR INSERT
  TO authenticated WITH CHECK (rater_id = auth.uid());

DROP POLICY IF EXISTS "update_own_ratings" ON ratings;
CREATE POLICY "update_own_ratings" ON ratings FOR UPDATE
  TO authenticated USING (rater_id = auth.uid()) WITH CHECK (rater_id = auth.uid());

DROP POLICY IF EXISTS "delete_own_ratings" ON ratings;
CREATE POLICY "delete_own_ratings" ON ratings FOR DELETE
  TO authenticated USING (rater_id = auth.uid());

-- ===== NOTIFICATIONS =====
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'info',
  title text NOT NULL DEFAULT '',
  body text DEFAULT '',
  link text DEFAULT '',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_notifications" ON notifications;
CREATE POLICY "select_own_notifications" ON notifications FOR SELECT
  TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "insert_own_notifications" ON notifications;
CREATE POLICY "insert_own_notifications" ON notifications FOR INSERT
  TO authenticated WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "update_own_notifications" ON notifications;
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE
  TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "delete_own_notifications" ON notifications;
CREATE POLICY "delete_own_notifications" ON notifications FOR DELETE
  TO authenticated USING (user_id = auth.uid());

-- ===== ANALYTICS REPORTS =====
CREATE TABLE IF NOT EXISTS analytics_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  organizer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  summary text DEFAULT '',
  metrics jsonb DEFAULT '{}'::jsonb,
  generated_at timestamptz DEFAULT now()
);

ALTER TABLE analytics_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_analytics" ON analytics_reports;
CREATE POLICY "select_analytics" ON analytics_reports FOR SELECT
  TO authenticated USING (
    organizer_id = auth.uid()
    OR EXISTS (SELECT 1 FROM events e WHERE e.id = analytics_reports.event_id AND e.organizer_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_analytics" ON analytics_reports;
CREATE POLICY "insert_own_analytics" ON analytics_reports FOR INSERT
  TO authenticated WITH CHECK (organizer_id = auth.uid());

DROP POLICY IF EXISTS "update_own_analytics" ON analytics_reports;
CREATE POLICY "update_own_analytics" ON analytics_reports FOR UPDATE
  TO authenticated USING (organizer_id = auth.uid()) WITH CHECK (organizer_id = auth.uid());

DROP POLICY IF EXISTS "delete_own_analytics" ON analytics_reports;
CREATE POLICY "delete_own_analytics" ON analytics_reports FOR DELETE
  TO authenticated USING (organizer_id = auth.uid());

-- ===== INDEXES =====
CREATE INDEX IF NOT EXISTS idx_events_organizer ON events(organizer_id);
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_applications_event ON applications(event_id);
CREATE INDEX IF NOT EXISTS idx_applications_worker ON applications(worker_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_interviews_event ON interviews(event_id);
CREATE INDEX IF NOT EXISTS idx_interviews_worker ON interviews(worker_id);
CREATE INDEX IF NOT EXISTS idx_hires_event ON hires(event_id);
CREATE INDEX IF NOT EXISTS idx_hires_worker ON hires(worker_id);
CREATE INDEX IF NOT EXISTS idx_attendance_event ON attendance(event_id);
CREATE INDEX IF NOT EXISTS idx_attendance_worker ON attendance(worker_id);
CREATE INDEX IF NOT EXISTS idx_payments_event ON payments(event_id);
CREATE INDEX IF NOT EXISTS idx_payments_worker ON payments(worker_id);
CREATE INDEX IF NOT EXISTS idx_ratings_event ON ratings(event_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_event ON analytics_reports(event_id);

-- ===== UPDATED_AT TRIGGER =====
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated ON profiles;
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_events_updated ON events;
CREATE TRIGGER trg_events_updated BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_applications_updated ON applications;
CREATE TRIGGER trg_applications_updated BEFORE UPDATE ON applications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
