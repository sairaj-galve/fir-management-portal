import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, FileUp, Mic, Pencil, Plus, Save, Send, Sparkles, Square, Trash2, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFirStore } from "@/lib/fir-store";
import { DEMO_OFFICER, OFFENCE_TYPES, type Fir, type FirExtra } from "@/lib/fir-data";

export const STEPS = [
  "FIR Type",
  "Complainant",
  "Incident",
  "Accused & Witness",
  "Evidence",
  "Statement & AI",
  "Review",
] as const;

export interface WizardForm extends FirExtra {
  complainant: string;
  phone: string;
  address: string;
  offenceType: string;
  sections: string;
  incidentDate: string;
  location: string;
  description: string;
  accused: string;
}

const EMPTY: WizardForm = {
  firType: "", jurisdiction: "", complainant: "", phone: "", gender: "", age: "", address: "", idType: "", idNumber: "",
  offenceType: "", sections: "", incidentDate: "", incidentTime: "", location: "", description: "",
  accused: "", accusedDescription: "", witnesses: [], evidenceFiles: [], evidenceNotes: "", statement: "", aiSummary: "", complaintRef: "",
};

type Errors = Partial<Record<keyof WizardForm, string>>;

// Mandatory-field rules per step (0-based index). Returns field -> message.
export function validateStep(step: number, f: WizardForm): Errors {
  const e: Errors = {};
  const req = (k: keyof WizardForm, msg = "This field is required") => {
    const v = f[k];
    if (typeof v === "string" && !v.trim()) e[k] = msg;
  };
  if (step === 0) {
    req("firType", "Select an FIR type");
    if (f.firType === "Zero FIR") req("jurisdiction", "Enter the police station with jurisdiction");
  }
  if (step === 1) {
    req("complainant");
    req("address");
    if (!/^[6-9]\d{9}$/.test(f.phone.trim())) e.phone = "Enter a valid 10-digit mobile number";
    if (f.age && (!/^\d+$/.test(f.age) || Number(f.age) < 1 || Number(f.age) > 120)) e.age = "Enter a valid age";
  }
  if (step === 2) {
    req("offenceType", "Select an offence type");
    req("incidentDate");
    req("location");
    if (f.description.trim().length < 20) e.description = "Describe the incident in at least 20 characters";
    if (f.incidentDate && f.incidentDate > new Date().toISOString().slice(0, 10)) e.incidentDate = "Date cannot be in the future";
  }
  if (step === 5) {
    if (f.statement.trim().length < 20) e.statement = "Record or type the complainant's statement (at least 20 characters)";
  }
  return e;
}

function fromFir(d: Fir): WizardForm {
  return {
    ...EMPTY, ...(d.extra ?? {}),
    complainant: d.complainant, phone: d.phone, address: d.address, offenceType: d.offenceType, sections: d.sections,
    incidentDate: d.incidentDate, location: d.location, description: d.description, accused: d.accused,
  };
}

function toRecord(f: WizardForm) {
  const { complainant, phone, address, offenceType, sections, incidentDate, location, description, accused, ...extra } = f;
  return { complainant, phone, address, offenceType, sections, incidentDate, location, description, accused, officer: DEMO_OFFICER.name, extra };
}

const SIM_TRANSCRIPT: Record<string, string> = {
  "Cyber Fraud": "I received a call from a person claiming to be from my bank. He said my KYC was pending and asked for the OTP. After I shared it, money was debited from my account in two transactions.",
  "Vehicle Theft": "I parked my two-wheeler outside the building in the evening. When I came back after about two hours, the vehicle was missing. I searched nearby but could not find it.",
  "Chain Snatching": "I was standing at the bus stop when two men on a motorcycle came from behind. The pillion rider pulled my gold chain and they drove away quickly towards the main road.",
};
const DEFAULT_TRANSCRIPT = "I want to report an incident that happened near my residence. I noticed the problem and immediately informed my family. I request the police to take necessary action in this matter.";

