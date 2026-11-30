import { createFileRoute, Link } from "@tanstack/react-router";
import { Pencil, Trash2, FileClock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader, pageHead } from "@/components/fir/PageHeader";
import { useFirStore } from "@/lib/fir-store";

export const Route = createFileRoute("/_app/drafts")({
  head: () => pageHead("FIR Drafts", "Incomplete FIRs saved for later."),
  component: Drafts,
});

function Drafts() {
  const { drafts, deleteDraft } = useFirStore();
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="FIR Drafts" subtitle="Incomplete reports you saved. Continue to finish and register them." />
      {drafts.length === 0 ? (
        <Card><CardContent className="flex flex-col items-center gap-3 p-10 text-center text-muted-foreground">
          <FileClock className="h-10 w-10" /><p>No drafts saved.</p>
          <Button asChild><Link to="/fir/new">Start a new FIR</Link></Button>
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {drafts.map((d) => (
            <Card key={d.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">{d.firNumber}</span>
                  <span className="text-xs text-muted-foreground">Saved {d.registeredOn}</span>
                </div>
                <div>
                  <p className="font-semibold">{d.complainant || "Unnamed complainant"}</p>
                  <p className="text-sm text-muted-foreground">{d.offenceType || "Offence not set"} · {d.location || "Location not set"}</p>
                </div>
                <p className="line-clamp-2 text-sm">{d.description || "No description yet."}</p>
                <div className="flex gap-2">
                  <Button asChild size="sm"><Link to="/fir/new" search={{ draft: d.id }}><Pencil className="h-4 w-4" />Continue</Link></Button>
                  <Button size="sm" variant="outline" onClick={() => { deleteDraft(d.id); toast.success("Draft deleted"); }}><Trash2 className="h-4 w-4" />Delete</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
