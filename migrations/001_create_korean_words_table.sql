-- Create korean_words table
-- Run this in Neon SQL Editor or via: psql <DATABASE_URL> -f migrations/001_create_korean_words_table.sql

CREATE TABLE IF NOT EXISTS korean_words (
  id SERIAL PRIMARY KEY,
  korean TEXT NOT NULL,
  english TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on created_at for better query performance
CREATE INDEX IF NOT EXISTS idx_korean_words_created_at ON korean_words(created_at DESC);

COMMENT ON TABLE korean_words IS 'Korean vocabulary words with English translations';
COMMENT ON COLUMN korean_words.korean IS 'The Korean word or phrase';
COMMENT ON COLUMN korean_words.english IS 'The English translation';
COMMENT ON COLUMN korean_words.created_at IS 'Timestamp when the word was added';
