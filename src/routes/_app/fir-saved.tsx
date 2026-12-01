import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Eye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader, pageHead } from "@/components/fir/PageHeader";
import { StatusBadge } from "@/components/fir/Emblem";
import { useFirStore } from "@/lib/fir-store";
import { DEMO_OFFICER, type Fir, type FirStatus } from "@/lib/fir-data";
import { ProgressTracker } from "@/components/fir/ProgressTracker";

export const Route = createFileRoute("/_app/fir-saved")({
  head: () => pageHead("FIR Saved", "Registered FIRs of this police station."),
  component: HistoryPage,
});

const STATUSES: FirStatus[] = ["Pending", "Under Investigation", "Completed"];

function HistoryPage() {
  const { firs, setStatus } = useFirStore();
  const [q, setQ] = useState("");
  const [status, setFilter] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const open: Fir | undefined = firs.find((f) => f.id === openId);
  const term = q.toLowerCase();
  const list = firs.filter((f) =>
    (status === "all" || f.status === status) &&
    [f.firNumber, f.complainant, f.offenceType, f.location].some((v) => v.toLowerCase().includes(term)));

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="FIR Saved" subtitle={`${firs.length} FIRs registered at this station (demo records)`} />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilter(status === s ? "all" : s)} aria-pressed={status === s}
            className={`rounded-lg border bg-card p-4 text-left transition-colors ${status === s ? "border-primary ring-2 ring-primary/20" : "hover:border-primary/40"}`}>
            <p className="text-sm text-muted-foreground">{s}</p>
            <p className="text-2xl font-bold text-primary">{firs.filter((f) => f.status === s).length}</p>
          </button>
        ))}
      </div>
      <Card>
        <CardContent className="p-4">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input aria-label="Search FIRs" placeholder="Search by FIR no., complainant, offence, place" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <Select value={status} onValueChange={setFilter}>
              <SelectTrigger className="sm:w-52" aria-label="Filter by status"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                <TableHead>FIR No.</TableHead><TableHead>Complainant</TableHead><TableHead>Offence</TableHead>
                <TableHead>Registered</TableHead><TableHead>Police Station</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {list.map((f) => (
                  <TableRow key={f.id}>
                    <TableCell className="font-medium whitespace-nowrap">{f.firNumber}</TableCell>
                    <TableCell>{f.complainant}</TableCell>
                    <TableCell>{f.offenceType}</TableCell>
                    <TableCell className="whitespace-nowrap">{f.registeredOn}</TableCell>
                    <TableCell className="whitespace-nowrap">{DEMO_OFFICER.station}</TableCell>
                    <TableCell><StatusBadge status={f.status} /></TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => setOpenId(f.id)} aria-label={`View ${f.firNumber}`}><Eye className="h-4 w-4" />View</Button>
                    </TableCell>
                  </TableRow>
                ))}
                {list.length === 0 && <TableRow><TableCell colSpan={7} className="py-8 text-center text-muted-foreground">No FIRs match your search.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-w-2xl">
          {open && (<>
            <DialogHeader><DialogTitle className="font-serif text-primary">{open.firNumber}</DialogTitle></DialogHeader>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {([["Complainant", open.complainant], ["Mobile", open.phone], ["Address", open.address], ["Offence", open.offenceType],
                ["Sections", open.sections || "—"], ["Incident date", open.incidentDate], ["Place", open.location], ["Accused", open.accused || "—"],
                ["Registered on", open.registeredOn], ["Officer", open.officer], ["Police station", DEMO_OFFICER.station], ["Complaint ref.", open.extra?.complaintRef || "—"]] as const).map(([k, v]) => (
                <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
              <div className="sm:col-span-2"><dt className="text-xs text-muted-foreground">Description</dt><dd>{open.description}</dd></div>
            </dl>
            <ProgressTracker status={open.status} />
            <div className="mt-2 flex flex-wrap items-center gap-3 border-t pt-4">
              <span className="text-sm text-muted-foreground">Update status:</span>
              <Select value={open.status} onValueChange={(v) => { setStatus(open.id, v as FirStatus); toast.success(`Status updated to ${v}`); }}>
                <SelectTrigger className="w-56" aria-label="Update status"><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </>)}
        </DialogContent>
      </Dialog>
    </div>
  );
}
