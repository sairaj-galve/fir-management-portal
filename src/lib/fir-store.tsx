import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { SAMPLE_COMPLAINTS, SAMPLE_DRAFTS, SAMPLE_FIRS, type Complaint, type Fir } from "./fir-data";
import { assessComplaintRecord, complaintToFirInput, findLinkedDraft } from "./fir-workflow";

// Demo-only state kept in the browser; this prototype has no backend.
const KEY = "efir-demo-state-v1";
export const SESSION_KEY = "efir-demo-session";

interface Store {
  loaded: boolean;
  firs: Fir[];
  drafts: Fir[];
  complaints: Complaint[];
  addComplaint: (c: Omit<Complaint, "ref" | "receivedOn">) => Complaint;
  updateComplaint: (ref: string, patch: Partial<Complaint>) => void;
  assessComplaint: (ref: string, outcome: string, notes: string, authorized: boolean) => Fir | null;
  ensureComplaintDraft: (ref: string) => Fir;
  registerFir: (f: Omit<Fir, "id" | "firNumber" | "status" | "registeredOn">, fromDraftId?: string) => Fir;
  saveDraft: (f: Omit<Fir, "id" | "firNumber" | "status" | "registeredOn">, id?: string) => Fir;
  deleteDraft: (id: string) => void;
  setStatus: (id: string, status: Fir["status"]) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);
const today = () => new Date().toISOString().slice(0, 10);

export function FirStoreProvider({ children }: { children: ReactNode }) {
  const [firs, setFirs] = useState<Fir[]>(SAMPLE_FIRS);
  const [drafts, setDrafts] = useState<Fir[]>(SAMPLE_DRAFTS);
  const [complaints, setComplaints] = useState<Complaint[]>(SAMPLE_COMPLAINTS);
  const [loaded, setLoaded] = useState(false);
  const draftsRef = useRef(drafts);
  const complaintsRef = useRef(complaints);
  const firsRef = useRef(firs);
  draftsRef.current = drafts;
  complaintsRef.current = complaints;
  firsRef.current = firs;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { firs: Fir[]; drafts: Fir[]; complaints?: Complaint[] };
        setFirs(parsed.firs);
        setDrafts(parsed.drafts);
        if (parsed.complaints) setComplaints(parsed.complaints);
      }
    } catch {
      /* ignore corrupt demo state */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify({ firs, drafts, complaints }));
  }, [firs, drafts, complaints, loaded]);

  const saveDraft: Store["saveDraft"] = (f, id) => {
    const linked = f.extra?.complaintRef ? findLinkedDraft(draftsRef.current, f.extra.complaintRef) : undefined;
    const existing = draftsRef.current.find((d) => d.id === id) ?? linked;
    const draft: Fir = existing
      ? { ...existing, ...f, registeredOn: today() }
      : { ...f, id: `d${crypto.randomUUID()}`, firNumber: `DRAFT-${String(draftsRef.current.length + 1).padStart(3, "0")}`, status: "Draft", registeredOn: today() };
    draftsRef.current = existing ? draftsRef.current.map((d) => d.id === existing.id ? draft : d) : [draft, ...draftsRef.current];
    setDrafts(draftsRef.current);
    return draft;
  };
  const ensureComplaintDraft: Store["ensureComplaintDraft"] = (ref) => {
    const c = complaintsRef.current.find((x) => x.ref === ref);
    if (!c) throw new Error("Complaint not found in this browser.");
    const input = complaintToFirInput(c);
    return findLinkedDraft(draftsRef.current, ref) ?? saveDraft(input);
  };

  const store: Store = {
    loaded,
    firs,
    drafts,
    complaints,
    addComplaint: (x) => {
      const max = complaints.reduce((m, y) => Math.max(m, parseInt(y.ref.split("/")[2] ?? "0", 10)), 0);
      const cmp: Complaint = { ...x, ref: `CMP/2026/${String(max + 1).padStart(4, "0")}`, receivedOn: today() };
      setComplaints((p) => [cmp, ...p]);
      return cmp;
    },
    updateComplaint: (ref, patch) => {
      complaintsRef.current = complaintsRef.current.map((y) => y.ref === ref ? { ...y, ...patch } : y);
      setComplaints(complaintsRef.current);
    },
    ensureComplaintDraft,
    assessComplaint: (ref, outcome, notes, authorized) => {
      const c = complaintsRef.current.find((x) => x.ref === ref);
      if (!c) throw new Error("Complaint not found in this browser.");
      const assessed = assessComplaintRecord(c, outcome, notes, authorized);
      if (outcome !== "FIR" && findLinkedDraft(draftsRef.current, ref)) throw new Error("This complaint already has an authorized FIR draft. Resume that draft instead.");
      complaintsRef.current = complaintsRef.current.map((x) => x.ref === ref ? assessed : x);
      setComplaints(complaintsRef.current);
      return outcome === "FIR" ? ensureComplaintDraft(ref) : null;
    },
    registerFir: (f, fromDraftId) => {
      const ref = f.extra?.complaintRef;
      if (ref) {
        const registered = firsRef.current.find((x) => x.extra?.complaintRef === ref);
        if (registered) return registered;
        const c = complaintsRef.current.find((x) => x.ref === ref);
        if (!c) throw new Error("Linked complaint not found.");
        complaintToFirInput(c);
      }
      const max = firsRef.current.reduce((m, x) => Math.max(m, parseInt(x.firNumber.split("/")[1] ?? "0", 10)), 0);
      const fir: Fir = { ...f, id: `f${crypto.randomUUID()}`, firNumber: `FIR/${String(max + 1).padStart(4, "0")}/2026`, status: "Pending", registeredOn: today() };
      firsRef.current = [fir, ...firsRef.current];
      setFirs(firsRef.current);
      if (ref) {
        complaintsRef.current = complaintsRef.current.map((y) => y.ref === ref ? { ...y, status: "FIR Registered", firNumber: fir.firNumber } : y);
        setComplaints(complaintsRef.current);
      }
      draftsRef.current = draftsRef.current.filter((d) => d.id !== fromDraftId && (!ref || d.extra?.complaintRef !== ref));
      setDrafts(draftsRef.current);
      return fir;
    },
    saveDraft,
    deleteDraft: (id) => setDrafts((p) => p.filter((d) => d.id !== id)),
    setStatus: (id, status) => setFirs((p) => p.map((x) => (x.id === id ? { ...x, status } : x))),
    reset: () => {
      setFirs(SAMPLE_FIRS);
      setDrafts(SAMPLE_DRAFTS);
      setComplaints(SAMPLE_COMPLAINTS);
    },
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useFirStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useFirStore must be used inside FirStoreProvider");
  return s;
}
