import { useEffect, useState } from "react";
import { FileUp, Languages, Mic, Sparkles, Square } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LANGUAGES } from "@/lib/fir-data";
import { extractStatementFacts } from "@/lib/fir-workflow";
import { simulateSummary, simulateTranscript, simulateTranslate } from "./complaint-sim";

export interface CaptureValue {
  originalStatement?: string;
  translatedStatement?: string;
  statementLanguage?: string;
  statement: string;
  aiSummary: string;
  offenceType: string;
  incidentDate: string;
  incidentTime: string;
  location: string;
  description: string;
  accused: string;
}

export function StatementCapture({ value, onChange }: { value: CaptureValue; onChange: (patch: Partial<CaptureValue>) => void }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [preview, setPreview] = useState("");
  const [target, setTarget] = useState("English");
  const original = value.originalStatement ?? value.statement;
  const language = value.statementLanguage ?? "English";
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);
  const updateOriginal = (text: string) => onChange({ originalStatement: text, translatedStatement: "", statement: text, aiSummary: "" });
  const readFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("text/") && !/\.(txt|md)$/i.test(file.name)) {
      toast.info("Text extraction is unavailable for this format. Enter its contents manually; no sample facts have been inserted.");
      return;
    }
    try { updateOriginal(await file.text()); toast.success(`Read ${file.name} locally`); }
    catch { toast.error("Could not read the document. Enter the statement manually."); }
  };
  const prefill = () => {
    const facts = extractStatementFacts(value.translatedStatement || original);
    const patch: Partial<CaptureValue> = {};
    for (const k of Object.keys(facts) as (keyof typeof facts)[]) {
      if (!value[k].trim() && facts[k]) patch[k] = facts[k];
    }
    onChange(patch);
    toast.success("Available statement facts copied. Review the incident details; missing facts remain blank.");
  };
  return (
    <section className="space-y-4 border-t pt-5" aria-label="Statement capture">
      <h3 className="font-sans text-base font-semibold text-primary">Complainant statement</h3>
      <p className="rounded-md border border-saffron/40 bg-accent p-3 text-xs text-accent-foreground">Demo assistance: voice uses a fictional sample, and translation and summaries are simulated. No microphone or external AI is used. Text documents are read locally.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><Label htmlFor="capture-language">Statement language</Label>
          <Select value={language} onValueChange={(v) => onChange({ statementLanguage: v })}><SelectTrigger id="capture-language"><SelectValue /></SelectTrigger><SelectContent>{LANGUAGES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select>
        </div>
        <div className="space-y-1.5"><Label htmlFor="capture-target">Translation language</Label>
          <Select value={target} onValueChange={setTarget}><SelectTrigger id="capture-target"><SelectValue /></SelectTrigger><SelectContent>{LANGUAGES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {recording ? <Button variant="destructive" onClick={() => { setRecording(false); setPreview(simulateTranscript(language)); }}><Square className="h-4 w-4" />Stop recording</Button>
          : <Button variant="outline" onClick={() => { setSeconds(0); setRecording(true); }}><Mic className="h-4 w-4" />Start recording</Button>}
        <span className="font-mono text-sm tabular-nums">{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</span>
        <Button variant="outline" asChild><label htmlFor="statement-document"><FileUp className="h-4 w-4" />Upload statement</label></Button>
        <input id="statement-document" type="file" accept=".txt,.md,.pdf,.doc,.docx,image/*" className="sr-only" onChange={(e) => { void readFile(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {preview && <div className="space-y-2 border-l-2 border-saffron pl-3"><p className="text-xs font-medium text-muted-foreground">Speech-to-text preview — fictional sample</p><p className="text-sm">{preview}</p><Button size="sm" variant="secondary" onClick={() => { updateOriginal(original ? `${original}\n${preview}` : preview); setPreview(""); }}>Insert into statement</Button></div>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-1.5"><Label htmlFor="capture-original">Original statement</Label><Textarea id="capture-original" rows={5} value={original} onChange={(e) => updateOriginal(e.target.value)} /></div>
        <div className="space-y-1.5"><div className="flex flex-wrap items-center justify-between gap-2"><Label htmlFor="capture-translated">Translated statement</Label><Button size="sm" variant="secondary" disabled={!original.trim()} onClick={() => { const translated = simulateTranslate(original, language, target); onChange({ translatedStatement: translated, statement: translated || original }); }}><Languages className="h-4 w-4" />Translate (demo)</Button></div><Textarea id="capture-translated" rows={5} value={value.translatedStatement ?? ""} onChange={(e) => onChange({ translatedStatement: e.target.value, statement: e.target.value || original })} /></div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" disabled={!original.trim()} onClick={() => onChange({ aiSummary: simulateSummary(value.translatedStatement || original, value.offenceType, value.location, value.incidentDate) })}><Sparkles className="h-4 w-4" />Generate summary (demo)</Button>
        <Button variant="outline" disabled={!original.trim()} onClick={prefill}>Auto-fill available FIR details</Button>
      </div>
      <div className="space-y-1.5"><Label htmlFor="capture-summary">AI-assisted summary (simulated)</Label><Textarea id="capture-summary" rows={3} value={value.aiSummary} onChange={(e) => onChange({ aiSummary: e.target.value })} /></div>
    </section>
  );
}