ALTER TABLE public.profiles DROP CONSTRAINT profiles_divisions_chk;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_divisions_chk CHECK (divisions <@ ARRAY['Everyday','Intermediate','Elite','Open','Pro','Scaled','RX','Open to any division']::text[]);
ALTER TABLE public.profiles DROP CONSTRAINT profiles_strengths_chk;
UPDATE public.profiles SET strengths = ARRAY(SELECT DISTINCT CASE WHEN strength = 'Engine' THEN 'Engine / endurance' ELSE strength END FROM unnest(strengths) AS strength) WHERE 'Engine' = ANY(strengths);
ALTER TABLE public.profiles ADD CONSTRAINT profiles_strengths_chk CHECK (strengths <@ ARRAY['Running','Swimming','Rowing','SkiErg','Bike / Assault bike','Strength','Weightlifting (Olympic lifts)','Gymnastics','Sled work','Engine / endurance','Wall balls & burpees','Engine']::text[]);
COMMENT ON COLUMN public.profiles.available_for IS 'Note to teams, max 80 characters; shown only on the full opted-in profile, never filtered.';