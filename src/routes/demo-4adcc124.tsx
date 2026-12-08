import { createFileRoute } from "@tanstack/react-router";
import motion from "@/assets/videos/teamup_demo_motion_v5.mp4.asset.json";
import profilePic from "@/assets/instagram/profile_picture.png.asset.json";
import reelTeammate from "@/assets/instagram/reel_missing_teammate.mp4.asset.json";
import reelPassOn from "@/assets/instagram/reel_pass_on_spot_v3.mp4.asset.json";
import reelSolo from "@/assets/instagram/reel_get_found_solo_v3.mp4.asset.json";
import reelFindAthlete from "@/assets/instagram/reel_find_athlete_team.mp4.asset.json";
import postIntro from "@/assets/instagram/post_introducing_v3.png.asset.json";
import postHow from "@/assets/instagram/post_how_it_works_v3.png.asset.json";
import postBuilt from "@/assets/instagram/post_built_by_athletes_v3.png.asset.json";
import storyTeammates from "@/assets/instagram/story_teammates_wanted_v3.png.asset.json";
import storyTicket from "@/assets/instagram/story_ticket_available_v3.png.asset.json";
import logoTU from "@/assets/instagram/logo_linked_tu.png.asset.json";
import logoHigh from "@/assets/instagram/logo_high_five.png.asset.json";
import logoTicket from "@/assets/instagram/logo_ticket_people.png.asset.json";

type PackItem = { title: string; url: string; file: string; video?: boolean; aspect: string };
const PACK: { group: string; items: PackItem[] }[] = [
  { group: "Profile picture", items: [{ title: "Logo mark · 1080×1080", url: profilePic.url, file: "teamup_profile_picture.png", aspect: "aspect-square" }] },
  { group: "Reels · 9:16", items: [
    { title: "Missing a teammate before comp day?", url: reelTeammate.url, file: "teamup_reel_missing_teammate.mp4", video: true, aspect: "aspect-[9/16]" },
    { title: "Can't compete anymore? Pass on your spot", url: reelPassOn.url, file: "teamup_reel_pass_on_spot.mp4", video: true, aspect: "aspect-[9/16]" },
    { title: "Ready to compete but no ticket?", url: reelSolo.url, file: "teamup_reel_get_found_solo.mp4", video: true, aspect: "aspect-[9/16]" },
    { title: "Team missing an athlete?", url: reelFindAthlete.url, file: "teamup_reel_find_athlete_team.mp4", video: true, aspect: "aspect-[9/16]" },
  ] },
  { group: "Feed posts · 4:5", items: [
    { title: "Introducing TeamUp", url: postIntro.url, file: "teamup_post_introducing.png", aspect: "aspect-[4/5]" },
    { title: "How it works in 3 steps", url: postHow.url, file: "teamup_post_how_it_works.png", aspect: "aspect-[4/5]" },
    { title: "Built by athletes, for athletes", url: postBuilt.url, file: "teamup_post_built_by_athletes.png", aspect: "aspect-[4/5]" },
  ] },
  { group: "Story templates · 9:16", items: [
    { title: "Teammates wanted", url: storyTeammates.url, file: "teamup_story_teammates_wanted.png", aspect: "aspect-[9/16]" },
    { title: "Ticket available", url: storyTicket.url, file: "teamup_story_ticket_available.png", aspect: "aspect-[9/16]" },
  ] },
  { group: "Logo options · 1080×1080", items: [
    { title: "Linked T + U", url: logoTU.url, file: "teamup_logo_linked_tu.png", aspect: "aspect-square" },
    { title: "High five", url: logoHigh.url, file: "teamup_logo_high_five.png", aspect: "aspect-square" },
    { title: "Ticket + people", url: logoTicket.url, file: "teamup_logo_ticket_people.png", aspect: "aspect-square" },
  ] },
];

export const Route = createFileRoute("/demo-4adcc124")({
  head: () => ({
    meta: [
      { title: "TeamUp demo video" },
      { name: "description", content: "Private TeamUp demo video." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "TeamUp demo video" },
      { property: "og:description", content: "Private TeamUp demo video." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DemoPage,
});

function DemoPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-md px-4 py-10">
        <h1 className="font-display text-5xl tracking-wide">TeamUp demo</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Pass on your ticket, find teammates for your team, or join a team. Search competitions and athletes, message each other and get email alerts. TeamUp only connects athletes.
        </p>
        <figure className="mt-6 rounded-3xl border border-border bg-card p-4 shadow-card">
          <video src={motion.url} controls playsInline preload="metadata" className="aspect-[9/16] w-full rounded-2xl bg-black" />
          <figcaption className="mt-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">Built by athletes, for athletes</figcaption>
        </figure>

        <section className="mt-12">
          <h2 className="font-display text-4xl tracking-wide">Instagram pack</h2>
          <p className="mt-1 text-sm text-muted-foreground">For @teamupsport. Tap Download to save each file.</p>
          {PACK.map((g) => (
            <div key={g.group} className="mt-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">{g.group}</h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {g.items.map((it) => (
                  <figure key={it.file} className="rounded-2xl border border-border bg-card p-2">
                    {it.video ? (
                      <video src={it.url} controls muted playsInline preload="metadata" className={`${it.aspect} w-full rounded-xl bg-black object-cover`} />
                    ) : (
                      <img src={it.url} alt={it.title} loading="lazy" className={`${it.aspect} w-full rounded-xl bg-black object-cover`} />
                    )}
                    <figcaption className="mt-2 text-xs font-semibold">{it.title}</figcaption>
                    <a href={it.url} download={it.file} className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground">
                      Download {it.video ? "MP4" : "PNG"}
                    </a>
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
