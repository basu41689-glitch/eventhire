/*
# Add Event Ticketing and Registration

1. New Tables
- `event_tickets` — Ticket tiers for events (e.g. VIP, General, Early Bird)
  - id (uuid, PK)
  - event_id (uuid, FK -> events)
  - name (text, ticket tier name)
  - price (numeric, price per ticket)
  - currency (text, default 'INR')
  - quantity_total (int, total available)
  - quantity_sold (int, default 0)
  - description (text)
  - sale_start (timestamptz, when sales begin)
  - sale_end (timestamptz, when sales end)
  - created_at (timestamptz)

- `event_registrations` — Attendee registrations / ticket purchases
  - id (uuid, PK)
  - event_id (uuid, FK -> events)
  - ticket_id (uuid, FK -> event_tickets, nullable for free events)
  - registrant_name (text)
  - registrant_email (text)
  - registrant_phone (text)
  - quantity (int, default 1)
  - total_amount (numeric, default 0)
  - currency (text, default 'INR')
  - status (text: 'pending' / 'confirmed' / 'cancelled' / 'refunded')
  - payment_method (text)
  - payment_reference (text)
  - checked_in (boolean, default false)
  - checked_in_at (timestamptz)
  - created_at (timestamptz)

2. Security
- Enable RLS on both tables.
- This is a no-auth app: allow anon + authenticated CRUD on both tables.
*/

CREATE TABLE IF NOT EXISTS event_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'General',
  price numeric(10,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'INR',
  quantity_total integer NOT NULL DEFAULT 100,
  quantity_sold integer NOT NULL DEFAULT 0,
  description text DEFAULT '',
  sale_start timestamptz,
  sale_end timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE event_tickets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_tickets" ON event_tickets;
CREATE POLICY "anon_select_tickets" ON event_tickets FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_tickets" ON event_tickets;
CREATE POLICY "anon_insert_tickets" ON event_tickets FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_tickets" ON event_tickets;
CREATE POLICY "anon_update_tickets" ON event_tickets FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_tickets" ON event_tickets;
CREATE POLICY "anon_delete_tickets" ON event_tickets FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS event_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  ticket_id uuid REFERENCES event_tickets(id) ON DELETE SET NULL,
  registrant_name text NOT NULL,
  registrant_email text NOT NULL,
  registrant_phone text DEFAULT '',
  quantity integer NOT NULL DEFAULT 1,
  total_amount numeric(10,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'INR',
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'refunded')),
  payment_method text DEFAULT '',
  payment_reference text DEFAULT '',
  checked_in boolean NOT NULL DEFAULT false,
  checked_in_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE event_registrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_registrations" ON event_registrations;
CREATE POLICY "anon_select_registrations" ON event_registrations FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_registrations" ON event_registrations;
CREATE POLICY "anon_insert_registrations" ON event_registrations FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_registrations" ON event_registrations;
CREATE POLICY "anon_update_registrations" ON event_registrations FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_registrations" ON event_registrations;
CREATE POLICY "anon_delete_registrations" ON event_registrations FOR DELETE
  TO anon, authenticated USING (true);
