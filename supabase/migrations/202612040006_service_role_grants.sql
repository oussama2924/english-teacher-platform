-- Supabase service-role provisioning and moderation require table privileges.
-- RLS remains enabled and is bypassed only by service_role.

grant usage on schema public to anon, authenticated, service_role;

grant select on table
  public.educational_levels,
  public.school_years,
  public.subjects,
  public.subject_school_years,
  public.teacher_settings,
  public.courses,
  public.course_attachments,
  public.questions,
  public.answers,
  public.articles,
  public.article_images,
  public.comments
to anon, authenticated;

grant select, insert, update, delete on table
  public.profiles,
  public.educational_levels,
  public.school_years,
  public.subjects,
  public.subject_school_years,
  public.teacher_settings,
  public.courses,
  public.course_attachments,
  public.questions,
  public.answers,
  public.articles,
  public.article_images,
  public.comments,
  public.content_revisions
to service_role;

grant insert, select on table public.articles to authenticated;
grant insert, select on table public.article_images to authenticated;
grant insert, select on table public.comments to authenticated;
grant insert, select on table public.questions to authenticated;
grant insert, select on table public.answers to authenticated;

grant update on table public.articles, public.comments, public.questions, public.answers to authenticated;
grant insert, select on table public.content_revisions to authenticated;

grant usage, select on all sequences in schema public to service_role;
