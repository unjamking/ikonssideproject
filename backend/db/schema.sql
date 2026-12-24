-- Tables for Garage CRM. "npm run db:setup" runs this file.

CREATE TABLE users (
    id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,      -- always saved in lower case
    password_hash TEXT NOT NULL              -- never the real password
);

CREATE TABLE customers (
    id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name       TEXT NOT NULL,
    phone      TEXT NOT NULL,
    email      TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cars (
    id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers (id),
    make        TEXT NOT NULL,
    model       TEXT NOT NULL,
    year        INTEGER,
    plate       TEXT NOT NULL,
    color       TEXT NOT NULL DEFAULT ''
);

CREATE TABLE jobs (
    id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    car_id       INTEGER NOT NULL REFERENCES cars (id),
    problem      TEXT NOT NULL,
    status       TEXT NOT NULL DEFAULT 'received'
                 CHECK (status IN ('received', 'in_repair', 'ready', 'collected')),
    labor_price  INTEGER NOT NULL DEFAULT 0 CHECK (labor_price >= 0),
    due_date     DATE,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    collected_at TIMESTAMPTZ,
    -- collected_at is filled in exactly when the job is collected
    CHECK ((status = 'collected') = (collected_at IS NOT NULL))
);

CREATE TABLE job_parts (
    id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    job_id   INTEGER NOT NULL REFERENCES jobs (id),
    part_key TEXT NOT NULL,                  -- allowed names are in src/parts.js
    action   TEXT NOT NULL CHECK (action IN ('repair', 'replace')),
    status   TEXT NOT NULL DEFAULT 'needs_work'
             CHECK (status IN ('needs_work', 'in_progress', 'done')),
    price    INTEGER NOT NULL DEFAULT 0 CHECK (price >= 0),
    note     TEXT NOT NULL DEFAULT '',
    UNIQUE (job_id, part_key)                -- a part appears once per job
);

CREATE TABLE notes (
    id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    job_id     INTEGER NOT NULL REFERENCES jobs (id),
    user_id    INTEGER NOT NULL REFERENCES users (id),
    text       TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Job total = labor price + the price of all its parts.
-- The rule lives only here; every query that needs a total reads this view.
CREATE VIEW job_totals AS
SELECT jobs.id AS job_id,
       jobs.labor_price + COALESCE(SUM(job_parts.price), 0) AS total
FROM jobs
LEFT JOIN job_parts ON job_parts.job_id = jobs.id
GROUP BY jobs.id;
