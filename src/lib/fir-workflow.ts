import { DEMO_OFFICER, OFFENCE_TYPES, OUTCOMES, type Complaint, type Fir } from "./fir-data";

export type FirInput = Omit<Fir, "id" | "firNumber" | "status" | "registeredOn">;

// Only explicitly labelled facts are extracted. No guessing of dates, identities,
// offence classification, sections or cognizability from free-form prose.
export function extractStatementFacts(text: string) {
  const read = (label: string) => text.match(new RegExp(`^\\s*${label}\\s*:\\s*(.+)$`, "im"))?.[1]?.trim() ?? "";
  const offence = read("Offence type");
  const date = read("Incident date");
  const time = read("Incident time");
  return {
    description: text.trim(),
    offenceType: OFFENCE_TYPES.includes(offence) ? offence : "",
    incidentDate: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
    incidentTime: /^\d{2}:\d{2}$/.test(time) ? time : "",
    location: read("Location"),
    accused: read("Accused"),
  };
}

export function assessComplaintRecord(c: Complaint, outcomeValue: string, notes: string, authorized: boolean): Complaint {
  const outcome = OUTCOMES.find((o) => o.value === outcomeValue);
  if (!authorized || !outcome || !notes.trim()) throw new Error("Officer authorization, an outcome and reasoning are required.");
  if (!c.informantVerified || !c.informantSignature.trim()) throw new Error("The informant must verify and sign the complaint first.");
  if (c.status === "FIR Registered" || c.firNumber) throw new Error("This complaint already has a registered FIR.");
  return { ...c, outcome: outcome.label, outcomeNotes: notes.trim(), status: outcome.status, cognizable: outcome.cognizable, assessedBy: DEMO_OFFICER.name };
}

export function complaintToFirInput(c: Complaint): FirInput {
  if (c.status !== "FIR Initiated" || c.cognizable !== "Yes" || !c.informantVerified || !c.informantSignature.trim() || !c.outcomeNotes.trim()) {
    throw new Error("An officer must authorize FIR registration after complaint verification.");
  }
  const facts = extractStatementFacts(c.translated || c.original);
  return {
    complainant: c.complainant, phone: c.phone, address: c.address,
    offenceType: OFFENCE_TYPES.includes(c.incidentType) ? c.incidentType : facts.offenceType,
    sections: "", incidentDate: c.incidentDate || facts.incidentDate, location: c.location || facts.location,
    description: c.translated || c.original, accused: facts.accused, officer: DEMO_OFFICER.name,
    extra: {
      firType: "", jurisdiction: "", gender: "", age: "", idType: "", idNumber: "",
      incidentTime: facts.incidentTime, accusedDescription: "", witnesses: [], evidenceFiles: [], evidenceNotes: "",
      statement: c.translated || c.original, aiSummary: c.summary, complaintRef: c.ref,
      originalStatement: c.original, translatedStatement: c.translated, statementLanguage: c.language,
    },
  };
}

export function findLinkedDraft(drafts: Fir[], ref: string) {
  return drafts.find((d) => d.extra?.complaintRef === ref);
}