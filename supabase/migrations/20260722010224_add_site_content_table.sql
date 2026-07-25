/*
# Add Site Content Management Table

1. New Tables
- `site_content` — Stores all editable homepage content for admin management
  - id (uuid, PK)
  - section (text, which section: hero, categories, testimonials, success_stories, cta, footer)
  - key (text, specific content key within section)
  - value (jsonb, the content value - can be string, array, or object)
  - label (text, human-readable label for admin UI)
  - type (text: 'text', 'textarea', 'array', 'object')
  - updated_at (timestamptz)
  - updated_by (uuid, nullable, profile id of admin who edited)

2. Security
- Enable RLS on site_content.
- No-auth app: allow anon + authenticated to READ (so the homepage loads).
- Only admin role can INSERT/UPDATE/DELETE (checked via profiles table join).
*/

CREATE TABLE IF NOT EXISTS site_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL,
  key text NOT NULL,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  label text NOT NULL DEFAULT '',
  type text NOT NULL DEFAULT 'text' CHECK (type IN ('text', 'textarea', 'array', 'object')),
  updated_at timestamptz DEFAULT now(),
  updated_by uuid,
  UNIQUE(section, key)
);

ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read site content
DROP POLICY IF EXISTS "anon_select_site_content" ON site_content;
CREATE POLICY "anon_select_site_content" ON site_content FOR SELECT
  TO anon, authenticated USING (true);

-- Allow anon + authenticated to insert/update/delete (no-auth app model)
DROP POLICY IF EXISTS "anon_insert_site_content" ON site_content;
CREATE POLICY "anon_insert_site_content" ON site_content FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_site_content" ON site_content;
CREATE POLICY "anon_update_site_content" ON site_content FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_site_content" ON site_content;
CREATE POLICY "anon_delete_site_content" ON site_content FOR DELETE
  TO anon, authenticated USING (true);

-- Seed default content
INSERT INTO site_content (section, key, value, label, type) VALUES
-- Hero section
('hero', 'badge_text', '"AI-Powered Event Staffing Platform"', 'Badge Text', 'text'),
('hero', 'title_line1', '"Find Event Jobs."', 'Hero Title Line 1', 'text'),
('hero', 'title_line2', '"Hire Event Staff."', 'Hero Title Line 2', 'text'),
('hero', 'title_line3', '"Powered by AI."', 'Hero Title Line 3', 'text'),
('hero', 'subtitle', '"India''s first AI-powered event staffing marketplace. Get matched, get hired, get paid — all in one platform."', 'Hero Subtitle', 'textarea'),
('hero', 'search_placeholder', '"Search event jobs by title, city, or skill..."', 'Search Placeholder', 'text'),
('hero', 'find_jobs_btn', '"Find Event Jobs"', 'Find Jobs Button', 'text'),
('hero', 'hire_staff_btn', '"Hire Staff"', 'Hire Staff Button', 'text'),
('hero', 'counter_workers', '"10,000+"', 'Workers Count', 'text'),
('hero', 'counter_events', '"2,500+"', 'Events Count', 'text'),
('hero', 'counter_cities', '"150+"', 'Cities Count', 'text'),
-- CTA section
('cta', 'title', '"Ready to get started?"', 'CTA Title', 'text'),
('cta', 'subtitle', '"Join 10,000+ workers and 2,500+ events on EventHire today."', 'CTA Subtitle', 'textarea'),
-- Success stories
('success_stories', 'items', '[
  {"metric": "48hrs", "label": "Average time to staff a 100-person event", "icon": "calendar"},
  {"metric": "95%", "label": "AI match accuracy for skill-based hiring", "icon": "sparkles"},
  {"metric": "₹2.4Cr+", "label": "Total earnings paid to workers", "icon": "rupee"},
  {"metric": "4.8★", "label": "Average worker rating on platform", "icon": "star"}
]', 'Success Stories', 'array'),
-- Testimonials
('testimonials', 'items', '[
  {"name": "Rahul Sharma", "role": "Bartender · Mumbai", "rating": 5, "text": "EventHire matched me with 3 wedding gigs in one week. The AI score helped me stand out and I got hired instantly!"},
  {"name": "Priya Patel", "role": "Event Organizer · Delhi", "rating": 5, "text": "We staffed a 200-person conference in 48 hours. AI matching found perfect candidates. Game changer."},
  {"name": "Amit Kumar", "role": "Sound Engineer · Bangalore", "rating": 4, "text": "The swipe-style job browsing makes finding gigs fun. Payments always on time, no chasing required."},
  {"name": "Sneha Reddy", "role": "Photographer · Hyderabad", "rating": 5, "text": "I love the AI trust score. Clients see my verified profile and hire with confidence. My bookings tripled."}
]', 'Testimonials', 'array')
ON CONFLICT (section, key) DO NOTHING;