export function FirWizard({ draftId, complaintRef }: { draftId?: string; complaintRef?: string }) {
  const { drafts, saveDraft, registerFir, complaints } = useFirStore();
  const existing = drafts.find((d) => d.id === draftId);
  const complaint = complaints.find((c) => c.ref === complaintRef);
  const [form, setForm] = useState<WizardForm>(() => {
    if (existing) return fromFir(existing);
    if (complaint) {
      // Pre-fill from the officer-verified complaint record.
      return {
        ...EMPTY, complaintRef: complaint.ref, complainant: complaint.complainant, phone: complaint.phone, address: complaint.address,
        offenceType: OFFENCE_TYPES.includes(complaint.incidentType) ? complaint.incidentType : "", incidentDate: complaint.incidentDate,
        location: complaint.location, description: complaint.summary,
        statement: complaint.translated || complaint.original, aiSummary: complaint.summary,
      };
    }
    return EMPTY;
  });
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [verified, setVerified] = useState(false);
  const [currentDraftId, setCurrentDraftId] = useState(existing?.id);
  const [submitted, setSubmitted] = useState<Fir | null>(null);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => { top.current?.scrollIntoView({ block: "start" }); }, [step]);

  const set = <K extends keyof WizardForm>(k: K, v: WizardForm[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => { const n = { ...e }; delete n[k]; return n; });
  };

  const next = () => {
    const e = validateStep(step, form);
    setErrors(e);
    if (Object.keys(e).length) { toast.error("Please complete the mandatory fields to continue."); return; }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const prev = () => { setErrors({}); setStep((s) => Math.max(0, s - 1)); };
  const goTo = (i: number) => { setErrors({}); setStep(i); };

  const draft = () => {
    const d = saveDraft(toRecord(form), currentDraftId);
    setCurrentDraftId(d.id);
    toast.success(`Saved as ${d.firNumber}`, { description: "Resume it anytime from FIR Drafts." });
  };

  const submit = () => {
    for (let i = 0; i < STEPS.length - 1; i++) {
      const e = validateStep(i, form);
      if (Object.keys(e).length) { setErrors(e); setStep(i); toast.error(`Step ${i + 1} has missing information.`); return; }
    }
    if (!verified) { toast.error("Please confirm the officer verification."); return; }
    setSubmitted(registerFir(toRecord(form), currentDraftId));
  };

  if (submitted) return <Confirmation fir={submitted} />;

  const pct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="mx-auto max-w-5xl" ref={top}>
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-primary">{existing ? `Continue ${existing.firNumber}` : "Register New FIR"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Fields marked * are mandatory. Demo only — data stays in this browser.</p>
          {form.complaintRef && <p className="mt-1 text-xs font-medium text-primary">Linked complaint: {form.complaintRef}</p>}
        </div>
        <p className="text-sm font-semibold text-primary">Step {step + 1} of {STEPS.length} · {pct}% complete</p>
      </div>

      <Stepper step={step} onJump={(i) => i < step && goTo(i)} />

      <Card className="mt-5">
        <CardHeader className="border-b">
          <p className="text-xs font-semibold uppercase tracking-wider text-saffron">Step {step + 1}</p>
          <CardTitle className="font-serif text-lg text-primary">{STEP_TITLES[step]}</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {step === 0 && <StepType form={form} set={set} errors={errors} />}
          {step === 1 && <StepComplainant form={form} set={set} errors={errors} />}
          {step === 2 && <StepIncident form={form} set={set} errors={errors} />}
          {step === 3 && <StepAccused form={form} set={set} />}
          {step === 4 && <StepEvidence form={form} set={set} />}
          {step === 5 && <StepStatement form={form} set={set} errors={errors} />}
          {step === 6 && <StepReview form={form} onEdit={goTo} verified={verified} setVerified={setVerified} />}
        </CardContent>
      </Card>

      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="outline" onClick={prev} disabled={step === 0}><ArrowLeft className="h-4 w-4" />Previous</Button>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button variant="secondary" onClick={draft}><Save className="h-4 w-4" />Save as Draft</Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={next}>Next<ArrowRight className="h-4 w-4" /></Button>
          ) : (
            <Button onClick={submit} disabled={!verified}><Send className="h-4 w-4" />Submit FIR</Button>
          )}
        </div>
      </div>
    </div>
  );
}

const STEP_TITLES = [
  "FIR Type Selection", "Complainant Details", "Incident Details", "Accused and Witness Details",
  "Evidence and Document Upload", "Statement and AI Assistance", "Review and Verification",
];

