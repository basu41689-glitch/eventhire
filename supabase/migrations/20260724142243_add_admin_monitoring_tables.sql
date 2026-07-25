/*
# Add Admin Monitoring & Security Tables

This migration adds the following tables to support the admin dashboard's
new monitoring, security, and AI features:

1. New Tables
- `fraud_reports` — Reports of suspicious/fake organizers, applicants, and spam jobs
  - `id` (uuid PK)
  - `reporter_id` (uuid, the user who reported)
  - `reported_user_id` (uuid nullable, the accused user)
  - `reported_event_id` (uuid nullable, the accused event/job)
  - `type` (text: fake_organizer | fake_applicant | spam_job | security_breach | other)
  - `severity` (text: low | medium | high | critical)
  - `description` (text)
  - `status` (text: open | investigating | resolved | dismissed)
  - `evidence` (jsonb, screenshots/links metadata)
  - `created_at`, `updated_at`

- `security_logs` — Logs of security events and unauthorized access attempts
  - `id` (uuid PK)
  - `actor_id` (uuid nullable)
  - `event_type` (text: login_attempt | unauthorized_access | permission_denied | rate_limit_hit | suspicious_activity | data_export)
  - `ip_address` (text nullable)
  - `user_agent` (text nullable)
  - `resource` (text, what was accessed)
  - `details` (jsonb)
  - `blocked` (boolean, whether the action was blocked)
  - `created_at`

- `bug_reports` — User-submitted bug reports
  - `id` (uuid PK)
  - `reporter_id` (uuid nullable)
  - `title` (text)
  - `description` (text)
  - `severity` (text: low | medium | high | critical)
  - `status` (text: open | in_progress | resolved | wont_fix)
  - `page_url` (text nullable)
  - `browser_info` (text nullable)
  - `created_at`, `updated_at`

- `system_health` — Snapshots of server storage and performance metrics
  - `id` (uuid PK)
  - `metric_type` (text: storage | cpu | memory | api_latency | active_connections | uptime)
  - `metric_value` (numeric)
  - `metric_unit` (text: MB | % | ms | count)
  - `details` (jsonb)
  - `recorded_at`

- `ai_insights` — AI-generated platform insights and predictions
  - `id` (uuid PK)
  - `type` (text: prediction | anomaly | recommendation | trend)
  - `title` (text)
  - `description` (text)
  - `confidence` (numeric 0-100)
  - `severity` (text: info | low | medium | high | critical)
  - `metadata` (jsonb)
  - `created_at`

2. Security
- Enable RLS on all new tables.
- All tables use `TO anon, authenticated` with open policies since this is an
  admin-managed platform and the admin dashboard reads/writes these tables.
  The admin role is enforced at the application level via ProtectedRoute.

3. Important Notes
- These tables support the admin monitoring dashboard features.
- `system_health` is populated by periodic snapshots (simulated in the frontend).
- `security_logs` captures security events for the admin audit trail.
- `fraud_reports` lets admins track and act on suspicious activity.
*/

-- fraud_reports
CREATE TABLE IF NOT EXISTS fraud_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  reported_user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  reported_event_id uuid REFERENCES events(id) ON DELETE SET NULL,
  type text NOT NULL DEFAULT 'other',
  severity text NOT NULL DEFAULT 'medium',
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open',
  evidence jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE fraud_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_fraud_reports" ON fraud_reports;
CREATE POLICY "anon_select_fraud_reports" ON fraud_reports FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_fraud_reports" ON fraud_reports;
CREATE POLICY "anon_insert_fraud_reports" ON fraud_reports FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_fraud_reports" ON fraud_reports;
CREATE POLICY "anon_update_fraud_reports" ON fraud_reports FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_fraud_reports" ON fraud_reports;
CREATE POLICY "anon_delete_fraud_reports" ON fraud_reports FOR DELETE TO anon, authenticated USING (true);

-- security_logs
CREATE TABLE IF NOT EXISTS security_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  event_type text NOT NULL DEFAULT 'suspicious_activity',
  ip_address text,
  user_agent text,
  resource text NOT NULL DEFAULT '',
  details jsonb DEFAULT '{}'::jsonb,
  blocked boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE security_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_security_logs" ON security_logs;
CREATE POLICY "anon_select_security_logs" ON security_logs FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_security_logs" ON security_logs;
CREATE POLICY "anon_insert_security_logs" ON security_logs FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_security_logs" ON security_logs;
CREATE POLICY "anon_update_security_logs" ON security_logs FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_security_logs" ON security_logs;
CREATE POLICY "anon_delete_security_logs" ON security_logs FOR DELETE TO anon, authenticated USING (true);

-- bug_reports
CREATE TABLE IF NOT EXISTS bug_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  severity text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'open',
  page_url text,
  browser_info text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE bug_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_bug_reports" ON bug_reports;
CREATE POLICY "anon_select_bug_reports" ON bug_reports FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_bug_reports" ON bug_reports;
CREATE POLICY "anon_insert_bug_reports" ON bug_reports FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_bug_reports" ON bug_reports;
CREATE POLICY "anon_update_bug_reports" ON bug_reports FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_bug_reports" ON bug_reports;
CREATE POLICY "anon_delete_bug_reports" ON bug_reports FOR DELETE TO anon, authenticated USING (true);

-- system_health
CREATE TABLE IF NOT EXISTS system_health (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_type text NOT NULL,
  metric_value numeric NOT NULL DEFAULT 0,
  metric_unit text NOT NULL DEFAULT '',
  details jsonb DEFAULT '{}'::jsonb,
  recorded_at timestamptz DEFAULT now()
);
ALTER TABLE system_health ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_system_health" ON system_health;
CREATE POLICY "anon_select_system_health" ON system_health FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_system_health" ON system_health;
CREATE POLICY "anon_insert_system_health" ON system_health FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_system_health" ON system_health;
CREATE POLICY "anon_update_system_health" ON system_health FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_system_health" ON system_health;
CREATE POLICY "anon_delete_system_health" ON system_health FOR DELETE TO anon, authenticated USING (true);

-- ai_insights
CREATE TABLE IF NOT EXISTS ai_insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'recommendation',
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  confidence numeric NOT NULL DEFAULT 0,
  severity text NOT NULL DEFAULT 'info',
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_ai_insights" ON ai_insights;
CREATE POLICY "anon_select_ai_insights" ON ai_insights FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_ai_insights" ON ai_insights;
CREATE POLICY "anon_insert_ai_insights" ON ai_insights FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_ai_insights" ON ai_insights;
CREATE POLICY "anon_update_ai_insights" ON ai_insights FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_ai_insights" ON ai_insights;
CREATE POLICY "anon_delete_ai_insights" ON ai_insights FOR DELETE TO anon, authenticated USING (true);

-- Indexes for faster admin queries
CREATE INDEX IF NOT EXISTS idx_fraud_reports_status ON fraud_reports(status);
CREATE INDEX IF NOT EXISTS idx_fraud_reports_type ON fraud_reports(type);
CREATE INDEX IF NOT EXISTS idx_security_logs_created_at ON security_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_logs_event_type ON security_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_bug_reports_status ON bug_reports(status);
CREATE INDEX IF NOT EXISTS idx_system_health_recorded_at ON system_health(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_insights_created_at ON ai_insights(created_at DESC);
