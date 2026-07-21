CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    sort_order SMALLINT NOT NULL UNIQUE CHECK (sort_order BETWEEN 1 AND 10),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visitor_id UUID NOT NULL,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
    full_name VARCHAR(160) NOT NULL,
    age SMALLINT NOT NULL CHECK (age >= 18 AND age <= 120),
    address VARCHAR(240) NOT NULL,
    university VARCHAR(180) NOT NULL,
    college VARCHAR(180) NOT NULL,
    degree VARCHAR(120) NOT NULL,
    specialty VARCHAR(180) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT registrations_visitor_course_unique UNIQUE (visitor_id, course_id)
);

CREATE INDEX IF NOT EXISTS registrations_visitor_id_idx ON registrations(visitor_id);
CREATE INDEX IF NOT EXISTS registrations_course_id_idx ON registrations(course_id);
CREATE INDEX IF NOT EXISTS registrations_created_at_idx ON registrations(created_at DESC);

CREATE TABLE IF NOT EXISTS forum_topics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author VARCHAR(120) NOT NULL,
    title VARCHAR(180) NOT NULL,
    content VARCHAR(3000) NOT NULL,
    reply_count INTEGER NOT NULL DEFAULT 0 CHECK (reply_count >= 0),
    like_count INTEGER NOT NULL DEFAULT 0 CHECK (like_count >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS forum_topics_created_at_idx ON forum_topics(created_at DESC);

CREATE TABLE IF NOT EXISTS contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(160) NOT NULL,
    email VARCHAR(254) NOT NULL,
    message VARCHAR(3000) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS contact_messages_created_at_idx ON contact_messages(created_at DESC);

CREATE TABLE IF NOT EXISTS admin_login_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fingerprint_hash CHAR(64) NOT NULL,
    was_successful BOOLEAN NOT NULL,
    attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS admin_login_attempts_lookup_idx
    ON admin_login_attempts(fingerprint_hash, attempted_at DESC);
