-- Seed data for korean_words table
-- Run this after creating the table: psql <DATABASE_URL> -f migrations/002_seed_korean_words.sql

INSERT INTO korean_words (korean, english) VALUES
  -- Greetings
  ('안녕하세요', 'Hello'),
  ('안녕', 'Hi / Bye (casual)'),
  ('반갑습니다', 'Nice to meet you'),
  ('만나서 반갑습니다', 'Nice to meet you (formal)'),

  -- Common expressions
  ('감사합니다', 'Thank you'),
  ('고맙습니다', 'Thank you (formal)'),
  ('죄송합니다', 'I am sorry'),
  ('괜찮습니다', 'It''s okay / I''m fine'),
  ('천만에요', 'You are welcome'),

  -- Questions
  ('이름이 뭐예요?', 'What is your name?'),
  ('어디에 가요?', 'Where are you going?'),
  ('뭐 해요?', 'What are you doing?'),
  ('얼마예요?', 'How much is it?'),
  ('왜 그래요?', 'What is wrong?'),

  -- Numbers
  ('일', 'One'),
  ('이', 'Two'),
  ('삼', 'Three'),
  ('사', 'Four'),
  ('오', 'Five'),
  ('육', 'Six'),
  ('칠', 'Seven'),
  ('팔', 'Eight'),
  ('구', 'Nine'),
  ('십', 'Ten'),

  -- Days
  ('월요일', 'Monday'),
  ('화요일', 'Tuesday'),
  ('수요일', 'Wednesday'),
  ('목요일', 'Thursday'),
  ('금요일', 'Friday'),
  ('토요일', 'Saturday'),
  ('일요일', 'Sunday'),

  -- Food
  ('김치', 'Kimchi'),
  ('비빔밥', 'Bibimbap'),
  ('불고기', 'Bulgogi'),
  ('김밥', 'Gimbap'),
  ('라면', 'Ramen'),
  ('떡볶이', 'Tteokbokki'),
  ('삼겹살', 'Pork belly'),
  ('비빔국수', 'Bibim guksu'),

  -- Common verbs
  ('가다', 'To go'),
  ('오다', 'To come'),
  ('먹다', 'To eat'),
  ('마시다', 'To drink'),
  ('자다', 'To sleep'),
  ('보다', 'To see/watch'),
  ('듣다', 'To listen/hear'),
  ('읽다', 'To read'),
  ('쓰다', 'To write'),
  ('말하다', 'To speak'),

  -- Family
  ('가족', 'Family'),
  ('어머니', 'Mother'),
  ('아버지', 'Father'),
  ('언니', 'Older sister (female speaker)'),
  ('오빠', 'Older brother (female speaker)'),
  ('형', 'Older brother (male speaker)'),
  ('누나', 'Older sister (male speaker)'),
  ('동생', 'Younger sibling'),

  -- Colors
  ('빨간색', 'Red'),
  ('파란색', 'Blue'),
  ('노란색', 'Yellow'),
  ('초록색', 'Green'),
  ('검은색', 'Black'),
  ('하얀색', 'White'),
  ('주황색', 'Orange'),
  ('보라색', 'Purple'),

  -- Time
  ('지금', 'Now'),
  ('오늘', 'Today'),
  ('내일', 'Tomorrow'),
  ('어제', 'Yesterday'),
  ('아침', 'Morning'),
  ('점심', 'Lunch'),
  ('저녁', 'Dinner/Evening'),
  ('밤', 'Night'),

  -- Places
  ('학교', 'School'),
  ('집', 'Home'),
  ('회사', 'Company/Office'),
  ('식당', 'Restaurant'),
  ('카페', 'Cafe'),
  ('병원', 'Hospital'),
  ('약국', 'Pharmacy'),
  ('은행', 'Bank');

ON CONFLICT DO NOTHING;
