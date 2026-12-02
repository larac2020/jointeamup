import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { countryName, formatLocation, isCountryCode } from "@/lib/countries";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createPublicSupabaseClient } from "@/lib/supabase-public.server";
import type { ProfilePublic } from "@/lib/types";
import { ALL_DIVISIONS, AVAILABLE_FOR_MAX, OPEN_FORMATS, STRENGTHS, TRAVEL_OPTIONS, DIRECTORY_LEVELS, ANY_DIVISION, normalizeStrengths, divisionOptions } from "@/lib/athlete-directory";

// Public-facing columns only. Excludes `onboarded` and timestamps.
// Owner-side edit flows fetch the full row through the authenticated Supabase client,
// which sees all columns via RLS as the row owner.
const COLS =
  "id, first_name, nickname, avatar_url, city, country_code, from_country_code, lives_in, from_location, sports, age, gyms, competitions, prs, superpower, kryptonite, bio, experience, looking_for, photos, show_in_directory, open_formats, compete_category, divisions, travel, strengths, available_for";

// "Looking to team up" details are only public while the athlete is opted in.
function publicShape(original: ProfilePublic): ProfilePublic {
  const row = { ...original, lives_in: formatLocation(original), from_location: countryName(original.from_country_code) || original.from_location };
  if (row.show_in_directory) return { ...row, strengths: normalizeStrengths(row.strengths) };
  return { ...row, open_formats: [], compete_category: null, divisions: [], travel: null, strengths: [], available_for: null };
}

export const getProfile = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data }): Promise<ProfilePublic | null> => {
    const supabase = createPublicSupabaseClient();
    const { data: row, error } = await supabase
      .from("profiles")
      .select(COLS)
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return row ? publicShape(row as unknown as ProfilePublic) : null;
  });

export const listProfiles = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({
      query: z.string().min(1).max(120).optional(),
      sport: z.string().min(1).max(60).optional(),
      location: z.string().min(1).max(80).optional(),
      limit: z.number().min(1).max(100).optional(),
    }).default({}).parse(input),
  )
  .handler(async ({ data }): Promise<ProfilePublic[]> => {
    const supabase = createPublicSupabaseClient();
    let q = supabase
      .from("profiles")
      .select(COLS)
      .order("updated_at", { ascending: false })
      .limit(data.limit ?? 60);
    if (data.query) q = q.or(`first_name.ilike.%${data.query}%,nickname.ilike.%${data.query}%,superpower.ilike.%${data.query}%`);
    if (data.location) q = q.ilike("lives_in", `%${data.location}%`);
    if (data.sport) q = q.contains("sports", [data.sport]);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return (rows ?? []).map(row => publicShape(row as unknown as ProfilePublic));
  });

const directorySchema = z.object({
  query: z.string().trim().max(120).optional(),
  competition: z.string().max(60).optional(),
  format: z.enum(OPEN_FORMATS).optional(),
  category: z.enum(["Men", "Women"]).optional(),
  level: z.enum(DIRECTORY_LEVELS).optional(),
  division: z.string().max(40).optional(),
  country_code: z.string().refine(isCountryCode).optional(),
  city: z.string().trim().max(80).optional(),
  travel: z.enum(TRAVEL_OPTIONS).optional(),
  strengths: z.array(z.enum(STRENGTHS)).max(STRENGTHS.length).optional(),
}).default({});

// Clean free text before it goes into a PostgREST or() filter.
const safeText = (v: string) => v.replace(/[%,()*\\]/g, " ").trim();

/** Directory: only onboarded athletes who opted in are ever returned. */
export const listDirectoryAthletes = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => directorySchema.parse(input))
  .handler(async ({ data }): Promise<ProfilePublic[]> => {
    const supabase = createPublicSupabaseClient();
    let q = supabase.from("profiles").select(COLS)
      .eq("onboarded", true).eq("show_in_directory", true)
      .order("updated_at", { ascending: false }).limit(100);
    const text = data.query ? safeText(data.query) : "";
    if (text) q = q.or(`first_name.ilike.%${text}%,nickname.ilike.%${text}%,city.ilike.%${text}%`);
    if (data.country_code) q = q.eq("country_code", data.country_code);
    if (data.city) q = q.eq("city", data.city);
    if (data.competition) q = q.contains("sports", [data.competition]);
    if (data.format) q = q.contains("open_formats", [data.format]);
    if (data.category) q = q.eq("compete_category", data.category);
    if (data.travel) q = q.eq("travel", data.travel);
    if (data.strengths?.length) q = q.contains("strengths", data.strengths);
    if (data.level) q = q.eq("experience", data.level);
    if (data.division) {
      const d = divisionOptions(data.competition ?? "");
      if (d.options.includes(data.division)) q = q.overlaps("divisions", [data.division, ANY_DIVISION]);
    }
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return (rows ?? []).map(row => publicShape(row as unknown as ProfilePublic));
  });

