create or replace function public.current_profile_role()
returns user_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles
for update using (auth.uid() = id)
with check (auth.uid() = id and role = public.current_profile_role());
