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
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

create or replace function public.current_profile_role()
returns user_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles
for update using (auth.uid() = id)
with check (auth.uid() = id and role = public.current_profile_role());
