-- Daily quote library: the app picks one row per calendar day. Nobody pushes anything.
create table if not exists public.quote_library (
  id integer generated always as identity primary key,
  quote text not null unique check (char_length(quote) between 1 and 300),
  author text not null
);
alter table public.quote_library enable row level security;
drop policy if exists "signed-in users read quotes" on public.quote_library;
create policy "signed-in users read quotes" on public.quote_library
  for select to authenticated using (true);
grant select on public.quote_library to authenticated;

insert into public.quote_library (quote, author) values
  ('A journey of a thousand miles begins with a single step.', 'Lao Tzu'),
  ('It is not that we have a short time to live, but that we waste a lot of it.', 'Seneca'),
  ('While we are postponing, life speeds by.', 'Seneca'),
  ('Is it not a pleasure to learn and to practise what you have learned?', 'Confucius'),
  ('Learning without thought is labour lost; thought without learning is perilous.', 'Confucius'),
  ('Well done is better than well said.', 'Benjamin Franklin'),
  ('Little strokes fell great oaks.', 'Benjamin Franklin'),
  ('Diligence is the mother of good luck.', 'Benjamin Franklin'),
  ('Have you somewhat to do tomorrow, do it today.', 'Benjamin Franklin'),
  ('Nothing great was ever achieved without enthusiasm.', 'Ralph Waldo Emerson'),
  ('Knowledge is power.', 'Francis Bacon'),
  ('Reading maketh a full man; conference a ready man; and writing an exact man.', 'Francis Bacon'),
  ('Chance favours only the prepared mind.', 'Louis Pasteur'),
  ('What we have to learn to do, we learn by doing.', 'Aristotle'),
  ('No great thing is created suddenly.', 'Epictetus'),
  ('First say to yourself what you would be; and then do what you have to do.', 'Epictetus'),
  ('Waste no more time arguing what a good man should be. Be one.', 'Marcus Aurelius'),
  ('The roots of education are bitter, but the fruit is sweet.', 'Aristotle'),
  ('Practice makes perfect.', 'Proverb'),
  ('Where there is a will, there is a way.', 'Proverb'),
  ('Rome was not built in a day.', 'Proverb'),
  ('Slow and steady wins the race.', 'Proverb'),
  ('Fortune favours the bold.', 'Latin proverb'),
  ('Strike while the iron is hot.', 'Proverb'),
  ('পরিশ্রম সৌভাগ্যের প্রসূতি।', 'প্রবাদ'),
  ('ইচ্ছা থাকলে উপায় হয়।', 'প্রবাদ'),
  ('যত্ন করলে রত্ন মেলে।', 'প্রবাদ'),
  ('একতাই বল।', 'প্রবাদ'),
  ('সময়ের এক ফোঁড়, অসময়ের দশ ফোঁড়।', 'প্রবাদ'),
  ('দশে মিলে করি কাজ, হারি জিতি নাহি লাজ।', 'প্রবাদ')
on conflict (quote) do nothing;
