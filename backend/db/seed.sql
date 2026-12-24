-- Invented test data. "npm run db:setup" runs this file after schema.sql.
-- Dates are relative to today, so on any day the dashboard must show:
--   open_jobs 4, overdue_jobs 2, income_this_month 31000

-- This user cannot log in until you set a password with: npm run add-user
INSERT INTO users (name, email, password_hash)
VALUES ('Staff Member', 'staff@example.com', 'not-set')
ON CONFLICT (email) DO NOTHING;

INSERT INTO customers (name, phone, email) VALUES
    ('Test Customer One',   '0600000001', 'one@example.com'),
    ('Test Customer Two',   '0600000002', 'two@example.com'),
    ('Test Customer Three', '0600000003', '');

INSERT INTO cars (customer_id, make, model, year, plate, color) VALUES
    (1, 'Volkswagen', 'Golf',     2015, 'AA000AA', 'black'),
    (1, 'Fiat',       'Panda',    2009, 'AA111AA', 'white'),
    (2, 'Mercedes',   'C 220',    2012, 'AA222AA', 'silver'),
    (3, 'Toyota',     'Yaris',    2019, 'AA333AA', 'red');

INSERT INTO jobs (car_id, problem, status, labor_price, due_date, created_at, collected_at) VALUES
    -- 1: open, not overdue
    (1, 'Front collision',     'in_repair', 5000, CURRENT_DATE + 7,  now() - interval '2 days',  NULL),
    -- 2: overdue
    (2, 'Battery does not charge', 'received', 1000, CURRENT_DATE - 3, now() - interval '6 days', NULL),
    -- 3: overdue
    (3, 'Rear door is stuck',  'in_repair', 3000, CURRENT_DATE - 2,  now() - interval '9 days',  NULL),
    -- 4: open, but ready, so a passed date does not make it overdue
    (4, 'Broken headlights',   'ready',     2000, CURRENT_DATE - 2,  now() - interval '5 days',  NULL),
    -- 5: collected this month: 6000 + 25000 = 31000
    (3, 'Windshield cracked',  'collected', 6000, CURRENT_DATE,      now() - interval '4 days',  now()),
    -- 6: collected in an earlier month, so it is not in this month's income
    (1, 'Worn front tyre',     'collected', 1500, CURRENT_DATE - 40, now() - interval '45 days', now() - interval '40 days');

INSERT INTO job_parts (job_id, part_key, action, status, price, note) VALUES
    (1, 'bumper_front',     'replace', 'needs_work',  15000, 'Cracked on the left side'),
    (1, 'hood',             'repair',  'done',         3000, ''),
    (1, 'headlights',       'replace', 'in_progress',  8000, 'Ordered'),
    (2, 'battery',          'replace', 'needs_work',   9000, ''),
    (3, 'door_rear_left',   'repair',  'in_progress',  4000, ''),
    (4, 'headlights',       'replace', 'done',         7000, ''),
    (5, 'windshield',       'replace', 'done',        25000, ''),
    (6, 'wheel_front_left', 'replace', 'done',         8000, '');

INSERT INTO notes (job_id, user_id, text)
SELECT 1, id, 'Customer called' FROM users WHERE email = 'staff@example.com';
