import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, Loader2, Plus, Replace, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ProfileLocationFields } from "@/components/ProfileLocationFields";
import { ImageCropperModal } from "@/components/ImageCropperModal";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth, type Profile } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { updateProfileSection } from "@/lib/profiles.functions";
import { fileToDataUrl } from "@/lib/image-utils";
import { prPresets } from "@/lib/types";
import { ANY_DIVISION, AVAILABLE_FOR_MAX, COMPETE_CATEGORIES, DIRECTORY_LEVELS, OPEN_FORMATS, STRENGTHS, TRAVEL_OPTIONS, normalizeStrengths, profileDivisionGroups } from "@/lib/athlete-directory";

export const SPORTS = ["HYROX", "HYROX Doubles", "Turf Games", "CrossFit", "DEKA", "Spartan", "Running", "Rowing", "Triathlon"];

export type ProfileSection = "about" | "competitions" | "teamup" | "traits" | "prs" | "completed" | "gyms";

export const SECTION_TITLES: Record<ProfileSection, string> = {
  about: "About",
  competitions: "Competitions & level",
  teamup: "Looking to team up",
  traits: "Superpower & Kryptonite",
  prs: "Personal bests",
  completed: "Competitions completed",
  gyms: "Gyms",
};

type Draft = Record<string, any>;

function initialDraft(section: ProfileSection, p: Profile): Draft {
  switch (section) {
    case "about": return { bio: p.bio ?? "", city: p.city ?? "", country_code: p.country_code ?? "", from_country_code: p.from_country_code ?? "" };
    case "competitions": return { sports: p.sports ?? [], experience: p.experience ?? "", divisions: p.divisions ?? [] };
    case "teamup": return { open_formats: p.open_formats ?? [], compete_category: p.compete_category ?? "", travel: p.travel ?? "", strengths: normalizeStrengths(p.strengths ?? []), available_for: p.available_for ?? "" };
    case "traits": return { superpower: p.superpower ?? "", kryptonite: p.kryptonite ?? "" };
    case "prs": return { prs: p.prs ?? [] };
    case "completed": return { competitions: p.competitions ?? [] };
    case "gyms": return { gyms: p.gyms ?? [] };
  }
}

function toPayload(d: Draft) {
  const out: Draft = {};
  for (const [k, v] of Object.entries(d)) out[k] = typeof v === "string" ? (v.trim() || null) : v;
  return out;
}

function useSaveSection(onDone: () => void) {
  const saveFn = useServerFn(updateProfileSection);
  const { refresh } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Draft) => saveFn({ data: data as never }),
    onSuccess: async () => {
      await refresh();
      await Promise.all([qc.invalidateQueries({ queryKey: ["profiles"] }), qc.invalidateQueries({ queryKey: ["athletes"] })]);
      toast.success("Saved");
      onDone();
    },
    onError: (e: unknown) => toast.error("Couldn't save", { description: e instanceof Error ? e.message : undefined }),
  });
}

