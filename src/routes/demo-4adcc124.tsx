import { createFileRoute } from "@tanstack/react-router";
import motion from "@/assets/videos/teamup_demo_motion_v5.mp4.asset.json";
import profilePic from "@/assets/instagram/logo_instagram_profile.png.asset.json";
import reelTeammate from "@/assets/instagram/reel_missing_teammate_v5.mp4.asset.json";
import reelPassOn from "@/assets/instagram/reel_pass_on_spot_v5.mp4.asset.json";
import reelSolo from "@/assets/instagram/reel_get_found_solo_v5.mp4.asset.json";
import reelFindAthlete from "@/assets/instagram/reel_find_athlete_team_v5.mp4.asset.json";
import postIntro from "@/assets/instagram/post_introducing_v6.png.asset.json";
import postHow from "@/assets/instagram/post_how_it_works_v6.png.asset.json";
import postBuilt from "@/assets/instagram/post_built_by_athletes_v6.png.asset.json";
import storyTeammates from "@/assets/instagram/story_teammates_wanted_v6.png.asset.json";
import storyTicket from "@/assets/instagram/story_ticket_available_v6.png.asset.json";
import logoIG from "@/assets/instagram/logo_instagram_profile.png.asset.json";
import logoWL from "@/assets/instagram/logo_final_white_lime.png.asset.json";
import logoLime from "@/assets/instagram/logo_final_lime.png.asset.json";
import logoTr from "@/assets/instagram/logo_final_transparent.png.asset.json";
import logoSvg from "@/assets/instagram/logo_final.svg.asset.json";
import c1 from "@/assets/instagram/carousel_01_v8.png.asset.json";
import c2 from "@/assets/instagram/carousel_02_v8.png.asset.json";
import c3 from "@/assets/instagram/carousel_03_v8.png.asset.json";
import c4 from "@/assets/instagram/carousel_04_v8.png.asset.json";
import c5 from "@/assets/instagram/carousel_05_v8.png.asset.json";
import c6 from "@/assets/instagram/carousel_06_v8.png.asset.json";

type PackItem = { title: string; url: string; file: string; video?: boolean; aspect: string; circle?: boolean; ext?: string };
const PACK: { group: string; items: PackItem[] }[] = [
  { group: "Profile picture", items: [{ title: "Logo mark · 1080×1080", url: profilePic.url, file: "teamup_profile_picture.png", aspect: "aspect-square" }] },
  { group: "Reels · 9:16", items: [
    { title: "Missing a teammate before comp day?", url: reelTeammate.url, file: "teamup_reel_missing_teammate.mp4", video: true, aspect: "aspect-[9/16]" },
    { title: "Can't compete anymore? Pass on your spot", url: reelPassOn.url, file: "teamup_reel_pass_on_spot.mp4", video: true, aspect: "aspect-[9/16]" },
    { title: "Ready to compete but no ticket?", url: reelSolo.url, file: "teamup_reel_get_found_solo.mp4", video: true, aspect: "aspect-[9/16]" },
    { title: "Team missing an athlete?", url: reelFindAthlete.url, file: "teamup_reel_find_athlete_team.mp4", video: true, aspect: "aspect-[9/16]" },
  ] },
  { group: "Pinned carousel · 6 slides · 4:5", items: [c1, c2, c3, c4, c5, c6].map((c, i) => (
    { title: `Slide ${i + 1} of 6`, url: c.url, file: `teamup_carousel_0${i + 1}.png`, aspect: "aspect-[4/5]" })) },
  { group: "Feed posts · 4:5", items: [
    { title: "Introducing TeamUp", url: postIntro.url, file: "teamup_post_introducing.png", aspect: "aspect-[4/5]" },
    { title: "How it works in 3 steps", url: postHow.url, file: "teamup_post_how_it_works.png", aspect: "aspect-[4/5]" },
    { title: "Built by athletes, for athletes", url: postBuilt.url, file: "teamup_post_built_by_athletes.png", aspect: "aspect-[4/5]" },
  ] },
  { group: "Story templates · 9:16", items: [
    { title: "Teammates wanted", url: storyTeammates.url, file: "teamup_story_teammates_wanted.png", aspect: "aspect-[9/16]" },
    { title: "Ticket available", url: storyTicket.url, file: "teamup_story_ticket_available.png", aspect: "aspect-[9/16]" },
  ] },
  { group: "Logo options · final", items: [
    { title: "Instagram profile picture · 1080×1080", url: logoIG.url, file: "logo_instagram_profile.png", aspect: "aspect-square", circle: true },
    { title: "White + lime · 1080×1080 (profile picture)", url: logoWL.url, file: "logo_final_white_lime.png", aspect: "aspect-square", circle: true },
    { title: "All lime · 1080×1080", url: logoLime.url, file: "logo_final_lime.png", aspect: "aspect-square", circle: true },
    { title: "Transparent · 1024×1024", url: logoTr.url, file: "logo_final_transparent.png", aspect: "aspect-square", circle: true },
    { title: "Vector · SVG", url: logoSvg.url, file: "logo_final.svg", aspect: "aspect-square", circle: true, ext: "SVG" },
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
          <p className="mt-1 text-sm text-muted-foreground">For @team.up.sport. Tap Download to save each file.</p>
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
                    <figcaption className="mt-2 flex items-center gap-2 text-xs font-semibold">
                      {it.circle && <img src={it.url} alt="" className="h-10 w-10 shrink-0 rounded-full bg-[#111]" />}
                      <span>{it.title}</span>
                    </figcaption>
                    <a href={it.url} download={it.file} className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground">
                      Download {it.ext ?? (it.video ? "MP4" : "PNG")}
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
