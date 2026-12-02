import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader, pageHead } from "@/components/fir/PageHeader";
import { useFirStore } from "@/lib/fir-store";
import type { Complaint, ComplaintStatus } from "@/lib/fir-data";
import { printComplaint } from "@/components/fir/print-complaint";

export const Route = createFileRoute("/_app/history")({
  head: () => pageHead("History", "All complaints received at this police station."),
  component: HistoryPage,
});

const STATUSES: ComplaintStatus[] = ["Received", "Under Assessment", "FIR Initiated", "FIR Registered", "Non-Cognizable", "Referred", "Closed"];

export function ComplaintBadge({ status }: { status: ComplaintStatus }) {
  const tone = status === "FIR Registered" ? "bg-success/15 text-success border-success/30"
    : status === "Under Assessment" || status === "FIR Initiated" || status === "Received" ? "bg-warning/15 text-accent-foreground border-warning/40"
    : "bg-secondary text-secondary-foreground border-primary/20";
  return <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${tone}`}>{status}</span>;
}

function HistoryPage() {
  const { complaints } = useFirStore();
  const [ref, setRef] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState<Complaint | null>(null);
  const types = Array.from(new Set(complaints.map((c) => c.incidentType))).sort();
  const list = complaints.filter((c) =>
    c.ref.toLowerCase().includes(ref.toLowerCase()) && c.complainant.toLowerCase().includes(name.toLowerCase()) &&
    (type === "all" || c.incidentType === type) && (status === "all" || c.status === status));

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="History" subtitle={`${complaints.length} complaints received — cognizable and non-cognizable (demo records)`}
        action={<Button asChild><Link to="/complaint/new">New Complaint</Link></Button>} />
      <Card><CardContent className="p-4">
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input aria-label="Complaint number" placeholder="Complaint no." className="pl-9" value={ref} onChange={(e) => setRef(e.target.value)} /></div>
          <Input aria-label="Complainant" placeholder="Complainant name" value={name} onChange={(e) => setName(e.target.value)} />
          <Select value={type} onValueChange={setType}><SelectTrigger aria-label="Incident type"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All incident types</SelectItem>{types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select>
          <Select value={status} onValueChange={setStatus}><SelectTrigger aria-label="Complaint status"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All statuses</SelectItem>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
        </div>
        <div className="overflow-x-auto"><Table>
          <TableHeader><TableRow>
            <TableHead>Complaint Ref.</TableHead><TableHead>Complainant</TableHead><TableHead>Received</TableHead><TableHead>Incident Type</TableHead>
            <TableHead>Police Station</TableHead><TableHead>Status</TableHead><TableHead>Final Outcome</TableHead><TableHead className="text-right">Action</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {list.map((c) => (
              <TableRow key={c.ref}>
                <TableCell className="whitespace-nowrap font-medium">{c.ref}</TableCell>
                <TableCell>{c.complainant}</TableCell>
                <TableCell className="whitespace-nowrap">{c.receivedOn}</TableCell>
                <TableCell>{c.incidentType}</TableCell>
                <TableCell className="min-w-40">{c.station}</TableCell>
                <TableCell><ComplaintBadge status={c.status} /></TableCell>
                <TableCell className="min-w-44 text-sm">{c.outcome || "Awaiting assessment"}{c.firNumber && <span className="block text-xs text-muted-foreground">{c.firNumber}</span>}</TableCell>
                <TableCell className="text-right"><Button size="sm" variant="outline" onClick={() => setOpen(c)} aria-label={`View ${c.ref}`}><Eye className="h-4 w-4" />View</Button></TableCell>
              </TableRow>
            ))}
            {list.length === 0 && <TableRow><TableCell colSpan={8} className="py-8 text-center text-muted-foreground">No complaints match your filters.</TableCell></TableRow>}
          </TableBody>
        </Table></div>
      </CardContent></Card>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {open && (<>
            <DialogHeader><DialogTitle className="font-serif text-primary">{open.ref}</DialogTitle></DialogHeader>
            <div className="flex flex-wrap items-center gap-2"><ComplaintBadge status={open.status} /><span className="text-xs text-muted-foreground">{open.mode} complaint · {open.language}</span></div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {([["Informant", open.complainant], ["Mobile", open.phone], ["Address", open.address], ["Incident type", open.incidentType], ["Incident date", open.incidentDate],
                ["Place", open.location], ["Received on", open.receivedOn], ["Police station", open.station], ["Cognizable", open.cognizable || "—"], ["Assessed by", open.assessedBy],
                ["Outcome", open.outcome || "Awaiting assessment"], ["FIR number", open.firNumber || "—"]] as const).map(([k, v]) => (
                <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium">{v || "—"}</dd></div>))}
            </dl>
            {[["Original statement", open.original], ["Translated statement", open.translated], ["Summary", open.summary], ["Officer notes", open.outcomeNotes]].filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="text-sm"><p className="text-xs text-muted-foreground">{k}</p><p className="whitespace-pre-line">{v}</p></div>))}
            <div className="flex flex-wrap gap-2 border-t pt-4">
              <Button size="sm" variant="outline" onClick={() => printComplaint(open)}>Print Complaint</Button>
              {open.status === "Under Assessment" && <Button size="sm" asChild><Link to="/complaint/new" search={{ ref: open.ref }}>Continue assessment</Link></Button>}
              {open.status === "FIR Initiated" && <Button size="sm" asChild><Link to="/fir/new" search={{ complaint: open.ref }}>Continue FIR registration</Link></Button>}
            </div>
          </>)}
        </DialogContent>
      </Dialog>
    </div>
  );
}
