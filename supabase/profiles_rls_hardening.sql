-- Tighten public.profiles RLS policies and role-escalation trigger
drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin"
on public.profiles for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "profiles_no_client_insert" on public.profiles;
create policy "profiles_no_client_insert"
on public.profiles for insert
to authenticated
with check (
  auth.uid() = id
  and coalesce(role, 'user') = 'user'
);

drop policy if exists "Users can insert own profile" on public.profiles;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
before insert or update on public.profiles
for each row
execute function public.prevent_role_escalation();