function ResponsiveSheet({ open, onClose, title, description, children, footer }: { open: boolean; onClose: () => void; title: string; description?: string; children: React.ReactNode; footer: React.ReactNode }) {
  const isMobile = useIsMobile();
  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
        <DrawerContent className="max-h-[90vh]">
          <DrawerHeader className="text-left"><DrawerTitle className="font-display text-3xl tracking-wide">{title}</DrawerTitle>{description && <DrawerDescription>{description}</DrawerDescription>}</DrawerHeader>
          <div className="overflow-y-auto px-4 pb-2">{children}</div>
          <DrawerFooter className="flex-row justify-end">{footer}</DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle className="font-display text-3xl tracking-wide">{title}</DialogTitle>{description && <DialogDescription>{description}</DialogDescription>}</DialogHeader>
        {children}
        <DialogFooter>{footer}</DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function SectionEditor({ section, onClose }: { section: ProfileSection; onClose: () => void }) {
  const { profile } = useAuth();
  const [draft, setDraft] = useState<Draft>(() => (profile ? initialDraft(section, profile) : {}));
  const save = useSaveSection(onClose);
  const set = (k: string) => (v: unknown) => setDraft((d) => ({ ...d, [k]: v }));
  if (!profile) return null;

  const onSave = () => {
    if (section === "competitions" && draft.sports.length === 0) { toast.error("Pick at least one competition"); return; }
    save.mutate(toPayload(draft));
  };

  return (
    <ResponsiveSheet open onClose={onClose} title={`Edit ${SECTION_TITLES[section].toLowerCase()}`}
      footer={<>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={onSave} disabled={save.isPending}>{save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}Save</Button>
      </>}>
      <div className="space-y-5">
        {section === "about" && (
          <>
            <Group label={`Bio (${draft.bio.length}/600)`}>
              <textarea aria-label="Bio" value={draft.bio} onChange={(e) => set("bio")(e.target.value.slice(0, 600))} rows={5} placeholder="A couple sentences about you, your training, your goals…" className={inputCls} />
            </Group>
            <div className="mt-4 grid gap-4 sm:grid-cols-2"><ProfileLocationFields city={draft.city} countryCode={draft.country_code} fromCountryCode={draft.from_country_code} onChange={patch => setDraft(d => ({ ...d, ...patch }))} /></div>
          </>
        )}
        {section === "competitions" && <>
          <Group label="Competitions *"><Chips options={SPORTS} value={draft.sports} onChange={set("sports")} /></Group>
          <Group label="Experience level"><Chips options={[...DIRECTORY_LEVELS]} value={draft.experience ? [draft.experience] : []} onChange={(v) => set("experience")(v.filter((x) => x !== draft.experience)[0] ?? "")} /></Group>
          {profileDivisionGroups(draft.sports).map((g) => (
            <Group key={g.competition} label={`${g.competition} division`}><Chips options={g.options} value={draft.divisions} onChange={set("divisions")} /></Group>
          ))}
          <Chips options={[ANY_DIVISION]} value={draft.divisions} onChange={set("divisions")} />
        </>}
        {section === "teamup" && <>
          {!profile.show_in_directory && <p className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">Visitors see this only when you're visible in Find athletes.</p>}
          <Group label="Formats I'm open to"><Chips options={[...OPEN_FORMATS]} value={draft.open_formats} onChange={set("open_formats")} /></Group>
          <Group label="Category I compete in"><Chips options={COMPETE_CATEGORIES.map((c) => c.value)} labels={{ Men: "Men's", Women: "Women's" }} value={draft.compete_category ? [draft.compete_category] : []} onChange={(v) => set("compete_category")(v.filter((x) => x !== draft.compete_category)[0] ?? "")} /></Group>
          <Group label="Willing to travel"><Chips options={[...TRAVEL_OPTIONS]} value={draft.travel ? [draft.travel] : []} onChange={(v) => set("travel")(v.filter((x) => x !== draft.travel)[0] ?? "")} /></Group>
          <Group label="Strengths"><Chips options={[...STRENGTHS]} value={draft.strengths} onChange={set("strengths")} /></Group>
          <Field label={`Note to teams (${draft.available_for.length}/${AVAILABLE_FOR_MAX})`} value={draft.available_for} onChange={(v) => set("available_for")(v.slice(0, AVAILABLE_FOR_MAX))} placeholder="e.g. free from March, weekends only" />
        </>}
        {section === "traits" && <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Superpower" value={draft.superpower} onChange={(v) => set("superpower")(v.slice(0, 80))} placeholder="Sled push" />
          <Field label="Kryptonite" value={draft.kryptonite} onChange={(v) => set("kryptonite")(v.slice(0, 80))} placeholder="Wall balls" />
        </div>}
        {section === "prs" && <PrEditor value={draft.prs} onChange={set("prs")} />}
        {section === "completed" && <TagEditor label="Competitions completed" items={draft.competitions} onChange={set("competitions")} placeholder="HYROX Berlin 2024" max={120} />}
        {section === "gyms" && <TagEditor label="Gyms" items={draft.gyms} onChange={set("gyms")} placeholder="CrossFit Mitte" max={80} />}
      </div>
    </ResponsiveSheet>
  );
}

export function PhotoManager({ onClose }: { onClose: () => void }) {
  const { profile, session } = useAuth();
  const [list, setList] = useState<string[]>(() => [profile?.avatar_url, ...(profile?.photos ?? [])].filter((u): u is string => !!u).slice(0, 5));
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [slot, setSlot] = useState<number | null>(null); // index to replace, or list.length to add
  const [busy, setBusy] = useState(false);
  const [confirmIdx, setConfirmIdx] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const save = useSaveSection(onClose);

  const pick = (index: number) => { setSlot(index); fileRef.current?.click(); };
  const onFile = async (file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("Please choose an image"); return; }
    if (file.size > 15 * 1024 * 1024) { toast.error("Max 15MB"); return; }
    setCropSrc(await fileToDataUrl(file));
  };
  const upload = async (blob: Blob) => {
    if (!session || slot === null) return;
    setBusy(true);
    try {
      const kind = slot === 0 ? "avatar" : "photo";
      const path = `${session.user.id}/${kind}-${Date.now()}.jpg`;
      const { error } = await supabase.storage.from("avatars").upload(path, blob, { upsert: true, contentType: "image/jpeg", cacheControl: "3600" });
      if (error) throw error;
      const url = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      setList((cur) => { const next = [...cur]; next[slot] = url; return next.slice(0, 5); });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally { setBusy(false); setCropSrc(null); setSlot(null); }
  };
  const move = (i: number, dir: -1 | 1) => setList((cur) => { const next = [...cur]; [next[i], next[i + dir]] = [next[i + dir]!, next[i]!]; return next; });
  const makeMain = (i: number) => setList((cur) => [cur[i]!, ...cur.filter((_, idx) => idx !== i)]);

  return (
    <>
      <ResponsiveSheet open onClose={onClose} title="Your photos" description="Your main photo plus up to 4 more. The first one is your main photo."
        footer={<>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => save.mutate({ avatar_url: list[0] ?? null, photos: list.slice(1) })} disabled={save.isPending || busy}>{save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}Save</Button>
        </>}>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="Choose photo" onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f); e.target.value = ""; }} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {list.map((url, i) => (
            <div key={`${url}-${i}`} className="overflow-hidden rounded-xl border border-border bg-muted" data-testid="photo-slot">
              <div className="relative aspect-[4/5]">
                <img src={url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">Main</span>}
              </div>
              <div className="flex flex-wrap justify-center gap-0.5 bg-background p-1">
                <IconBtn label="Move left" disabled={i === 0} onClick={() => move(i, -1)}><ChevronLeft /></IconBtn>
                {i !== 0 && <IconBtn label="Set as main photo" onClick={() => makeMain(i)}><Star /></IconBtn>}
                <IconBtn label="Replace photo" onClick={() => pick(i)}><Replace /></IconBtn>
                <IconBtn label="Delete photo" onClick={() => setConfirmIdx(i)}><Trash2 /></IconBtn>
                <IconBtn label="Move right" disabled={i === list.length - 1} onClick={() => move(i, 1)}><ChevronRight /></IconBtn>
              </div>
            </div>
          ))}
          {list.length < 5 && (
            <button type="button" onClick={() => pick(list.length)} disabled={busy} className="flex aspect-[4/5] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-background text-xs font-bold uppercase tracking-wider text-muted-foreground hover:bg-accent disabled:opacity-50">
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />} Add photo
            </button>
          )}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{list.length}/5 photos · changes apply when you save.</p>
      </ResponsiveSheet>

      <AlertDialog open={confirmIdx !== null} onOpenChange={(o) => !o && setConfirmIdx(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete this photo?</AlertDialogTitle><AlertDialogDescription>It's removed from your profile when you save.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (confirmIdx !== null) setList((cur) => cur.filter((_, i) => i !== confirmIdx)); setConfirmIdx(null); }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {cropSrc && slot !== null && (
        <ImageCropperModal imageSrc={cropSrc} aspect={slot === 0 ? 1 : 4 / 5} title={slot === 0 ? "Adjust your main photo" : "Adjust gallery photo"} maxSize={slot === 0 ? 1024 : 1600}
          onCancel={() => { setCropSrc(null); setSlot(null); }} onConfirm={upload} />
      )}
    </>
  );
}

