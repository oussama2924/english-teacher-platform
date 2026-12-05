insert into public.subjects(name, slug, active)
values
  ('Grammar', 'grammar', true),
  ('Reading', 'reading', true),
  ('Writing', 'writing', true),
  ('Listening', 'listening', true),
  ('Speaking', 'speaking', true),
  ('Vocabulary', 'vocabulary', true)
on conflict (slug) do update set
  name = excluded.name,
  active = excluded.active;