function Stepper({ step, onJump }: { step: number; onJump: (i: number) => void }) {
  return (
    <nav aria-label="Registration progress" className="rounded-lg border bg-card p-4">
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-saffron transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
      </div>
      <ol className="grid grid-cols-7 gap-1">
        {STEPS.map((label, i) => {
          const done = i < step, current = i === step;
          return (
            <li key={label} className="flex flex-col items-center text-center">
              <button
                type="button"
                onClick={() => onJump(i)}
                disabled={!done}
                aria-current={current ? "step" : undefined}
                aria-label={`Step ${i + 1}: ${label}${done ? " (completed)" : ""}`}
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors ${
                  current ? "border-primary bg-primary text-primary-foreground"
                  : done ? "border-success bg-success text-primary-foreground hover:opacity-90"
                  : "border-border bg-background text-muted-foreground"}`}
              >
                {done ? <Check className="h-4 w-4" /> : i + 1}
              </button>
              <span className={`mt-1.5 hidden text-xs leading-tight md:block ${current ? "font-semibold text-primary" : "text-muted-foreground"}`}>{label}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-center text-xs font-medium text-primary md:hidden">{STEPS[step]}</p>
    </nav>
  );
}

type StepProps = { form: WizardForm; set: <K extends keyof WizardForm>(k: K, v: WizardForm[K]) => void; errors?: Errors };

function Field({ id, label, required, error, children }: { id: string; label: string; required?: boolean; error?: string | undefined; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}{required && <span className="text-destructive"> *</span>}</Label>
      {children}
      {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
    </div>
  );
}

function TextField({ k, label, form, set, errors, required, ...rest }: StepProps & { k: keyof WizardForm; label: string; required?: boolean } & Omit<React.ComponentProps<typeof Input>, "form">) {
  return (
    <Field id={k} label={label} required={!!required} error={errors?.[k]}>
      <Input id={k} value={String(form[k])} onChange={(e) => set(k, e.target.value as never)} aria-invalid={!!errors?.[k]} {...rest} />
    </Field>
  );
}

function SelectField({ k, label, options, form, set, errors, required }: StepProps & { k: keyof WizardForm; label: string; options: string[]; required?: boolean }) {
  return (
    <Field id={k} label={label} required={!!required} error={errors?.[k]}>
      <Select value={String(form[k])} onValueChange={(v) => set(k, v as never)}>
        <SelectTrigger id={k} aria-invalid={!!errors?.[k]}><SelectValue placeholder="Select" /></SelectTrigger>
        <SelectContent>{options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
      </Select>
    </Field>
  );
}

function StepType(p: StepProps) {
  const opts = [
    { v: "Normal FIR" as const, d: "The offence occurred within this police station's jurisdiction." },
    { v: "Zero FIR" as const, d: "Register here regardless of jurisdiction and transfer to the concerned police station." },
  ];
  return (
    <div className="space-y-5">
      <div role="radiogroup" aria-label="FIR type" className="grid gap-4 sm:grid-cols-2">
        {opts.map((o) => {
          const sel = p.form.firType === o.v;
          return (
            <button key={o.v} type="button" role="radio" aria-checked={sel} onClick={() => p.set("firType", o.v)}
              className={`rounded-lg border-2 p-5 text-left transition-colors ${sel ? "border-primary bg-secondary" : "border-border hover:border-primary/40"}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-primary">{o.v}</span>
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${sel ? "border-primary bg-primary" : "border-border"}`}>
                  {sel && <Check className="h-3 w-3 text-primary-foreground" />}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{o.d}</p>
            </button>
          );
        })}
      </div>
      {p.errors?.firType && <p className="text-xs text-destructive" role="alert">{p.errors.firType}</p>}
      {p.form.firType === "Zero FIR" && (
        <div className="max-w-md"><TextField {...p} k="jurisdiction" label="Police station with jurisdiction" required placeholder="e.g. Hadapsar Police Station" /></div>
      )}
    </div>
  );
}

function StepComplainant(p: StepProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField {...p} k="complainant" label="Full name" required />
      <TextField {...p} k="phone" label="Mobile number" required inputMode="numeric" maxLength={10} placeholder="10-digit number" />
      <SelectField {...p} k="gender" label="Gender" options={["Female", "Male", "Other", "Prefer not to say"]} />
      <TextField {...p} k="age" label="Age" inputMode="numeric" maxLength={3} />
      <SelectField {...p} k="idType" label="ID proof type" options={["Aadhaar (masked)", "Voter ID", "Driving Licence", "PAN Card", "Passport"]} />
      <TextField {...p} k="idNumber" label="ID number (last 4 digits only)" maxLength={4} />
      <div className="sm:col-span-2"><TextField {...p} k="address" label="Residential address" required /></div>
    </div>
  );
}

function StepIncident(p: StepProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SelectField {...p} k="offenceType" label="Offence type" options={OFFENCE_TYPES} required />
      <TextField {...p} k="sections" label="Applicable sections (BNS / Act)" placeholder="e.g. BNS 303(2)" />
      <TextField {...p} k="incidentDate" label="Date of incident" type="date" required />
      <TextField {...p} k="incidentTime" label="Approximate time" type="time" />
      <div className="sm:col-span-2"><TextField {...p} k="location" label="Place of occurrence" required /></div>
      <div className="sm:col-span-2">
        <Field id="description" label="Brief description of incident" required error={p.errors?.description}>
          <Textarea id="description" rows={5} value={p.form.description} onChange={(e) => p.set("description", e.target.value)} aria-invalid={!!p.errors?.description} />
        </Field>
        <p className="mt-1 text-xs text-muted-foreground">{p.form.description.trim().length} characters</p>
      </div>
    </div>
  );
}

function StepAccused(p: StepProps) {
  const { form, set } = p;
  const update = (i: number, k: "name" | "phone", v: string) => set("witnesses", form.witnesses.map((w, j) => (j === i ? { ...w, [k]: v } : w)));
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">Accused / suspect</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField {...p} k="accused" label="Name (or 'Unknown')" />
          <TextField {...p} k="accusedDescription" label="Identifying marks / description" />
        </div>
      </div>
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">Witnesses</h3>
          <Button size="sm" variant="outline" onClick={() => set("witnesses", [...form.witnesses, { name: "", phone: "" }])}><Plus className="h-4 w-4" />Add witness</Button>
        </div>
        {form.witnesses.length === 0 && <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">No witnesses added. This step is optional.</p>}
        <div className="space-y-3">
          {form.witnesses.map((w, i) => (
            <div key={i} className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <div className="space-y-1.5"><Label htmlFor={`w-name-${i}`}>Witness {i + 1} name</Label><Input id={`w-name-${i}`} value={w.name} onChange={(e) => update(i, "name", e.target.value)} /></div>
              <div className="space-y-1.5"><Label htmlFor={`w-phone-${i}`}>Contact</Label><Input id={`w-phone-${i}`} value={w.phone} onChange={(e) => update(i, "phone", e.target.value)} /></div>
              <Button size="icon" variant="ghost" aria-label={`Remove witness ${i + 1}`} onClick={() => set("witnesses", form.witnesses.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StepEvidence(p: StepProps) {
  const { form, set } = p;
  const onFiles = (list: FileList | null) => {
    if (!list) return;
    // Only names and sizes are kept; files never leave the browser in this demo.
    set("evidenceFiles", [...form.evidenceFiles, ...Array.from(list).map((f) => ({ name: f.name, size: f.size }))]);
  };
  return (
    <div className="space-y-5">
      <label htmlFor="evidence" className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-primary/30 bg-secondary/40 p-8 text-center hover:bg-secondary">
        <FileUp className="h-8 w-8 text-primary" />
        <span className="font-medium text-primary">Click to attach photos, videos or documents</span>
        <span className="text-xs text-muted-foreground">Demo upload — only file names are recorded, nothing is sent anywhere.</span>
        <input id="evidence" type="file" multiple className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
      </label>
      {form.evidenceFiles.length > 0 && (
        <ul className="divide-y rounded-md border">
          {form.evidenceFiles.map((f, i) => (
            <li key={`${f.name}-${i}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3 text-sm">
              <span className="min-w-0 truncate">{f.name} <span className="text-muted-foreground">· {(f.size / 1024).toFixed(1)} KB</span></span>
              <Button size="icon" variant="ghost" aria-label={`Remove ${f.name}`} onClick={() => set("evidenceFiles", form.evidenceFiles.filter((_, j) => j !== i))}><X className="h-4 w-4" /></Button>
            </li>
          ))}
        </ul>
      )}
      <Field id="evidenceNotes" label="Evidence notes (seized items, CCTV locations, etc.)">
        <Textarea id="evidenceNotes" rows={3} value={form.evidenceNotes} onChange={(e) => set("evidenceNotes", e.target.value)} />
      </Field>
    </div>
  );
}

