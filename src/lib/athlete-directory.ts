// Browser-safe choices and rules for the "Find athletes" directory.
export const DIRECTORY_COMPETITIONS = ["HYROX", "HYROX Doubles", "Turf Games", "CrossFit", "DEKA", "Spartan", "Running", "Rowing", "Triathlon"] as const;
export const OPEN_FORMATS = ["Doubles", "Relay", "Team", "Pairs", "Individual"] as const;
export const COMPETE_CATEGORIES = [{ value: "Men", label: "Men's" }, { value: "Women", label: "Women's" }] as const;
export const TURF_DIVISIONS = ["Everyday", "Intermediate", "Elite"] as const;
export const HYROX_DIVISIONS = ["Open", "Pro"] as const;
export const CROSSFIT_DIVISIONS = ["Scaled", "RX"] as const;
export const ANY_DIVISION = "Open to any division";
export const DIRECTORY_LEVELS = ["Beginner", "Intermediate", "Advanced", "Elite"] as const;
export const ALL_DIVISIONS = [...TURF_DIVISIONS, ...HYROX_DIVISIONS, ...CROSSFIT_DIVISIONS, ANY_DIVISION] as const;
export const TRAVEL_OPTIONS = ["Local only", "Anywhere in the UK", "Europe", "Anywhere"] as const;
export const STRENGTHS = ["Running", "Swimming", "Rowing", "SkiErg", "Bike / Assault bike", "Strength", "Weightlifting (Olympic lifts)", "Gymnastics", "Sled work", "Engine / endurance", "Wall balls & burpees"] as const;
export const AVAILABLE_FOR_MAX = 80;

/** General level is independent; only divisions depend on competition. */
export function divisionOptions(competition: string): { field: "divisions" | "experience"; label: string; options: string[] } {
  const c = competition.toLowerCase();
  if (c.startsWith("hyrox")) return { field: "divisions", label: "Division", options: [...HYROX_DIVISIONS] };
  if (c === "turf games") return { field: "divisions", label: "Division", options: [...TURF_DIVISIONS] };
  if (c === "crossfit") return { field: "divisions", label: "Division", options: [...CROSSFIT_DIVISIONS] };
  return { field: "divisions", label: "Division", options: c ? [] : [...TURF_DIVISIONS, ...HYROX_DIVISIONS, ...CROSSFIT_DIVISIONS] };
}

export function profileDivisionGroups(sports: readonly string[]) {
  return [
    { competition: "Turf Games", options: [...TURF_DIVISIONS] },
    { competition: "HYROX", options: [...HYROX_DIVISIONS] },
    { competition: "CrossFit", options: [...CROSSFIT_DIVISIONS] },
  ].filter((group) => sports.some((sport) => group.competition === "HYROX" ? sport.toLowerCase().startsWith("hyrox") : sport.toLowerCase() === group.competition.toLowerCase()));
}

export const matchesDivision = (divisions: readonly string[], division: string) => divisions.includes(ANY_DIVISION) || divisions.includes(division);
export const normalizeStrengths = (values: readonly string[]) => [...new Set(values.map((value) => value === "Engine" ? "Engine / endurance" : value))];
export function pinOwnAthlete<T extends { id: string }>(athletes: T[], own: T | null | undefined): T[] {
  return own ? [own, ...athletes.filter((athlete) => athlete.id !== own.id)] : athletes;
}

export const categoryText = (v: string | null | undefined) => (v === "Men" ? "Men's" : v === "Women" ? "Women's" : null);
export const athleteCount = (n: number) => `${n} ${n === 1 ? "athlete" : "athletes"}`;
