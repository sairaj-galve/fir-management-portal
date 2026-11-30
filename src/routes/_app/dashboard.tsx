import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Clock, CheckCircle2, FileClock, FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader, pageHead } from "@/components/fir/PageHeader";
import { StatusBadge } from "@/components/fir/Emblem";
import { useFirStore } from "@/lib/fir-store";
import { DEMO_OFFICER, HISTORICAL, MONTHLY } from "@/lib/fir-data";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => pageHead("Dashboard", "Overview of FIR statistics for your police station."),
  component: Dashboard,
});

function Dashboard() {
  const { firs, drafts } = useFirStore();
  const pending = HISTORICAL.pending + firs.filter((f) => f.status !== "Completed").length;
  const completed = HISTORICAL.completed + firs.filter((f) => f.status === "Completed").length;
  const total = HISTORICAL.total + firs.length;
  const stats = [
    { label: "Total FIRs", value: total, icon: FileText, tone: "bg-primary text-primary-foreground" },
    { label: "Pending FIRs", value: pending, icon: Clock, tone: "bg-saffron text-saffron-foreground" },
    { label: "Completed FIRs", value: completed, icon: CheckCircle2, tone: "bg-success text-primary-foreground" },
    { label: "Saved Drafts", value: drafts.length, icon: FileClock, tone: "bg-secondary text-secondary-foreground" },
  ];
  const max = Math.max(...MONTHLY.map((m) => m.registered));

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={`Welcome, ${DEMO_OFFICER.name}`}
        subtitle={`${DEMO_OFFICER.station} · ${DEMO_OFFICER.district}`}
        action={<Button asChild><Link to="/fir/new"><FilePlus2 className="h-4 w-4" />Register New FIR</Link></Button>}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${s.tone}`}><s.icon className="h-6 w-6" /></div>
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold">{s.value.toLocaleString("en-IN")}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">FIRs per month (2026)</CardTitle></CardHeader>
          <CardContent>
            <div className="flex h-48 items-end gap-3">
              {MONTHLY.map((m) => (
                <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                  <div className="flex h-40 w-full items-end gap-1">
                    <div className="flex-1 rounded-t bg-primary" style={{ height: `${(m.registered / max) * 100}%` }} title={`${m.registered} registered`} />
                    <div className="flex-1 rounded-t bg-saffron" style={{ height: `${(m.completed / max) * 100}%` }} title={`${m.completed} completed`} />
                  </div>
                  <span className="text-xs text-muted-foreground">{m.month}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-primary" />Registered</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-saffron" />Completed</span>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Recent FIRs</CardTitle>
            <Link to="/history" className="text-sm font-medium text-primary underline-offset-4 hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {firs.slice(0, 5).map((f) => (
              <div key={f.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md border p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{f.firNumber} · {f.offenceType}</p>
                  <p className="truncate text-xs text-muted-foreground">{f.complainant} · {f.registeredOn}</p>
                </div>
                <StatusBadge status={f.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
