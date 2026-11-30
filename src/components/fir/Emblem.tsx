export function Emblem({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M24 3 6 9v13c0 11 7.6 19.8 18 23 10.4-3.2 18-12 18-23V9L24 3Z" className="fill-primary stroke-saffron" strokeWidth="2.5" />
      <circle cx="24" cy="22" r="8" fill="none" className="stroke-primary-foreground" strokeWidth="1.8" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        return <line key={i} x1={24} y1={22} x2={24 + 8 * Math.cos(a)} y2={22 + 8 * Math.sin(a)} className="stroke-primary-foreground" strokeWidth="0.9" />;
      })}
      <circle cx="24" cy="22" r="2" className="fill-saffron" />
    </svg>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Pending: "bg-warning/15 text-accent-foreground border-warning/40",
    "Under Investigation": "bg-secondary text-secondary-foreground border-primary/20",
    Completed: "bg-success/15 text-success border-success/30",
    Draft: "bg-muted text-muted-foreground border-border",
  };
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${map[status] ?? map["Draft"]}`}>{status}</span>;
}
