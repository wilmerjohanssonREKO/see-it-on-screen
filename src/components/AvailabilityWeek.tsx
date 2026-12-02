import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { DAY_MAX, DAY_MIN, WEEKDAYS, fmtTime, type DaySlot } from "@/lib/availability";

export function AvailabilityWeek({ value, onChange }: { value: DaySlot[]; onChange: (v: DaySlot[]) => void }) {
  const set = (i: number, patch: Partial<DaySlot>) => onChange(value.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  return (
    <div className="grid gap-3">
      {value.map((d, i) => (
        <div key={WEEKDAYS[i]} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[4.5rem_minmax(0,1fr)_7rem]">
          <label className="flex items-center gap-2 text-sm font-medium">
            <Checkbox checked={d.on} onCheckedChange={(v) => set(i, { on: v === true })} />
            {WEEKDAYS[i]}
          </label>
          <Slider
            min={DAY_MIN} max={DAY_MAX} step={30} minStepsBetweenThumbs={1}
            value={[d.from, d.to]} disabled={!d.on}
            thumbLabels={[`${WEEKDAYS[i]} från`, `${WEEKDAYS[i]} till`]}
            onValueChange={([from = d.from, to = d.to]) => set(i, { from, to })}
          />
          <span className="col-start-2 text-sm tabular-nums text-muted-foreground sm:col-start-auto sm:text-right">
            {d.on ? `${fmtTime(d.from)}–${fmtTime(d.to)}` : "Ej tillgänglig"}
          </span>
        </div>
      ))}
    </div>
  );
}
