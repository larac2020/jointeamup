import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { Camera, Dumbbell, ImagePlus, LogOut, Pencil, MapPin, MessageSquare, Settings, Share2, Skull, Sparkles, Target, Trophy, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/ListingCard";
import { useAuth } from "@/lib/auth";
import { getProfile } from "@/lib/profiles.functions";
import { listListingsByAuthor } from "@/lib/listings.functions";
import { fallbackAvatar } from "@/lib/types";
import { formatLocation, countryName } from "@/lib/countries";
import { categoryText } from "@/lib/athlete-directory";
import { useDirectoryVisibility } from "@/hooks/use-directory-visibility";
import { useMessageAthlete } from "@/hooks/use-message-athlete";
import { PhotoManager, SectionEditor, type ProfileSection } from "@/components/ProfileSectionEditor";

const profilePublicUrl = (id: string) => `https://jointeamup.lovable.app/profile/${id}`;

const profileQO = (id: string) =>
  queryOptions({
    queryKey: ["profiles", id],
    queryFn: () => getProfile({ data: { id } }),
  });

export const Route = createFileRoute("/profile/$id")({
  loader: ({ params, context }) => context.queryClient.ensureQueryData(profileQO(params.id)),
  head: ({ loaderData: athlete, params }) => {
    const title = athlete ? `${athlete.first_name}'s athlete profile — TeamUp` : "Athlete not found — TeamUp";
    const description = athlete
      ? `Check out ${athlete.first_name}'s athlete profile on TeamUp${athlete.sports.length ? ` · ${athlete.sports.join(" · ")}` : ""}${athlete.lives_in ? ` · ${athlete.lives_in}` : ""}.`
      : "This TeamUp athlete profile is no longer available.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: profilePublicUrl(params.id) },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Profile,
});

function Profile() {
  const { id } = Route.useParams();
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { data: a } = useSuspenseQuery(profileQO(id));
  const myListingsQ = useQuery({
    queryKey: ["listings", "by", id],
    queryFn: () => listListingsByAuthor({ data: { author_id: id } }),
    enabled: !!a,
  });
  const isMe = user?.id === id;
  const visibility = useDirectoryVisibility();
  const [activePhoto, setActivePhoto] = useState(0);
  const { message, pending: messagePending } = useMessageAthlete();
  const [editing, setEditing] = useState<ProfileSection | null>(null);
  const [managingPhotos, setManagingPhotos] = useState(false);

  useEffect(() => {
    if (!a && isMe) void navigate({ to: "/onboarding", replace: true });
  }, [a, isMe, navigate]);

  if (!a) {
    if (isMe) return null;
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="font-display text-5xl">Athlete not found</h1>
        </div>
      </div>
    );
  }

  // The owner sees their own full profile (team-up fields are blanked publicly while hidden).
  const d = isMe && profile ? ({ ...a, ...profile } as typeof a) : a;
  const edit = (section: ProfileSection) => (isMe ? () => setEditing(section) : undefined);
  const teamUpFilled = d.open_formats.length > 0 || !!d.compete_category || !!d.travel || d.strengths.length > 0 || !!d.available_for;
  const avatar = a.avatar_url ?? fallbackAvatar(a.id);
  const myListings = myListingsQ.data ?? [];
  const gallery = [d.avatar_url, ...(d.photos ?? [])].filter((u): u is string => !!u).slice(0, 5);
  const hasGallery = gallery.length > 0;

  const onShare = async () => {
    const url = profilePublicUrl(a.id);
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({
          title: `${a.first_name}${a.nickname ? ` "${a.nickname}"` : ""}`,
          text: `Check out ${a.first_name}'s athlete profile on TeamUp`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      toast.error("Couldn't share this profile", { description: "Please try again." });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-4 md:py-8">
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-card">
          {/* Scrollable photo gallery — main + up to 4 extras */}
          {isMe && !hasGallery && (
            <button type="button" onClick={() => setManagingPhotos(true)} className="m-2 flex h-48 w-[calc(100%-1rem)] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-muted/40 text-sm font-bold uppercase tracking-wider text-muted-foreground hover:bg-accent">
              <ImagePlus className="h-7 w-7" /> Add your first photo
            </button>
          )}
          {hasGallery && (
            <div className="relative">
              {isMe && (
                <Button variant="outline" size="sm" onClick={() => setManagingPhotos(true)} className="absolute left-4 top-4 z-10 hidden rounded-full bg-background/90 backdrop-blur md:inline-flex"><Camera className="h-4 w-4" />Add / edit photos</Button>
              )}
              <div
                className="flex snap-x snap-mandatory gap-2 overflow-x-auto p-2 scroll-smooth"
                onScroll={(e) => {
                  const el = e.currentTarget;
                  const first = el.firstElementChild as HTMLElement | null;
                  const step = first ? first.offsetWidth + 8 : el.clientWidth;
                  setActivePhoto(Math.min(gallery.length - 1, Math.round(el.scrollLeft / step)));
                }}
              >
                {gallery.map((url, i) => (
                  <div key={`${url}-${i}`} className="relative aspect-[4/5] h-[45vh] max-h-[420px] shrink-0 snap-center overflow-hidden rounded-2xl bg-muted">
                    <img src={url} alt={`${a.first_name} photo ${i + 1}`} className="h-full w-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
                  </div>
                ))}
              </div>
              {gallery.length > 1 && (
                <>
                  <p className="pointer-events-none absolute right-3 top-3 rounded-full bg-background/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground backdrop-blur">
                    Swipe · {gallery.length} photos
                  </p>
                  <div className="flex justify-center gap-1.5 pb-1" aria-hidden="true">
                    {gallery.map((_, i) => (
                      <span key={i} className={`h-1.5 rounded-full transition-all ${i === activePhoto ? "w-4 bg-foreground" : "w-1.5 bg-muted-foreground/40"}`} />
                    ))}
                  </div>
                </>
              )}
              {isMe && (
                <div className="px-2 pb-1 md:hidden">
                  <Button variant="outline" size="sm" onClick={() => setManagingPhotos(true)} className="w-full rounded-full"><Camera className="h-4 w-4" />Add / edit photos</Button>
                </div>
              )}
            </div>
          )}

          <div className="px-6 pb-6 pt-4 md:px-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4 md:gap-5">
                {!hasGallery && !isMe && (
                  <img
                    src={avatar}
                    alt={`${a.first_name} avatar`}
                    className="mt-2 h-24 w-24 shrink-0 rounded-full object-cover ring-4 ring-background shadow-card md:h-28 md:w-28"
                  />
                )}
                <div>
                  <h1 className="font-display text-4xl leading-none tracking-wide md:text-5xl">
                    {a.first_name} {a.age ? <span className="text-muted-foreground">· {a.age}</span> : null}
                  </h1>
                  {isMe && <div className="mt-2"><Button variant="outline" size="sm" role="switch" aria-checked={!!profile?.show_in_directory} disabled={visibility.isPending} className="h-auto whitespace-normal rounded-full text-xs" onClick={() => profile?.onboarded ? visibility.mutate(!profile.show_in_directory) : void navigate({ to: "/onboarding" })}>{profile?.show_in_directory ? "Visible in Find athletes" : "Hidden from Find athletes"}</Button></div>}
                  {a.nickname && <p className="mt-1 text-sm font-bold uppercase tracking-[0.2em] text-primary">"{a.nickname}"</p>}
                  <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" /> Lives in {formatLocation(d) || "—"}{countryName(d.from_country_code) ? ` · From ${countryName(d.from_country_code)}` : ""}
                  </p>
                  {a.experience && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-cool/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cool">
                      <Zap className="h-3.5 w-3.5" /> {a.experience}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {isMe ? (
                  <>
                    <Link to="/profile/edit" className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:opacity-95">
                      <Settings className="h-4 w-4" /> Edit profile
                    </Link>
                    <Link to="/settings" className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-accent">
                      <Settings className="h-4 w-4" /> Settings
                    </Link>
                    <button onClick={async () => { await signOut(); navigate({ to: "/" }); }} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-accent">
                      <LogOut className="h-4 w-4" /> Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Button variant="outline" size="icon" onClick={onShare} aria-label="Share profile" title="Share profile" className="h-10 w-10 rounded-full bg-card"><Share2 className="h-4 w-4" /></Button>
                    <button onClick={() => message(a.id)} disabled={messagePending} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-60">
                      <MessageSquare className="h-4 w-4" /> Message
                    </button>
                  </>
                )}
              </div>
            </div>

            <EditableSection title="Competitions & level" onEdit={edit("competitions")} empty={d.sports.length === 0 && !d.experience} emptyText="Add your competitions and level" isMe={isMe}>
              <div className="flex flex-wrap gap-2">
                {d.sports.map((s) => (
                  <span key={s} className="rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wider">{s}</span>
                ))}
                {d.divisions.map((v) => (
                  <span key={v} className="rounded-full border border-border px-3 py-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">{v}</span>
                ))}
              </div>
            </EditableSection>

            <EditableSection title="About" onEdit={edit("about")} empty={!d.bio} emptyText="Add a short bio" isMe={isMe}>
              <p className="max-w-2xl whitespace-pre-line text-sm leading-relaxed text-foreground/80">{d.bio}</p>
            </EditableSection>

            {(isMe || (d.show_in_directory && teamUpFilled)) && (
              <div className="mt-6 rounded-2xl border border-primary/30 bg-accent/40 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                    <Target className="h-3.5 w-3.5" /> Looking to team up
                  </p>
                  {isMe && <EditButton label="Looking to team up" onClick={() => setEditing("teamup")} />}
                </div>
                {teamUpFilled ? (
                  <dl className="mt-2 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                    {d.open_formats.length > 0 && <TeamUpRow label="Formats" value={d.open_formats.join(", ")} />}
                    {d.compete_category && <TeamUpRow label="Category" value={categoryText(d.compete_category) ?? ""} />}
                    {d.divisions.length > 0 && <TeamUpRow label="Divisions" value={d.divisions.join(", ")} />}
                    {d.travel && <TeamUpRow label="Willing to travel" value={d.travel} />}
                    {d.strengths.length > 0 && <TeamUpRow label="Strengths" value={d.strengths.join(", ")} />}
                    {d.available_for && <TeamUpRow label="Note to teams" value={d.available_for} />}
                  </dl>
                ) : <AddPrompt text="Add your strengths and formats" onClick={() => setEditing("teamup")} />}
              </div>
            )}

            {(isMe || d.superpower || d.kryptonite) && (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <Card icon={Sparkles} tint="text-primary" title="Superpower" body={d.superpower} isMe={isMe} onEdit={() => setEditing("traits")} emptyText="Add your superpower" />
                <Card icon={Skull} tint="text-secondary" title="Kryptonite" body={d.kryptonite} isMe={isMe} onEdit={() => setEditing("traits")} emptyText="Add your kryptonite" />
              </div>
            )}

            <EditableSection title="Personal bests" icon={Trophy} onEdit={edit("prs")} empty={d.prs.length === 0} emptyText="Add your personal bests" isMe={isMe}>
              <div className="grid gap-2 sm:grid-cols-3">
                {d.prs.map((p) => (
                  <div key={p.name} className="rounded-xl bg-muted/60 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{p.name}</p>
                    <p className="mt-0.5 font-display text-2xl tracking-wide">{p.value}</p>
                  </div>
                ))}
              </div>
            </EditableSection>

            <EditableSection title="Competitions completed" icon={Trophy} onEdit={edit("completed")} empty={d.competitions.length === 0} emptyText="Add competitions you've done" isMe={isMe}>
              <div className="flex flex-wrap gap-2">
                {d.competitions.map((c) => (
                  <span key={c} className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold">{c}</span>
                ))}
              </div>
            </EditableSection>

            <EditableSection title="Gyms" icon={Dumbbell} onEdit={edit("gyms")} empty={d.gyms.length === 0} emptyText="Add your gyms" isMe={isMe}>
              <div className="flex flex-wrap gap-2">
                {d.gyms.map((g) => (
                  <span key={g} className="rounded-full bg-muted/60 px-3 py-1.5 text-xs font-semibold">{g}</span>
                ))}
              </div>
            </EditableSection>
          </div>
        </div>

        {(myListings.length > 0 || user?.id === id) && (
          <div className="mt-10">
            <div className="flex items-end justify-between gap-3">
              <h2 className="font-display text-3xl tracking-wide">Active listings</h2>
              {user?.id === id && (
                <Link to="/listings/mine" className="text-sm font-semibold text-primary underline">
                  Manage my listings
                </Link>
              )}
            </div>
            <div className="mt-4 space-y-4">
              {myListings.map((l) => (
                <ListingCard key={l.id} listing={{ ...l, author: a }} />
              ))}
              {myListings.length === 0 && (
                <p className="text-sm text-muted-foreground">No active listings.</p>
              )}
            </div>
          </div>
        )}
      </main>
      {isMe && editing && <SectionEditor key={editing} section={editing} onClose={() => setEditing(null)} />}
      {isMe && managingPhotos && <PhotoManager onClose={() => setManagingPhotos(false)} />}
    </div>
  );
}

function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={`Edit ${label}`} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:bg-accent hover:text-foreground">
      <Pencil className="h-3.5 w-3.5" /> Edit
    </button>
  );
}

function AddPrompt({ text, onClick }: { text: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="mt-2 text-sm text-muted-foreground underline-offset-4 hover:underline">{text}</button>;
}

function EditableSection({ title, icon: Icon, onEdit, empty, emptyText, isMe, children }: { title: string; icon?: typeof Trophy; onEdit?: () => void; empty: boolean; emptyText: string; isMe: boolean; children: React.ReactNode }) {
  if (empty && !isMe) return null;
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="inline-flex items-center gap-2 font-display text-2xl tracking-wide">
          {Icon && <Icon className="h-5 w-5 text-primary" />} {title}
        </h2>
        {isMe && onEdit && <EditButton label={title} onClick={onEdit} />}
      </div>
      <div className="mt-2">{empty && onEdit ? <AddPrompt text={emptyText} onClick={onEdit} /> : children}</div>
    </div>
  );
}

function TeamUpRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}

function Card({ icon: Icon, tint, title, body, isMe, onEdit, emptyText }: { icon: typeof Sparkles; tint: string; title: string; body: string | null; isMe: boolean; onEdit: () => void; emptyText: string }) {
  if (!body && !isMe) return null;
  return (
    <div className="rounded-2xl border border-border bg-background p-5">
      <div className="flex items-center justify-between gap-2">
        <p className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${tint}`}>
          <Icon className="h-3.5 w-3.5" /> {title}
        </p>
        {isMe && <EditButton label={title} onClick={onEdit} />}
      </div>
      {body ? <p className="mt-2 font-display text-3xl tracking-wide">{body}</p> : <AddPrompt text={emptyText} onClick={onEdit} />}
    </div>
  );
}
