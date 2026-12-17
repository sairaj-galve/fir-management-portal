import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, FileText, FileUp, Languages, Mic, PenLine, Printer, Scale, Sparkles, Square, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { pageHead } from "@/components/fir/PageHeader";
import { useFirStore } from "@/lib/fir-store";
import { DEMO_OFFICER, LANGUAGES, OFFENCE_TYPES, OUTCOMES, type Complaint } from "@/lib/fir-data";
import { simulateSummary, simulateTranscript, simulateTranslate } from "@/components/fir/complaint-sim";
import { printComplaint } from "@/components/fir/print-complaint";

export const Route = createFileRoute("/_app/complaint/new")({
  validateSearch: (s: Record<string, unknown>): { ref?: string } => (typeof s["ref"] === "string" ? { ref: s["ref"] } : {}),
  head: () => pageHead("New Complaint", "Receive and record a voice or written complaint."),
  component: NewComplaintPage,
});

const STAGES = ["Complaint Method", "Record Complaint", "Review & Verification", "Police Assessment"];
const INCIDENT_TYPES = [...OFFENCE_TYPES.filter((t) => t !== "Other"), "Neighbour Dispute", "Lost Document", "Rent Dispute", "Other"];

type Draft = Omit<Complaint, "ref" | "receivedOn">;
const EMPTY: Draft = {
  mode: "Voice", language: "Marathi", complainant: "", phone: "", address: "", incidentType: "", incidentDate: "", location: "",
  original: "", translated: "", summary: "", station: DEMO_OFFICER.station, status: "Received", outcome: "", outcomeNotes: "",
  cognizable: "", informantVerified: false, informantSignature: "", assessedBy: DEMO_OFFICER.name, firNumber: "",
};

function NewComplaintPage() {
  const { ref } = Route.useSearch();
  const { loaded } = useFirStore();
  if (!loaded) return <p className="text-sm text-muted-foreground">Loading local complaint records…</p>;
  return <ComplaintFlow key={ref ?? "new"} resumeRef={ref} />;
}