const prSchema = z.object({ name: z.string().min(1).max(60), value: z.string().min(1).max(60) });

const updateSchema = z.object({
  first_name: z.string().trim().min(1).max(60),
  nickname: z.string().trim().max(40).nullable().optional(),
  age: z.number().int().min(13).max(120).nullable().optional(),
  city: z.string().trim().max(80).nullable().optional(),
  country_code: z.string().refine(isCountryCode, "Choose a country").nullable().optional(),
  from_country_code: z.string().refine(isCountryCode, "Choose a country").nullable().optional(),
  sports: z.array(z.string().min(1).max(40)).max(20),
  gyms: z.array(z.string().min(1).max(80)).max(20),
  competitions: z.array(z.string().min(1).max(120)).max(40),
  prs: z.array(prSchema).max(30),
  superpower: z.string().trim().max(80).nullable().optional(),
  kryptonite: z.string().trim().max(80).nullable().optional(),
  avatar_url: z.string().url().max(500).nullable().optional(),
  bio: z.string().trim().max(600).nullable().optional(),
  experience: z.string().trim().max(40).nullable().optional(),
  photos: z.array(z.string().url().max(500)).max(4),
  show_in_directory: z.boolean(),
  open_formats: z.array(z.enum(OPEN_FORMATS)).max(5),
  compete_category: z.enum(["Men", "Women"]).nullable(),
  divisions: z.array(z.enum(ALL_DIVISIONS)).max(ALL_DIVISIONS.length),
  travel: z.enum(TRAVEL_OPTIONS).nullable(),
  strengths: z.array(z.enum(STRENGTHS)).max(STRENGTHS.length),
  available_for: z.string().trim().max(AVAILABLE_FOR_MAX).nullable(),
  onboarded: z.boolean().optional(),
});

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => updateSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({
        first_name: data.first_name,
        nickname: data.nickname ?? null,
        age: data.age ?? null,
        city: data.city ?? null,
        country_code: data.country_code ?? null,
        from_country_code: data.from_country_code ?? null,
        sports: data.sports,
        gyms: data.gyms,
        competitions: data.competitions,
        prs: data.prs,
        superpower: data.superpower ?? null,
        kryptonite: data.kryptonite ?? null,
        avatar_url: data.avatar_url ?? null,
        bio: data.bio ?? null,
        experience: data.experience ?? null,
        photos: data.photos,
        show_in_directory: data.show_in_directory,
        open_formats: data.open_formats,
        compete_category: data.compete_category,
        divisions: data.divisions,
        travel: data.travel,
        strengths: data.strengths,
        available_for: data.available_for || null,
        ...(data.onboarded !== undefined ? { onboarded: data.onboarded } : {}),
      })
      .eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const sectionSchema = updateSchema
  .omit({ onboarded: true })
  .extend({ sports: updateSchema.shape.sports.min(1) })
  .partial()
  .refine((d) => Object.keys(d).length > 0, "Nothing to save");

/** Save only the fields of one profile section; same rules as the full Edit profile form. */
export const updateProfileSection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => sectionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const patch: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value === undefined) continue;
      patch[key] = typeof value === "string" ? value || null : value;
    }
    const { error } = await context.supabase.from("profiles").update(patch as never).eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const markOnboarded = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({ onboarded: true })
      .eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Turn directory visibility on/off; any answer also marks the one-time prompt as seen. */
export const setDirectoryVisibility = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ visible: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("profiles")
      .update({ show_in_directory: data.visible, directory_prompted: true }).eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Location choices expose only already-public city/country data, never contact details. */
export const listProfileLocations = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ directory: z.boolean() }).parse(input))
  .handler(async ({ data }) => {
    const supabase = createPublicSupabaseClient();
    const locations: { city: string | null; country_code: string | null }[] = [];
    for (let offset = 0; ; offset += 1000) {
      let query = supabase.from("profiles").select("city, country_code").eq("onboarded", true).order("id").range(offset, offset + 999);
      if (data.directory) query = query.eq("show_in_directory", true);
      const { data: rows, error } = await query;
      if (error) throw new Error(error.message);
      locations.push(...(rows ?? []));
      if (!rows || rows.length < 1000) break;
    }
    return [...new Map(locations.map(p => [`${p.country_code}:${p.city}`, p])).values()];
  });
