create extension if not exists pgcrypto;

create type moderation_status as enum ('PENDING', 'APPROVED', 'REJECTED', 'REVISION_REQUESTED');
create type user_role as enum ('STUDENT', 'ADMINISTRATOR');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  display_name text not null default '',
  email text not null,
  educational_level_id uuid,
  school_year_id uuid,
  role user_role not null default 'STUDENT',
  disabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.educational_levels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.school_years (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references public.educational_levels(id) on delete restrict,
  name text not null,
  slug text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(level_id, slug)
);

alter table public.profiles
  add constraint profiles_level_fk foreign key (educational_level_id) references public.educational_levels(id),
  add constraint profiles_year_fk foreign key (school_year_id) references public.school_years(id);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.subject_school_years (
  subject_id uuid not null references public.subjects(id) on delete cascade,
  school_year_id uuid not null references public.school_years(id) on delete cascade,
  primary key (subject_id, school_year_id)
);

create table public.teacher_settings (
  id boolean primary key default true check (id),
  name text not null default 'English Teacher',
  photograph_url text,
  biography text not null default '',
  professional_description text not null default '',
  contact_email text,
  social_links jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  content text not null default '',
  level_id uuid references public.educational_levels(id),
  school_year_id uuid references public.school_years(id),
  subject_id uuid references public.subjects(id),
  cover_image_url text,
  published boolean not null default false,
  author_id uuid not null references public.profiles(id),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_attachments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  name text not null,
  storage_path text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  preview_pdf_path text,
  created_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  level_id uuid references public.educational_levels(id),
  school_year_id uuid references public.school_years(id),
  subject_id uuid references public.subjects(id),
  author_id uuid not null references public.profiles(id),
  status moderation_status not null default 'PENDING',
  feedback text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  parent_answer_id uuid references public.answers(id) on delete cascade,
  content text not null,
  author_id uuid not null references public.profiles(id),
  status moderation_status not null default 'PENDING',
  feedback text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  author_id uuid not null references public.profiles(id),
  status moderation_status not null default 'PENDING',
  feedback text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.article_images (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  storage_path text not null,
  alt_text text not null default '',
  created_at timestamptz not null default now()
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  content text not null,
  author_id uuid not null references public.profiles(id),
  status moderation_status not null default 'PENDING',
  feedback text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  content_type text not null,
  content_id uuid not null,
  payload jsonb not null,
  status moderation_status not null default 'PENDING',
  author_id uuid not null references public.profiles(id),
  feedback text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index idx_courses_public on public.courses(published, published_at desc);
create index idx_questions_public on public.questions(status, created_at desc);
create index idx_answers_question on public.answers(question_id, status, created_at);
create index idx_articles_public on public.articles(status, published_at desc);
create index idx_comments_article on public.comments(article_id, status, created_at);
create index idx_revisions_status on public.content_revisions(status, created_at desc);

insert into public.educational_levels(name, slug, sort_order) values
  ('Primary School', 'primary', 1),
  ('Middle School', 'middle', 2),
  ('High School', 'high', 3);

insert into public.school_years(level_id, name, slug, sort_order)
select l.id, y.name, y.slug, y.sort_order
from public.educational_levels l
cross join lateral (
  select * from (values
    ('primary','Year 1','year-1',1),('primary','Year 2','year-2',2),
    ('primary','Year 3','year-3',3),('primary','Year 4','year-4',4),('primary','Year 5','year-5',5),
    ('middle','Year 1','year-1',1),('middle','Year 2','year-2',2),
    ('middle','Year 3','year-3',3),('middle','Year 4','year-4',4),
    ('high','Year 1','year-1',1),('high','Year 2','year-2',2),('high','Year 3','year-3',3)
  ) as years(level_slug,name,slug,sort_order)
  where l.slug = years.level_slug
) y;

insert into public.teacher_settings(id) values(true) on conflict do nothing;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'ADMINISTRATOR' and disabled = false
  );
$$;

alter table public.profiles enable row level security;
alter table public.educational_levels enable row level security;
alter table public.school_years enable row level security;
alter table public.subjects enable row level security;
alter table public.subject_school_years enable row level security;
alter table public.teacher_settings enable row level security;
alter table public.courses enable row level security;
alter table public.course_attachments enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.articles enable row level security;
alter table public.article_images enable row level security;
alter table public.comments enable row level security;
alter table public.content_revisions enable row level security;

create policy "public read levels" on public.educational_levels for select using (active);
create policy "public read years" on public.school_years for select using (active);
create policy "public read subjects" on public.subjects for select using (active);
create policy "public read subject mappings" on public.subject_school_years for select using (true);
create policy "public read teacher settings" on public.teacher_settings for select using (true);
create policy "public read courses" on public.courses for select using (published = true);
create policy "public read attachments" on public.course_attachments for select using (exists(select 1 from public.courses c where c.id=course_id and c.published=true));
create policy "public read approved questions" on public.questions for select using (status='APPROVED');
create policy "public read approved answers" on public.answers for select using (status='APPROVED' and exists(select 1 from public.questions q where q.id=question_id and q.status='APPROVED'));
create policy "public read approved articles" on public.articles for select using (status='APPROVED');
create policy "public read article images" on public.article_images for select using (exists(select 1 from public.articles a where a.id=article_id and a.status='APPROVED'));
create policy "public read approved comments" on public.comments for select using (status='APPROVED');

create policy "own profile read" on public.profiles for select using (auth.uid()=id);
create policy "own profile insert" on public.profiles for insert with check (auth.uid()=id and role='STUDENT');
create policy "own profile update" on public.profiles for update using (auth.uid()=id) with check (auth.uid()=id and role='STUDENT');
create policy "admin all profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

create policy "student own questions" on public.questions for select using (auth.uid()=author_id);
create policy "student insert questions" on public.questions for insert with check (auth.uid()=author_id and status='PENDING');
create policy "student update own pending questions" on public.questions for update using (auth.uid()=author_id and status in ('PENDING','REVISION_REQUESTED')) with check (auth.uid()=author_id and status='PENDING');
create policy "student delete own pending questions" on public.questions for delete using (auth.uid()=author_id and status in ('PENDING','REVISION_REQUESTED'));

create policy "student own answers" on public.answers for select using (auth.uid()=author_id);
create policy "student insert answers" on public.answers for insert with check (auth.uid()=author_id and status='PENDING');
create policy "student update own pending answers" on public.answers for update using (auth.uid()=author_id and status in ('PENDING','REVISION_REQUESTED')) with check (auth.uid()=author_id and status='PENDING');
create policy "student delete own pending answers" on public.answers for delete using (auth.uid()=author_id and status in ('PENDING','REVISION_REQUESTED'));

create policy "student own articles" on public.articles for select using (auth.uid()=author_id);
create policy "student insert articles" on public.articles for insert with check (auth.uid()=author_id and status='PENDING');
create policy "student update own pending articles" on public.articles for update using (auth.uid()=author_id and status in ('PENDING','REVISION_REQUESTED')) with check (auth.uid()=author_id and status='PENDING');
create policy "student delete own pending articles" on public.articles for delete using (auth.uid()=author_id and status in ('PENDING','REVISION_REQUESTED'));

create policy "student own comments" on public.comments for select using (auth.uid()=author_id);
create policy "student insert comments" on public.comments for insert with check (auth.uid()=author_id and status='PENDING');
create policy "student update own pending comments" on public.comments for update using (auth.uid()=author_id and status in ('PENDING','REVISION_REQUESTED')) with check (auth.uid()=author_id and status='PENDING');
create policy "student delete own pending comments" on public.comments for delete using (auth.uid()=author_id and status in ('PENDING','REVISION_REQUESTED'));

create policy "own revisions" on public.content_revisions for all using (auth.uid()=author_id) with check (auth.uid()=author_id);

create policy "admin manage levels" on public.educational_levels for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage years" on public.school_years for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage subjects" on public.subjects for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage mappings" on public.subject_school_years for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage settings" on public.teacher_settings for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage courses" on public.courses for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage attachments" on public.course_attachments for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage questions" on public.questions for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage answers" on public.answers for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage articles" on public.articles for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage images" on public.article_images for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage comments" on public.comments for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage revisions" on public.content_revisions for all using(public.is_admin()) with check(public.is_admin());

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name, display_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name',''),
    coalesce(new.raw_user_meta_data->>'full_name','Student'),
    coalesce(new.email,''),
    'STUDENT'::user_role
  )
  on conflict (id) do update set email=excluded.email;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users for each row execute function public.handle_new_user();

insert into storage.buckets(id, name, public) values
  ('course-materials','course-materials',false),
  ('course-images','course-images',false),
  ('article-images','article-images',false),
  ('teacher-profile','teacher-profile',false)
on conflict(id) do update set public=excluded.public;

create policy "admin read private storage" on storage.objects for select using (public.is_admin());
create policy "admin upload private storage" on storage.objects for insert with check (public.is_admin());
create policy "admin update private storage" on storage.objects for update using (public.is_admin()) with check (public.is_admin());
create policy "admin delete private storage" on storage.objects for delete using (public.is_admin());

create policy "students upload article images" on storage.objects for insert
with check (bucket_id='article-images' and auth.uid()::text=(storage.foldername(name))[1]);
create policy "students read own article images" on storage.objects for select
using (bucket_id='article-images' and auth.uid()::text=(storage.foldername(name))[1]);
