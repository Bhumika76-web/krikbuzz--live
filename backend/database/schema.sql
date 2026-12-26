CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(10) NOT NULL DEFAULT 'fan'
        CHECK (role IN ('fan', 'admin')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matches (
    id VARCHAR(50) PRIMARY KEY,
    team_a VARCHAR(100) NOT NULL,
    team_b VARCHAR(100) NOT NULL,
    status VARCHAR(20) DEFAULT 'live',
    match_cycle INTEGER NOT NULL DEFAULT 1,
    innings INTEGER NOT NULL DEFAULT 1,
    runs INTEGER NOT NULL DEFAULT 0,
    wickets INTEGER NOT NULL DEFAULT 0,
    legal_balls INTEGER NOT NULL DEFAULT 0,
    current_seq INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS balls (
    id BIGSERIAL PRIMARY KEY,
    match_id VARCHAR(50) NOT NULL
        REFERENCES matches(id),
    seq INTEGER NOT NULL,
    match_cycle INTEGER NOT NULL,
    innings INTEGER NOT NULL,
    over_number INTEGER NOT NULL,
    ball_number INTEGER NOT NULL,
    batsman VARCHAR(100) NOT NULL,
    bowler VARCHAR(100) NOT NULL,
    runs INTEGER NOT NULL DEFAULT 0,
    extras INTEGER NOT NULL DEFAULT 0,
    extra_type VARCHAR(20),
    is_wicket BOOLEAN NOT NULL DEFAULT FALSE,
    is_legal BOOLEAN NOT NULL DEFAULT TRUE,
    commentary TEXT,
    score_after INTEGER NOT NULL,
    wickets_after INTEGER NOT NULL,
    legal_balls_after INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (match_id, seq)
);

CREATE TABLE IF NOT EXISTS predictions (
    id BIGSERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    match_id VARCHAR(50) NOT NULL REFERENCES matches(id),
    match_cycle INTEGER NOT NULL,
    innings INTEGER NOT NULL,
    over_number INTEGER NOT NULL,
    bucket VARCHAR(5) NOT NULL
        CHECK (bucket IN ('0-5', '6-10', '11+')),
    points INTEGER NOT NULL DEFAULT 0,
    scored BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (
        user_id, match_id, match_cycle,
        innings, over_number
    )
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGSERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    match_id VARCHAR(50) NOT NULL REFERENCES matches(id),
    text VARCHAR(500) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_match
ON chat_messages(match_id, id);

CREATE INDEX IF NOT EXISTS idx_predictions_over
ON predictions(match_id, match_cycle, innings, over_number);

INSERT INTO matches (id, team_a, team_b)
VALUES ('demo', 'India', 'Australia')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE matches
ADD COLUMN IF NOT EXISTS first_innings_score
INTEGER DEFAULT NULL;

ALTER TABLE matches
ADD COLUMN IF NOT EXISTS striker_index
INTEGER NOT NULL DEFAULT 0;

ALTER TABLE matches
ADD COLUMN IF NOT EXISTS non_striker_index
INTEGER NOT NULL DEFAULT 1;

ALTER TABLE matches
ADD COLUMN IF NOT EXISTS next_batter_index
INTEGER NOT NULL DEFAULT 2;

ALTER TABLE matches
ADD COLUMN IF NOT EXISTS result
TEXT DEFAULT NULL;


ALTER TABLE balls
ADD COLUMN IF NOT EXISTS ai_commentary TEXT;

ALTER TABLE balls
ADD COLUMN IF NOT EXISTS ai_commentary_status
VARCHAR(20) NOT NULL DEFAULT 'pending';

CREATE INDEX IF NOT EXISTS idx_balls_pending_ai
ON balls(created_at, id)
WHERE ai_commentary_status = 'pending';

CREATE INDEX IF NOT EXISTS idx_balls_match_over
ON balls(
    match_id,
    match_cycle,
    innings,
    over_number
);