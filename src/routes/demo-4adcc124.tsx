import { createFileRoute } from "@tanstack/react-router";
import motion from "@/assets/videos/teamup_demo_motion_v5.mp4.asset.json";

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
      </div>
    </div>
  );
}
