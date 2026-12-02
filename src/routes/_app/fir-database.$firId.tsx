import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { pageHead } from "@/components/fir/PageHeader";
import { StatusBadge } from "@/components/fir/Emblem";
import { ProgressTracker } from "@/components/fir/ProgressTracker";
import { useCityFirs } from "@/components/fir/use-city-firs";

export const Route = createFileRoute("/_app/fir-database/$firId")({
  head: () => pageHead("FIR Record", "Detailed FIR record from the Pune City database (fictional)."),
  component: Detail,
});

function Detail() {
  const { firId } = Route.useParams();
  const f = useCityFirs().find((x) => x.firNumber === firId);
  const back = <Button variant="outline" asChild><Link to="/fir-database"><ArrowLeft className="h-4 w-4" />Back to FIR Database</Link></Button>;
  if (!f) return <div className="mx-auto max-w-3xl space-y-4"><p className="text-muted-foreground">FIR record {firId} was not found.</p>{back}</div>;
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {back}
      <Card>
        <CardHeader className="border-b">
          <p className="text-xs font-semibold uppercase tracking-wider text-saffron">Pune City FIR Database</p>
          <div className="flex flex-wrap items-center justify-between gap-2"><CardTitle className="font-serif text-xl text-primary">{f.firNumber}</CardTitle><StatusBadge status={f.status} /></div>
        </CardHeader>
        <CardContent className="space-y-5 pt-6">
          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            {([["Complainant", f.complainant], ["Offence type", f.offenceType], ["Sections", f.sections], ["Registration date", f.registeredOn], ["District", f.district],
              ["Police station", f.station], ["Place of occurrence", f.location], ["Investigating officer", f.officer], ["Investigation status", f.status]] as const).map(([k, v]) => (
              <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium">{v || "—"}</dd></div>))}
          </dl>
          <div className="text-sm"><p className="text-xs text-muted-foreground">Brief facts</p><p>{f.description}</p></div>
          <ProgressTracker status={f.status} />
          <p className="text-xs text-muted-foreground">Fictional record for a college project demo. Not connected to any real police database.</p>
        </CardContent>
      </Card>
    </div>
  );
}