const inputCls = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 ring-ring/40";

function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-30 [&_svg]:size-4">{children}</button>;
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p><div className="mt-2">{children}</div></div>;
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <label className="block"><span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</span><input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`mt-1 ${inputCls}`} /></label>;
}

function Chips({ options, value, onChange, labels }: { options: string[]; value: string[]; onChange: (v: string[]) => void; labels?: Record<string, string> }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])} className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition ${on ? "bg-cool text-primary-foreground shadow-sm" : "border border-border bg-background text-muted-foreground hover:text-foreground"}`}>{labels?.[o] ?? o}</button>;
      })}
    </div>
  );
}

function TagEditor({ label, items, onChange, placeholder, max }: { label: string; items: string[]; onChange: (v: string[]) => void; placeholder: string; max: number }) {
  const [input, setInput] = useState("");
  const add = () => { const v = input.trim().slice(0, max); if (v) { onChange([...items, v]); setInput(""); } };
  return (
    <Group label={label}>
      {items.length > 0 && <div className="mb-2 flex flex-wrap gap-2">{items.map((t, i) => (
        <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wider">{t}
          <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(items.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive"><X className="h-3 w-3" /></button>
        </span>))}</div>}
      <div className="flex gap-2">
        <input aria-label={`Add ${label.toLowerCase()}`} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} placeholder={placeholder} className={`flex-1 ${inputCls}`} />
        <Button type="button" onClick={add} aria-label="Add"><Plus className="h-4 w-4" /></Button>
      </div>
    </Group>
  );
}

function PrEditor({ value, onChange }: { value: { name: string; value: string }[]; onChange: (v: { name: string; value: string }[]) => void }) {
  const [name, setName] = useState("");
  const [result, setResult] = useState("");
  return (
    <Group label="Personal bests">
      <div className="space-y-2">{value.map((p, i) => (
        <div key={i} className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2">
          <span className="flex-1 text-sm font-semibold">{p.name}</span><span className="font-display text-lg tracking-wide">{p.value}</span>
          <button type="button" aria-label={`Remove ${p.name}`} onClick={() => onChange(value.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive"><X className="h-4 w-4" /></button>
        </div>))}</div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {prPresets.filter((p) => !value.some((v) => v.name === p)).map((p) => (
          <button key={p} type="button" onClick={() => setName(p)} className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${name === p ? "bg-warm text-primary-foreground" : "border border-border bg-background text-muted-foreground"}`}>{p}</button>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input aria-label="Lift / distance" value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} placeholder="Lift / distance" className={`flex-1 ${inputCls}`} />
        <input aria-label="Result" value={result} onChange={(e) => setResult(e.target.value.slice(0, 60))} placeholder="Result" className={`w-28 ${inputCls}`} />
        <Button type="button" aria-label="Add personal best" onClick={() => { if (name.trim() && result.trim()) { onChange([...value, { name: name.trim(), value: result.trim() }]); setName(""); setResult(""); } }}><Plus className="h-4 w-4" /></Button>
      </div>
    </Group>
  );
}