function StepStatement(p: StepProps) {
  const { form, set, errors } = p;
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [preview, setPreview] = useState("");
  const [summarising, setSummarising] = useState(false);

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  const stop = () => {
    setRecording(false);
    const text = SIM_TRANSCRIPT[form.offenceType] ?? DEFAULT_TRANSCRIPT;
    setPreview(text);
    toast.success("Simulated transcription ready");
  };

  const summarise = () => {
    setSummarising(true);
    setTimeout(() => {
      const who = form.complainant || "The complainant";
      const when = form.incidentDate ? ` on ${form.incidentDate}${form.incidentTime ? ` at about ${form.incidentTime}` : ""}` : "";
      const acc = form.accused && form.accused.toLowerCase() !== "unknown" ? ` The accused is named as ${form.accused}.` : " The accused is currently unidentified.";
      set("aiSummary", `${who} reports a case of ${form.offenceType || "an offence"}${when} at ${form.location || "the stated location"}. ${form.description.trim()}${acc} ${form.witnesses.length} witness(es) and ${form.evidenceFiles.length} evidence file(s) recorded.${form.sections ? ` Suggested sections: ${form.sections}.` : ""}`);
      setSummarising(false);
    }, 900);
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0"), ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-saffron/40 bg-accent p-3 text-xs text-accent-foreground">
        Voice recording, transcription and summary are simulated for this prototype. No audio is captured or sent anywhere.
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3 rounded-lg border p-4">
          <h3 className="font-sans text-sm font-semibold">Voice recording</h3>
          <div className="flex items-center gap-4">
            {recording ? (
              <Button variant="destructive" onClick={stop}><Square className="h-4 w-4" />Stop recording</Button>
            ) : (
              <Button onClick={() => { setSeconds(0); setPreview(""); setRecording(true); }}><Mic className="h-4 w-4" />Start recording</Button>
            )}
            <span className="font-mono text-lg tabular-nums" aria-live="polite">{mm}:{ss}</span>
            {recording && <span className="flex items-center gap-1.5 text-xs text-destructive"><span className="h-2 w-2 animate-pulse rounded-full bg-destructive" />Recording</span>}
          </div>
          <div className="flex h-10 items-end gap-0.5" aria-hidden="true">
            {Array.from({ length: 40 }).map((_, i) => (
              <span key={i} className={`flex-1 rounded-sm ${recording ? "bg-primary animate-pulse" : "bg-muted"}`} style={{ height: `${recording ? 20 + ((i * 37 + seconds * 13) % 80) : 15}%` }} />
            ))}
          </div>
          <div>
            <p className="mb-1 text-xs font-medium text-muted-foreground">Speech-to-text preview</p>
            <div className="min-h-20 rounded-md bg-muted p-3 text-sm">{preview || <span className="text-muted-foreground">Transcript will appear here after recording.</span>}</div>
            {preview && <Button size="sm" variant="outline" className="mt-2" onClick={() => set("statement", form.statement ? `${form.statement}\n${preview}` : preview)}>Insert into statement</Button>}
          </div>
        </div>
        <div className="space-y-3 rounded-lg border p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-sans text-sm font-semibold">AI summary preview</h3>
            <Button size="sm" variant="secondary" onClick={summarise} disabled={summarising}><Sparkles className="h-4 w-4" />{summarising ? "Generating…" : "Generate summary"}</Button>
          </div>
          <Textarea aria-label="AI summary" rows={8} value={form.aiSummary} onChange={(e) => set("aiSummary", e.target.value)} placeholder="Click Generate summary to create a draft summary from the details entered so far. You can edit it." />
        </div>
      </div>
      <Field id="statement" label="Complainant's statement" required error={errors?.statement}>
        <Textarea id="statement" rows={6} value={form.statement} onChange={(e) => set("statement", e.target.value)} aria-invalid={!!errors?.statement} />
      </Field>
    </div>
  );
}

