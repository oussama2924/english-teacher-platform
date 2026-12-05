alter table public.articles
  add column if not exists subject_id uuid references public.subjects(id),
  add column if not exists level_id uuid references public.educational_levels(id),
  add column if not exists school_year_id uuid references public.school_years(id);

create index if not exists idx_articles_category on public.articles(subject_id, level_id, school_year_id, status);
