import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Trash2, FileClock, Eye, Play } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Fir } from "@/lib/fir-data";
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
  const [view, setView] = useState<Fir | null>(null);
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
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm"><Link to="/fir/new" search={{ draft: d.id }}><Play className="h-4 w-4" />Resume FIR Registration</Link></Button>
                  <Button asChild size="sm" variant="secondary"><Link to="/fir/new" search={{ draft: d.id }}><Pencil className="h-4 w-4" />Edit Draft</Link></Button>
                  <Button size="sm" variant="outline" onClick={() => setView(d)}><Eye className="h-4 w-4" />View Details</Button>
                  <Button size="sm" variant="outline" onClick={() => { deleteDraft(d.id); toast.success("Draft deleted"); }}><Trash2 className="h-4 w-4" />Delete Draft</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {view && (<>
            <DialogHeader><DialogTitle className="font-serif text-primary">{view.firNumber}</DialogTitle></DialogHeader>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {([["FIR type", view.extra?.firType ?? ""], ["Linked complaint", view.extra?.complaintRef ?? ""], ["Complainant", view.complainant], ["Mobile", view.phone],
                ["Address", view.address], ["Offence", view.offenceType], ["Sections", view.sections], ["Incident date", view.incidentDate], ["Place", view.location],
                ["Accused", view.accused], ["Witnesses", String(view.extra?.witnesses.length ?? 0)], ["Evidence files", String(view.extra?.evidenceFiles.length ?? 0)], ["Last saved", view.registeredOn]] as const).map(([k, v]) => (
                <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium">{v || "—"}</dd></div>))}
            </dl>
            {[["Description", view.description], ["Statement", view.extra?.statement ?? ""]].filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="text-sm"><p className="text-xs text-muted-foreground">{k}</p><p className="whitespace-pre-line">{v}</p></div>))}
          </>)}
        </DialogContent>
      </Dialog>
    </div>
  );
}
