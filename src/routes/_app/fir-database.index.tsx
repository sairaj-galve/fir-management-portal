import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, pageHead } from "@/components/fir/PageHeader";
import { StatusBadge } from "@/components/fir/Emblem";
import { useCityFirs } from "@/components/fir/use-city-firs";

export const Route = createFileRoute("/_app/fir-database/")({
  head: () => pageHead("FIR Database – Pune City", "City-wide registered FIR records across fictional Pune City police stations."),
  component: CityDb,
});

function CityDb() {
  const all = useCityFirs();
  const [q, setQ] = useState(""); const [num, setNum] = useState(""); const [date, setDate] = useState("");
  const [district, setDistrict] = useState("all"); const [station, setStation] = useState("all");
  const [offence, setOffence] = useState("all"); const [status, setStatus] = useState("all");
  const uniq = (k: "district" | "station" | "offenceType") => Array.from(new Set(all.map((f) => f[k]))).sort();
  const stations = uniq("station");
  const t = q.toLowerCase();
  const list = all.filter((f) =>
    (!t || [f.complainant, f.firNumber, f.station, f.offenceType, f.location].some((v) => v.toLowerCase().includes(t))) &&
    f.firNumber.toLowerCase().includes(num.toLowerCase()) && (!date || f.registeredOn === date) &&
    (district === "all" || f.district === district) && (station === "all" || f.station === station) &&
    (offence === "all" || f.offenceType === offence) && (status === "all" || f.status === status));
  const sel = (label: string, v: string, on: (v: string) => void, items: string[]) => (
    <Select value={v} onValueChange={on}><SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent><SelectItem value="all">All — {label}</SelectItem>{items.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent></Select>
  );
  const reset = () => { setQ(""); setNum(""); setDate(""); setDistrict("all"); setStation("all"); setOffence("all"); setStatus("all"); };

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="FIR Database – Pune City" subtitle={`${all.length} registered FIRs across ${stations.length} police stations (fictional records, separate from your station's FIR Saved)`} />
      <Card><CardContent className="p-4">
        <div className="relative mb-3"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search FIR database" placeholder="Search complainant, FIR no., station, offence, place" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <Input aria-label="FIR number" placeholder="FIR number" value={num} onChange={(e) => setNum(e.target.value)} />
          {sel("District", district, setDistrict, uniq("district"))}
          {sel("Police Station", station, setStation, stations)}
          <Input aria-label="Registration date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          {sel("Offence Type", offence, setOffence, uniq("offenceType"))}
          {sel("Status", status, setStatus, ["Pending", "Under Investigation", "Completed"])}
        </div>
        <div className="mb-2 flex items-center justify-between text-sm text-muted-foreground"><span>{list.length} results</span><Button size="sm" variant="ghost" onClick={reset}>Clear filters</Button></div>
        <div className="overflow-x-auto"><Table>
          <TableHeader><TableRow><TableHead>FIR No.</TableHead><TableHead>Complainant</TableHead><TableHead>Offence</TableHead><TableHead>Registered</TableHead>
            <TableHead>District</TableHead><TableHead>Police Station</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
          <TableBody>
            {list.map((f) => (
              <TableRow key={f.firNumber}>
                <TableCell className="whitespace-nowrap font-medium">{f.firNumber}</TableCell><TableCell>{f.complainant}</TableCell><TableCell>{f.offenceType}</TableCell>
                <TableCell className="whitespace-nowrap">{f.registeredOn}</TableCell><TableCell className="whitespace-nowrap">{f.district}</TableCell>
                <TableCell className="min-w-44">{f.station}</TableCell><TableCell><StatusBadge status={f.status} /></TableCell>
                <TableCell className="text-right"><Button size="sm" variant="outline" asChild><Link to="/fir-database/$firId" params={{ firId: f.firNumber }} aria-label={`View ${f.firNumber}`}><Eye className="h-4 w-4" />View</Link></Button></TableCell>
              </TableRow>))}
            {list.length === 0 && <TableRow><TableCell colSpan={8} className="py-8 text-center text-muted-foreground">No records match your filters.</TableCell></TableRow>}
          </TableBody>
        </Table></div>
      </CardContent></Card>
    </div>
  );
}
