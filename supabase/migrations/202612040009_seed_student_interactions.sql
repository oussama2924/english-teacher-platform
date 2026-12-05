-- Seed approved educational interactions for the real student accounts.

insert into public.articles(title, content, author_id, status, published_at)
select seed.title, seed.content, profile.id, 'APPROVED', now() - seed.days_old * interval '1 day'
from (
  select 'My English Study Routine' as title,
    '<h2>Practice every day</h2><p>I read one short text, learn five words and write three sentences.</p>' as content,
    'amal.student@example.com' as email,
    2 as days_old
  union all
  select 'A Useful Listening Strategy',
    '<h2>Predict before listening</h2><p>I read the questions first and predict the names or numbers I may hear.</p>',
    'yassine.student@example.com',
    1
) seed
join public.profiles profile on lower(profile.email) = lower(seed.email)
where not exists (select 1 from public.articles a where a.title = seed.title);

insert into public.answers(question_id, content, author_id, status)
select question.id, answer.content, profile.id, 'APPROVED'
from (
  select 'What is the difference between present simple and present continuous?' as title,
    'Use present simple for routines and schedules. Use present continuous for actions happening now or temporary situations.' as content,
    'amal.student@example.com' as email
  union all
  select 'How can I improve my English reading speed?',
    'Read short texts every day, underline key words and predict the main idea before checking every unknown word.',
    'lina.student@example.com'
) answer
join public.questions question on question.title = answer.title
join public.profiles profile on lower(profile.email) = lower(answer.email)
where not exists (
  select 1 from public.answers a
  where a.question_id = question.id and a.content = answer.content
);

insert into public.comments(article_id, content, author_id, status)
select article.id, comment.content, profile.id, 'APPROVED'
from (
  select 'How to Build a Strong English Vocabulary' as title,
    'I use a vocabulary notebook and review it at the end of each week.' as content,
    'nadia.student@example.com' as email
  union all
  select 'Listening in English: Listen for the Question',
    'Reading the questions first helped me understand where to focus while listening.',
    'yassine.student@example.com'
  union all
  select 'My English Study Routine',
    'This routine is simple and realistic. I will try writing three sentences each day.',
    'lina.student@example.com'
) comment
join public.articles article on article.title = comment.title
join public.profiles profile on lower(profile.email) = lower(comment.email)
where not exists (
  select 1 from public.comments c
  where c.article_id = article.id and c.content = comment.content
);
