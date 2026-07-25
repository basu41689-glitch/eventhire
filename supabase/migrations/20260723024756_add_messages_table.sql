/*
# Add Messages Table for Worker-Organizer Chat

1. New Tables
- `messages` — Stores chat messages between workers and organizers
  - id (uuid, PK)
  - conversation_id (text, unique conversation identifier: sorted pair of user IDs + event_id)
  - event_id (uuid, FK to events)
  - sender_id (uuid, FK to profiles)
  - recipient_id (uuid, FK to profiles)
  - body (text, message content)
  - read (boolean, whether recipient has read it)
  - created_at (timestamptz)

2. Security
- Enable RLS on messages.
- No-auth app: allow anon + authenticated full CRUD.
*/

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id text NOT NULL,
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL,
  recipient_id uuid NOT NULL,
  body text NOT NULL DEFAULT '',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read, insert, update, delete messages (no-auth app model)
DROP POLICY IF EXISTS "anon_select_messages" ON messages;
CREATE POLICY "anon_select_messages" ON messages FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_messages" ON messages;
CREATE POLICY "anon_insert_messages" ON messages FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_messages" ON messages;
CREATE POLICY "anon_update_messages" ON messages FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_messages" ON messages;
CREATE POLICY "anon_delete_messages" ON messages FOR DELETE
  TO anon, authenticated USING (true);

-- Enable realtime for messages and applications tables
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE applications;