function ComplaintFlow({ resumeRef }: { resumeRef: string | undefined }) {
  const { complaints, addComplaint, updateComplaint, assessComplaint } = useFirStore();
  const navigate = useNavigate();
  const resumed = complaints.find((c) => c.ref === resumeRef);
  const [stage, setStage] = useState(resumed ? 3 : 0);
  const [form, setForm] = useState<Draft>(() => (resumed ? { ...resumed, outcome: OUTCOMES.find((o) => o.label === resumed.outcome)?.value ?? "" } : EMPTY));
  const [savedRef, setSavedRef] = useState<string | undefined>(resumed?.ref);
  const [officerLang, setOfficerLang] = useState("English");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<{ ref: string; outcome: string } | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => { const n = { ...e }; delete n[k]; return n; }); };

  useEffect(() => { window.scrollTo({ top: 0 }); }, [stage]);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (stage === 1) {
      if (!form.original.trim()) e["original"] = form.mode === "Voice" ? "Record the statement or type the transcript" : "Upload a document or enter the complaint text";
      if (!form.complainant.trim()) e["complainant"] = "Required";
      if (!/^[6-9]\d{9}$/.test(form.phone.trim())) e["phone"] = "Enter a valid 10-digit mobile number";
      if (!form.incidentType) e["incidentType"] = "Required";
    }
    if (stage === 2) {
      if (!form.summary.trim()) e["summary"] = "Generate or write a summary";
      if (!form.informantVerified) e["informantVerified"] = "The informant must confirm the statement";
      if (!form.informantSignature.trim()) e["informantSignature"] = "Informant's signature (typed name) is required";
    }
    setErrors(e);
    if (Object.keys(e).length) toast.error("Please complete the required items.");
    return !Object.keys(e).length;
  };

  const next = () => {
    if (!validate()) return;
    if (stage === 2) {
      // The complaint enters History as soon as it is verified by the informant.
      if (savedRef) updateComplaint(savedRef, { ...form, status: "Under Assessment" });
      else { const c = addComplaint({ ...form, status: "Under Assessment" }); setSavedRef(c.ref); toast.success(`Complaint ${c.ref} recorded`); }
    }
    setStage((s) => s + 1);
  };

  const finalise = () => {
    const o = OUTCOMES.find((x) => x.value === form.outcome);
    const e: Record<string, string> = {};
    if (!o) e["outcome"] = "Select an outcome";
    if (!form.outcomeNotes.trim()) e["outcomeNotes"] = "Record the officer's reasoning";
    if (!officerConfirm) e["officerConfirm"] = "Confirm that this is your own assessment";
    setErrors(e);
    if (!o || Object.keys(e).length || !savedRef) { toast.error("Please complete the assessment."); return; }
    try {
      const draft = assessComplaint(savedRef, o.value, form.outcomeNotes, officerConfirm);
      if (draft) void navigate({ to: "/fir/new", search: { draft: draft.id } });
      else setDone({ ref: savedRef, outcome: o.label });
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not record the assessment."); }
  };
  const [officerConfirm, setOfficerConfirm] = useState(false);

  if (done) return (
    <div className="mx-auto max-w-2xl"><Card><CardContent className="flex flex-col items-center gap-4 p-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/15"><CheckCircle2 className="h-9 w-9 text-success" /></div>
      <h1 className="text-2xl font-bold text-primary">Complaint {done.ref} recorded</h1>
      <p className="text-sm text-muted-foreground">Outcome: <strong>{done.outcome}</strong>. It stays in History and does not become an FIR. Demo record only.</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild><Link to="/history">Open History</Link></Button>
        <Button asChild variant="outline"><Link to="/dashboard">Back to Dashboard</Link></Button>
      </div>
    </CardContent></Card></div>
  );

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-primary">New Complaint</h1>
          <p className="mt-1 text-sm text-muted-foreground">Receive and record the complaint first. The officer decides whether an FIR is registered.</p>
          {savedRef && <p className="mt-1 text-xs font-medium text-primary">Complaint reference: {savedRef}</p>}
        </div>
        <p className="text-sm font-semibold text-primary">Stage {stage + 1} of {STAGES.length}</p>
      </div>

      <ol className="grid grid-cols-4 gap-1 rounded-lg border bg-card p-4" aria-label="Complaint progress">
        {STAGES.map((s, i) => (
          <li key={s} className="flex flex-col items-center text-center">
            <span aria-current={i === stage ? "step" : undefined} className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold ${i === stage ? "border-primary bg-primary text-primary-foreground" : i < stage ? "border-success bg-success text-primary-foreground" : "border-border text-muted-foreground"}`}>
              {i < stage ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={`mt-1.5 text-xs ${i === stage ? "font-semibold text-primary" : "text-muted-foreground"}`}>{s}</span>
          </li>
        ))}
      </ol>

      <Card className="mt-5">
        <CardHeader className="border-b">
          <p className="text-xs font-semibold uppercase tracking-wider text-saffron">Stage {stage + 1}</p>
          <CardTitle className="font-serif text-lg text-primary">{STAGES[stage]}</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {stage === 0 && <MethodStep mode={form.mode} onPick={(m) => set("mode", m)} />}
          {stage === 1 && <RecordStep form={form} set={set} errors={errors} officerLang={officerLang} setOfficerLang={setOfficerLang} />}
          {stage === 2 && <ReviewStep form={form} set={set} errors={errors} officerLang={officerLang} complaintRef={savedRef} />}
          {stage === 3 && <AssessStep form={form} set={set} errors={errors} confirm={officerConfirm} setConfirm={setOfficerConfirm} />}
        </CardContent>
      </Card>

      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="outline" onClick={() => setStage((s) => Math.max(0, s - 1))} disabled={stage === 0}><ArrowLeft className="h-4 w-4" />Previous</Button>
        {stage < 3 ? <Button onClick={next}>{stage === 2 ? "Verify & Continue" : "Next"}<ArrowRight className="h-4 w-4" /></Button>
          : <Button onClick={finalise}><Scale className="h-4 w-4" />Record Assessment</Button>}
      </div>
    </div>
  );
}

type SP = { form: Draft; set: <K extends keyof Draft>(k: K, v: Draft[K]) => void; errors: Record<string, string> };
const Err = ({ m }: { m: string | undefined }) => (m ? <p className="text-xs text-destructive" role="alert">{m}</p> : null);

function MethodStep({ mode, onPick }: { mode: Draft["mode"]; onPick: (m: Draft["mode"]) => void }) {
  const opts = [
    { v: "Voice" as const, icon: Mic, t: "Voice Complaint", d: "Record the victim's verbal statement, convert it to text, translate and summarise." },
    { v: "Written" as const, icon: PenLine, t: "Written Complaint", d: "Upload a complaint document or type the complaint manually." },
  ];
  return (
    <div role="radiogroup" aria-label="Complaint method" className="grid gap-4 sm:grid-cols-2">
      {opts.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={mode === o.v} onClick={() => onPick(o.v)}
          className={`rounded-lg border-2 p-5 text-left transition-colors ${mode === o.v ? "border-primary bg-secondary" : "border-border hover:border-primary/40"}`}>
          <o.icon className="h-7 w-7 text-primary" />
          <p className="mt-3 font-semibold text-primary">{o.t}</p>
          <p className="mt-1 text-sm text-muted-foreground">{o.d}</p>
        </button>
      ))}
    </div>
  );
}

function LangSelect({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id}><SelectValue /></SelectTrigger>
        <SelectContent>{LANGUAGES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}

function RecordStep({ form, set, errors, officerLang, setOfficerLang }: SP & { officerLang: string; setOfficerLang: (v: string) => void }) {
  const [recording, setRecording] = useState(false);
  const [sec, setSec] = useState(0);
  const [busy, setBusy] = useState("");
  useEffect(() => { if (!recording) return; const t = setInterval(() => setSec((s) => s + 1), 1000); return () => clearInterval(t); }, [recording]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy("Extracting text…");
    if (!file.type.startsWith("text/") && !/\.(txt|md)$/i.test(file.name)) {
      setBusy("");
      toast.info("Text extraction is unavailable for this format. Enter the complaint text manually; no sample facts have been inserted.");
      return;
    }
    try { set("original", (await file.text()).trim()); set("translated", ""); set("summary", ""); toast.success(`Read ${file.name} locally`); }
    catch { toast.error("Could not read the document. Enter its text manually."); }
    finally { setBusy(""); }
  };

  const translate = () => {
    if (form.language === officerLang) { set("translated", ""); toast.info("Same language — no translation needed."); return; }
    set("translated", simulateTranslate(form.original, form.language, officerLang));
    toast.success(`Translated to ${officerLang} (simulated)`);
  };

  const mm = String(Math.floor(sec / 60)).padStart(2, "0"), ss = String(sec % 60).padStart(2, "0");
  return (
    <div className="space-y-6">
      <div className="flex gap-2 rounded-md border border-saffron/40 bg-accent p-3 text-xs text-accent-foreground">
        <ShieldAlert className="h-4 w-4 shrink-0" />Speech-to-text uses fictional sample text; translation and summaries are simulated. Text documents are read locally; other formats require manual entry. No audio or files leave this browser.
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LangSelect id="lang" label="Complainant's language" value={form.language} onChange={(v) => set("language", v)} />
        <LangSelect id="officerLang" label="Officer's preferred language" value={officerLang} onChange={setOfficerLang} />
      </div>

      {form.mode === "Voice" ? (
        <div className="space-y-3 rounded-lg border p-4">
          <h3 className="font-sans text-sm font-semibold">Voice statement</h3>
          <div className="flex flex-wrap items-center gap-4">
            {recording
              ? <Button variant="destructive" onClick={() => { setRecording(false); set("original", simulateTranscript(form.language)); set("translated", ""); toast.success("Transcription ready (simulated)"); }}><Square className="h-4 w-4" />Stop recording</Button>
              : <Button onClick={() => { setSec(0); setRecording(true); }}><Mic className="h-4 w-4" />Start recording</Button>}
            <span className="font-mono text-lg tabular-nums" aria-live="polite">{mm}:{ss}</span>
            {recording && <span className="flex items-center gap-1.5 text-xs text-destructive"><span className="h-2 w-2 animate-pulse rounded-full bg-destructive" />Recording in {form.language}</span>}
          </div>
        </div>
      ) : (
        <label htmlFor="doc" className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-primary/30 bg-secondary/40 p-6 text-center hover:bg-secondary">
          <FileUp className="h-7 w-7 text-primary" />
          <span className="font-medium text-primary">{busy || "Upload complaint document (.txt, .pdf, image)"}</span>
          <span className="text-xs text-muted-foreground">Or type the complaint in the box below.</span>
          <input id="doc" type="file" accept=".txt,.pdf,.doc,.docx,image/*" className="sr-only" onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="original">Original statement ({form.language}) <span className="text-destructive">*</span></Label>
          <Textarea id="original" rows={7} value={form.original} onChange={(e) => set("original", e.target.value)} aria-invalid={!!errors["original"]} />
          <Err m={errors["original"]} />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="translated">Translated statement ({officerLang})</Label>
            <Button size="sm" variant="secondary" onClick={translate} disabled={!form.original.trim()}><Languages className="h-4 w-4" />Translate</Button>
          </div>
          <Textarea id="translated" rows={7} value={form.translated} onChange={(e) => set("translated", e.target.value)} placeholder="Translation appears here. The original is kept unchanged." />
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">Informant & incident</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5"><Label htmlFor="complainant">Informant name <span className="text-destructive">*</span></Label><Input id="complainant" value={form.complainant} onChange={(e) => set("complainant", e.target.value)} aria-invalid={!!errors["complainant"]} /><Err m={errors["complainant"]} /></div>
          <div className="space-y-1.5"><Label htmlFor="phone">Mobile number <span className="text-destructive">*</span></Label><Input id="phone" inputMode="numeric" maxLength={10} value={form.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!errors["phone"]} /><Err m={errors["phone"]} /></div>
          <div className="space-y-1.5">
            <Label htmlFor="incidentType">Incident type <span className="text-destructive">*</span></Label>
            <Select value={form.incidentType} onValueChange={(v) => set("incidentType", v)}>
              <SelectTrigger id="incidentType" aria-invalid={!!errors["incidentType"]}><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>{INCIDENT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
            <Err m={errors["incidentType"]} />
          </div>
          <div className="space-y-1.5"><Label htmlFor="incidentDate">Date of incident</Label><Input id="incidentDate" type="date" value={form.incidentDate} onChange={(e) => set("incidentDate", e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="location">Place of occurrence</Label><Input id="location" value={form.location} onChange={(e) => set("location", e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="address">Informant address</Label><Input id="address" value={form.address} onChange={(e) => set("address", e.target.value)} /></div>
        </div>
      </div>
    </div>
  );
}

function ReviewStep({ form, set, errors, officerLang, complaintRef }: SP & { officerLang: string; complaintRef: string | undefined }) {
  const gen = () => { set("summary", simulateSummary(form.translated || form.original, form.incidentType, form.location, form.incidentDate)); toast.success("AI summary generated (simulated)"); };
  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-1.5"><Label htmlFor="r-original">Original statement ({form.language})</Label><Textarea id="r-original" rows={6} value={form.original} onChange={(e) => set("original", e.target.value)} /></div>
        <div className="space-y-1.5"><Label htmlFor="r-translated">Translated statement ({officerLang})</Label><Textarea id="r-translated" rows={6} value={form.translated} onChange={(e) => set("translated", e.target.value)} placeholder="No translation (same language)." /></div>
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="summary">AI-assisted complaint summary <span className="text-destructive">*</span></Label>
          <Button size="sm" variant="secondary" onClick={gen}><Sparkles className="h-4 w-4" />Generate summary</Button>
        </div>
        <Textarea id="summary" rows={4} value={form.summary} onChange={(e) => set("summary", e.target.value)} aria-invalid={!!errors["summary"]} placeholder="Generate a summary, then correct it as needed." />
        <Err m={errors["summary"]} />
      </div>

      <section className="rounded-lg border">
        <div className="flex items-center justify-between gap-2 border-b bg-muted/50 px-4 py-2.5">
          <h3 className="flex items-center gap-2 font-sans text-sm font-semibold text-primary"><FileText className="h-4 w-4" />Structured complaint document</h3>
          <Button size="sm" variant="outline" onClick={() => printComplaint({ ...form, ref: complaintRef ?? "(assigned on verification)", receivedOn: new Date().toISOString().slice(0, 10) })}><Printer className="h-4 w-4" />Print Complaint</Button>
        </div>
        <dl className="grid gap-3 p-4 text-sm sm:grid-cols-3">
          {([["Informant", form.complainant], ["Mobile", form.phone], ["Address", form.address], ["Incident type", form.incidentType], ["Date", form.incidentDate], ["Place", form.location], ["Mode", `${form.mode} (${form.language})`], ["Police station", form.station], ["Received by", DEMO_OFFICER.name]] as const).map(([k, v]) => (
            <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium">{v || "—"}</dd></div>
          ))}
        </dl>
      </section>

      <section className="space-y-3 rounded-lg border-2 border-saffron/50 bg-accent p-4">
        <h3 className="font-sans text-sm font-semibold text-accent-foreground">Informant verification & signature</h3>
        <label htmlFor="iv" className="flex cursor-pointer items-start gap-3 text-sm text-accent-foreground">
          <Checkbox id="iv" checked={form.informantVerified} onCheckedChange={(v) => set("informantVerified", v === true)} className="mt-0.5" />
          The statement was read over to the informant in their language, and they confirm it is correctly recorded.
        </label>
        <Err m={errors["informantVerified"]} />
        <div className="max-w-sm space-y-1.5">
          <Label htmlFor="sig">Informant signature (type full name to sign — demo)</Label>
          <Input id="sig" value={form.informantSignature} onChange={(e) => set("informantSignature", e.target.value)} className="font-serif italic" aria-invalid={!!errors["informantSignature"]} />
          <Err m={errors["informantSignature"]} />
        </div>
      </section>
    </div>
  );
}

function AssessStep({ form, set, errors, confirm, setConfirm }: SP & { confirm: boolean; setConfirm: (v: boolean) => void }) {
  return (
    <div className="space-y-5">
      <div className="rounded-lg border bg-muted/40 p-4 text-sm">
        <p className="text-xs text-muted-foreground">Complaint summary</p>
        <p className="mt-1">{form.summary}</p>
        <p className="mt-2 text-xs text-muted-foreground">Informant: {form.complainant} · Incident: {form.incidentType}</p>
      </div>
      <div className="flex gap-2 rounded-md border border-primary/20 bg-secondary p-3 text-xs text-secondary-foreground">
        <Scale className="h-4 w-4 shrink-0" />AI does not make legal decisions. The authorised officer must assess whether the information discloses a cognizable offence and choose the outcome.
      </div>
      <div className="space-y-2">
        <Label>Outcome of police assessment <span className="text-destructive">*</span></Label>
        <RadioGroup value={form.outcome} onValueChange={(v) => set("outcome", v)} className="grid gap-3 sm:grid-cols-2">
          {OUTCOMES.map((o) => (
            <label key={o.value} htmlFor={`o-${o.value}`} className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 ${form.outcome === o.value ? "border-primary bg-secondary" : "border-border"}`}>
              <RadioGroupItem id={`o-${o.value}`} value={o.value} className="mt-0.5" />
              <span className="text-sm font-medium">{o.label}</span>
            </label>
          ))}
        </RadioGroup>
        <Err m={errors["outcome"]} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="notes">Officer's reasoning / referral details <span className="text-destructive">*</span></Label>
        <Textarea id="notes" rows={3} value={form.outcomeNotes} onChange={(e) => set("outcomeNotes", e.target.value)} aria-invalid={!!errors["outcomeNotes"]} />
        <Err m={errors["outcomeNotes"]} />
      </div>
      <label htmlFor="oc" className="flex cursor-pointer items-start gap-3 rounded-lg border-2 border-saffron/50 bg-accent p-4 text-sm text-accent-foreground">
        <Checkbox id="oc" checked={confirm} onCheckedChange={(v) => setConfirm(v === true)} className="mt-0.5" />
        I, {DEMO_OFFICER.name} ({DEMO_OFFICER.rank}, Badge {DEMO_OFFICER.badge}), have personally assessed this complaint and take responsibility for this decision.
      </label>
      <Err m={errors["officerConfirm"]} />
    </div>
  );
}
