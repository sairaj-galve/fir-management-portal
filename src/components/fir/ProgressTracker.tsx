import { Check } from "lucide-react";

const STAGES = ["Registered", "Pending", "Under Investigation", "Completed"];

export function ProgressTracker({ status }: { status: string }) {
  const idx = Math.max(1, STAGES.indexOf(status));
  return (
    <ol aria-label="Case progress" className="mt-2 grid grid-cols-4 gap-1 rounded-lg border bg-muted/40 p-3">
      {STAGES.map((s, i) => {
        const done = i <= idx;
        return (
          <li key={s} className="flex flex-col items-center text-center">
            <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${done ? "bg-success text-primary-foreground" : "border bg-background text-muted-foreground"}`}>
              {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={`mt-1 text-xs ${i === idx ? "font-semibold text-primary" : "text-muted-foreground"}`}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}
