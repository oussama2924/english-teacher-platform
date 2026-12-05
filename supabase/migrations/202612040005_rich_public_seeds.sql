-- Rich public seed content.
-- The configured teacher account owns all seeded public content.

update public.profiles
set role = 'ADMINISTRATOR', disabled = false
where lower(email) = 'oussamaboulmali9@gmail.com';

with seed_admin as (
  select id
  from public.profiles
  where role = 'ADMINISTRATOR'
    and lower(email) = 'oussamaboulmali9@gmail.com'
  limit 1
)
insert into public.courses(
  title,
  description,
  content,
  level_id,
  school_year_id,
  subject_id,
  published,
  author_id,
  published_at
)
select
  seed.title,
  seed.description,
  seed.content,
  seed.level_id,
  seed.school_year_id,
  seed.subject_id,
  true,
  admin.id,
  now() - seed.days_old * interval '1 day'
from seed_admin admin
cross join lateral (
  select
    'Present Simple: Building Clear Sentences' as title,
    'Learn how to describe daily routines and regular habits with the present simple tense.' as description,
    '<h2>When to use the present simple</h2><p>Use the present simple for routines, facts, schedules and permanent situations.</p><h3>Example</h3><ul><li>I study English every evening.</li><li>She reads a book after breakfast.</li><li>We have English on Monday.</li></ul><h3>Practice</h3><p>Write five sentences about your typical school day. Use frequency words such as <strong>always</strong>, <strong>usually</strong> and <strong>sometimes</strong>.</p>' as content,
    (select id from public.educational_levels where slug = 'middle') as level_id,
    (select id from public.school_years where slug = 'year-2' and level_id = (select id from public.educational_levels where slug = 'middle')) as school_year_id,
    (select id from public.subjects where slug = 'grammar') as subject_id,
    5 as days_old
  union all
  select
    'Reading for Detail: Finding the Main Idea',
    'A step-by-step strategy for understanding short reading passages.',
    '<h2>Before reading</h2><p>Look at the title, photographs and first sentence. Predict the topic.</p><h2>While reading</h2><p>Underline key words and identify the main idea of each paragraph.</p><h2>After reading</h2><p>Check your answers without looking at the passage, then return to difficult questions and find evidence.</p>',
    (select id from public.educational_levels where slug = 'middle'),
    (select id from public.school_years where slug = 'year-3' and level_id = (select id from public.educational_levels where slug = 'middle')),
    (select id from public.subjects where slug = 'reading'),
    3
) seed
where not exists (select 1 from public.courses where title = seed.title);

with seed_admin as (
  select id
  from public.profiles
  where role = 'ADMINISTRATOR'
    and lower(email) = 'oussamaboulmali9@gmail.com'
  limit 1
)
insert into public.articles(title, content, author_id, status, published_at)
select seed.title, seed.content, admin.id, 'APPROVED', now() - seed.days_old * interval '1 day'
from seed_admin admin
cross join lateral (
  select
    'How to Build a Strong English Vocabulary',
    '<h2>Learn words in context</h2><p>Reading isolated lists is useful, but words become easier to remember when you meet them in real sentences.</p><h3>Try this routine</h3><ol><li>Choose five new words.</li><li>Write one original sentence for each word.</li><li>Review the sentences after one day and one week.</li></ol><p>Small, regular practice is more effective than studying for a long period only once.</p>',
    4
  union all
  select
    'Five Rules for Writing a Better Paragraph',
    '<h2>A paragraph is a complete unit</h2><p>Begin with a clear topic sentence, add supporting details, and finish with a sentence that connects the idea together.</p><h3>Keep each sentence focused</h3><p>Use examples, reasons and precise vocabulary. Before submitting work, check for repeated words and unclear pronouns.</p>',
    2
  union all
  select
    'Listening in English: Listen for the Question',
    '<h2>Prepare before listening</h2><p>Read the questions first. Notice names, places and numbers so you know what information to listen for.</p><h3>Do not stop at the first unknown word</h3><p>Listen for the general meaning and use the surrounding words to make a reasonable guess.</p>',
    1
) seed(title, content, days_old)
where not exists (select 1 from public.articles where title = seed.title);

insert into public.comments(article_id, content, author_id, status)
select article.id,
  comment.content,
  (select id from public.profiles where role = 'ADMINISTRATOR' and lower(email) = 'oussamaboulmali9@gmail.com' limit 1),
  'APPROVED'
from public.articles article
cross join lateral (
  select 'The five-word practice routine is easy to use every day.' as content
  where article.title = 'How to Build a Strong English Vocabulary'
  union all
  select 'I found the checklist about topic sentences especially useful.'
  where article.title = 'Five Rules for Writing a Better Paragraph'
  union all
  select 'Reading the questions before listening makes the exercise less difficult.'
  where article.title = 'Listening in English: Listen for the Question'
) comment
where (select id from public.profiles where role = 'ADMINISTRATOR' and lower(email) = 'oussamaboulmali9@gmail.com' limit 1) is not null
  and not exists (
    select 1
    from public.comments
    where article_id = article.id
      and content = comment.content
  );

with seed_admin as (
  select id
  from public.profiles
  where role = 'ADMINISTRATOR'
    and lower(email) = 'oussamaboulmali9@gmail.com'
  limit 1
)
insert into public.questions(title, description, level_id, subject_id, author_id, status)
select seed.title, seed.description,
  (select id from public.educational_levels where slug = 'middle'),
  (select id from public.subjects where slug = seed.subject_slug),
  admin.id,
  'APPROVED'
from seed_admin admin
cross join lateral (
  select 'What is the difference between present simple and present continuous?' as title,
    'I understand that present continuous describes an action happening now, but I am unsure when to use present simple for schedules.' as description,
    'grammar' as subject_slug
  union all
  select 'How can I improve my English reading speed?',
    'I read correctly but slowly. What practical exercise can help me recognize key ideas faster?',
    'reading'
) seed
where not exists (select 1 from public.questions where title = seed.title);
