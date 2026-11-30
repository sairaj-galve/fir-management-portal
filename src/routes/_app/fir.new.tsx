import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Save, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, pageHead } from "@/components/fir/PageHeader";
import { useFirStore } from "@/lib/fir-store";
import { DEMO_OFFICER, OFFENCE_TYPES } from "@/lib/fir-data";

export const Route = createFileRoute("/_app/fir/new")({
  validateSearch: (search: Record<string, unknown>): { draft?: string } =>
    typeof search["draft"] === "string" ? { draft: search["draft"] } : {},
  head: () => pageHead("Register New FIR", "Register a new First Information Report."),
  component: NewFir,
});

const empty = { complainant: "", phone: "", address: "", offenceType: "", sections: "", incidentDate: "", location: "", description: "", accused: "" };
type Form = typeof empty;
const required: (keyof Form)[] = ["complainant", "phone", "offenceType", "incidentDate", "location", "description"];

function NewFir() {
  const { draft: draftId } = Route.useSearch();
  const { drafts, saveDraft, registerFir } = useFirStore();
  const navigate = useNavigate();
  const existing = drafts.find((d) => d.id === draftId);
  const [form, setForm] = useState<Form>(() => (existing ? { ...empty, ...pick(existing) } : empty));
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const set = (k: keyof Form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const e: Partial<Record<keyof Form, string>> = {};
    for (const k of required) if (!form[k].trim()) e[k] = "Required";
    setErrors(e);
    if (Object.keys(e).length) { toast.error("Please fill all required fields."); return; }
    const fir = registerFir({ ...form, officer: DEMO_OFFICER.name }, existing?.id);
    toast.success(`${fir.firNumber} registered successfully`);
    navigate({ to: "/history" });
  };
  const draft = () => {
    saveDraft({ ...form, officer: DEMO_OFFICER.name }, existing?.id);
    toast.success("Draft saved");
    navigate({ to: "/drafts" });
  };

  const field = (k: keyof Form, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={k}>{label}{required.includes(k) && <span className="text-destructive"> *</span>}</Label>
      <Input id={k} value={form[k]} onChange={(e) => set(k)(e.target.value)} aria-invalid={!!errors[k]} {...props} />
      {errors[k] && <p className="text-xs text-destructive">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={existing ? `Continue ${existing.firNumber}` : "Register New FIR"} subtitle="Fields marked * are mandatory. All data is fictional and stored only in this browser." />
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-base">1. Complainant details</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {field("complainant", "Full name")}
            {field("phone", "Mobile number", { inputMode: "tel" })}
            <div className="sm:col-span-2">{field("address", "Address")}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">2. Incident details</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="offenceType">Offence type<span className="text-destructive"> *</span></Label>
              <Select value={form.offenceType} onValueChange={set("offenceType")}>
                <SelectTrigger id="offenceType" aria-invalid={!!errors.offenceType}><SelectValue placeholder="Select offence" /></SelectTrigger>
                <SelectContent>{OFFENCE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
              {errors.offenceType && <p className="text-xs text-destructive">{errors.offenceType}</p>}
            </div>
            {field("sections", "Applicable sections (BNS / Act)", { placeholder: "e.g. BNS 303(2)" })}
            {field("incidentDate", "Date of incident", { type: "date" })}
            {field("location", "Place of occurrence")}
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="description">Description of incident<span className="text-destructive"> *</span></Label>
              <Textarea id="description" rows={6} value={form.description} onChange={(e) => set("description")(e.target.value)} aria-invalid={!!errors.description} />
              {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
            </div>
            <div className="sm:col-span-2">{field("accused", "Accused / suspect details (if known)")}</div>
          </CardContent>
        </Card>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={draft}><Save className="h-4 w-4" />Save as Draft</Button>
          <Button onClick={submit}><Send className="h-4 w-4" />Register FIR</Button>
        </div>
      </div>
    </div>
  );
}

function pick(f: Form): Form {
  return { complainant: f.complainant, phone: f.phone, address: f.address, offenceType: f.offenceType, sections: f.sections, incidentDate: f.incidentDate, location: f.location, description: f.description, accused: f.accused };
}
