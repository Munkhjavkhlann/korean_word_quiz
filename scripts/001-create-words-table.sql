-- Create the korean_words table for storing vocabulary
CREATE TABLE IF NOT EXISTS korean_words (
  id SERIAL PRIMARY KEY,
  korean TEXT NOT NULL,
  translation TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert some starter words
INSERT INTO korean_words (korean, translation) VALUES
  ('안녕하세요', 'Hello'),
  ('감사합니다', 'Thank you'),
  ('사랑해요', 'I love you'),
  ('귀여워', 'Cute'),
  ('맛있어요', 'Delicious'),
  ('예쁘다', 'Pretty'),
  ('행복해요', 'I am happy'),
  ('좋아요', 'I like it / Good'),
  ('미안해요', 'I am sorry'),
  ('괜찮아요', 'It is okay'),
  ('배고파요', 'I am hungry'),
  ('피곤해요', 'I am tired'),
  ('재미있어요', 'It is fun'),
  ('친구', 'Friend'),
  ('가족', 'Family');
