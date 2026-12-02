import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandInput, CommandList, CommandItem, CommandEmpty } from "@/components/ui/command";
import { COUNTRIES, countryName } from "@/lib/countries";
import { listProfileLocations } from "@/lib/profiles.functions";

export function CountryPicker({ label = "Country", value, onChange, codes, emptyLabel = "Not specified" }: { label?: string; value: string; onChange: (value: string) => void; codes?: string[]; emptyLabel?: string }) {
  const [open, setOpen] = useState(false);
  const options = codes ? COUNTRIES.filter(c => codes.includes(c.value)) : COUNTRIES;
  return <div className="min-w-0">
    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild><Button type="button" variant="outline" role="combobox" aria-label={label} aria-expanded={open} className="mt-1 w-full justify-between font-normal"><span className="truncate">{countryName(value) || emptyLabel}</span><ChevronsUpDown className="h-4 w-4 shrink-0" /></Button></PopoverTrigger>
      <PopoverContent align="start" className="w-[min(300px,calc(100vw-32px))] p-0">
        <Command><CommandInput placeholder="Search countries…" aria-label={`Search ${label.toLowerCase()}`} /><CommandList><CommandEmpty>No countries found.</CommandEmpty>
          {[{ value: "", label: emptyLabel }, ...options].map(c => <CommandItem key={c.value} value={c.label} onSelect={() => { onChange(c.value); setOpen(false); }}>{c.label}</CommandItem>)}
        </CommandList></Command>
      </PopoverContent>
    </Popover>
  </div>;
}

export function ProfileLocationFields({ city, countryCode, fromCountryCode, onChange }: { city: string; countryCode: string; fromCountryCode: string; onChange: (patch: { city?: string; country_code?: string; from_country_code?: string }) => void }) {
  const id = useId();
  const q = useQuery({ queryKey: ["profile-locations", "all"], queryFn: () => listProfileLocations({ data: { directory: false } }) });
  const cities = [...new Set((q.data ?? []).filter(p => !countryCode || p.country_code === countryCode).map(p => p.city).filter((c): c is string => !!c))].sort();
  return <>
    <label className="block min-w-0"><span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">City</span><input aria-label="City" list={id} value={city} maxLength={80} onChange={e => onChange({ city: e.target.value })} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 ring-ring/40" /><datalist id={id}>{cities.map(c => <option key={c} value={c} />)}</datalist></label>
    <CountryPicker value={countryCode} onChange={country_code => onChange({ country_code })} />
    <CountryPicker label="From" value={fromCountryCode} onChange={from_country_code => onChange({ from_country_code })} />
  </>;
}