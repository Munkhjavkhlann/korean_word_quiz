-- Create leaderboard table
-- Run this in Neon SQL Editor or via: psql <DATABASE_URL> -f migrations/003_create_leaderboard_table.sql

CREATE TABLE IF NOT EXISTS leaderboard (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  streak INTEGER NOT NULL CHECK (streak >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on streak for better query performance
CREATE INDEX IF NOT EXISTS idx_leaderboard_streak ON leaderboard(streak DESC, created_at ASC);

COMMENT ON TABLE leaderboard IS 'Leaderboard entries for quiz streaks';
COMMENT ON COLUMN leaderboard.name IS 'Player name';
COMMENT ON COLUMN leaderboard.streak IS 'Streak score achieved';
COMMENT ON COLUMN leaderboard.created_at IS 'When the score was achieved';