function StepReview({ form, onEdit, verified, setVerified }: { form: WizardForm; onEdit: (i: number) => void; verified: boolean; setVerified: (v: boolean) => void }) {
  const sections: { title: string; step: number; rows: [string, string][] }[] = [
    { title: "FIR Type", step: 0, rows: [["Type", form.firType], ...(form.firType === "Zero FIR" ? [["Jurisdiction", form.jurisdiction] as [string, string]] : [])] },
    { title: "Complainant Details", step: 1, rows: [["Name", form.complainant], ["Mobile", form.phone], ["Gender", form.gender], ["Age", form.age], ["ID proof", form.idType ? `${form.idType}${form.idNumber ? ` (••••${form.idNumber})` : ""}` : ""], ["Address", form.address]] },
    { title: "Incident Details", step: 2, rows: [["Offence", form.offenceType], ["Sections", form.sections], ["Date", form.incidentDate], ["Time", form.incidentTime], ["Place", form.location], ["Description", form.description]] },
    { title: "Accused and Witnesses", step: 3, rows: [["Accused", form.accused], ["Description", form.accusedDescription], ["Witnesses", form.witnesses.filter((w) => w.name).map((w) => `${w.name}${w.phone ? ` (${w.phone})` : ""}`).join(", ")]] },
    { title: "Evidence", step: 4, rows: [["Files", form.evidenceFiles.map((f) => f.name).join(", ")], ["Notes", form.evidenceNotes]] },
    { title: "Statement and AI Summary", step: 5, rows: [["Statement", form.statement], ["AI summary", form.aiSummary]] },
  ];
  return (
    <div className="space-y-4">
      {sections.map((s) => (
        <section key={s.title} className="rounded-lg border">
          <div className="flex items-center justify-between gap-2 border-b bg-muted/50 px-4 py-2.5">
            <h3 className="font-sans text-sm font-semibold text-primary">{s.title}</h3>
            <Button size="sm" variant="ghost" onClick={() => onEdit(s.step)} aria-label={`Edit ${s.title}`}><Pencil className="h-3.5 w-3.5" />Edit</Button>
          </div>
          <dl className="grid gap-x-6 gap-y-3 p-4 text-sm sm:grid-cols-2">
            {s.rows.map(([k, v]) => (
              <div key={k} className={v.length > 60 ? "sm:col-span-2" : ""}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="whitespace-pre-line font-medium">{v || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <label htmlFor="verify" className="flex cursor-pointer items-start gap-3 rounded-lg border-2 border-saffron/50 bg-accent p-4">
        <Checkbox id="verify" checked={verified} onCheckedChange={(v) => setVerified(v === true)} className="mt-0.5" />
        <span className="text-sm text-accent-foreground">
          I, <strong>{DEMO_OFFICER.name}</strong> (Badge {DEMO_OFFICER.badge}), have read the above information to the complainant and verify that it is recorded as stated.
        </span>
      </label>
    </div>
  );
}

function Confirmation({ fir }: { fir: Fir }) {
  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/15"><CheckCircle2 className="h-9 w-9 text-success" /></div>
          <h1 className="text-2xl font-bold text-primary">FIR submitted successfully</h1>
          <p className="text-sm text-muted-foreground">Demo submission recorded in this browser only. This is not a legal registration.</p>
          <dl className="grid w-full gap-3 rounded-lg border bg-muted/40 p-4 text-left text-sm sm:grid-cols-2">
            <div><dt className="text-xs text-muted-foreground">FIR number</dt><dd className="font-semibold text-primary">{fir.firNumber}</dd></div>
            <div><dt className="text-xs text-muted-foreground">FIR type</dt><dd className="font-medium">{fir.extra?.firType || "Normal FIR"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Complainant</dt><dd className="font-medium">{fir.complainant}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Registered on</dt><dd className="font-medium">{fir.registeredOn}</dd></div>
          </dl>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild><Link to="/fir-saved">View FIR Saved</Link></Button>
            <Button asChild variant="outline"><Link to="/dashboard">Back to Dashboard</Link></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
