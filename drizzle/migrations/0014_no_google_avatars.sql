CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
begin
  insert into public.profiles (id, first_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'first_name',
             split_part(coalesce(new.raw_user_meta_data->>'full_name', new.email, 'Athlete'), ' ', 1))
  )
  on conflict (id) do nothing;
  insert into public.user_consents (user_id) values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$function$;
UPDATE public.profiles SET avatar_url = NULL WHERE avatar_url ILIKE '%googleusercontent.com%';