create or replace view public.public_profiles with (security_invoker=false) as
select id, coalesce(nullif(display_name, ''), nullif(full_name, ''), 'English Teacher') as display_name
from public.profiles;

grant select on public.public_profiles to anon, authenticated;
