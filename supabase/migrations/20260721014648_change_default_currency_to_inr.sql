/*
# Change default currency to INR

1. Modified Tables
- `events.currency` default changed from 'USD' to 'INR'
- `payments.currency` default changed from 'USD' to 'INR'
2. Notes
- Existing rows are not affected; only new inserts default to INR.
*/

ALTER TABLE events ALTER COLUMN currency SET DEFAULT 'INR';
ALTER TABLE payments ALTER COLUMN currency SET DEFAULT 'INR';
