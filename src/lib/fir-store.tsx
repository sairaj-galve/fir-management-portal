import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { SAMPLE_DRAFTS, SAMPLE_FIRS, type Fir } from "./fir-data";

// Demo-only state kept in the browser; this prototype has no backend.
const KEY = "efir-demo-state-v1";
export const SESSION_KEY = "efir-demo-session";

interface Store {
  firs: Fir[];
  drafts: Fir[];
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
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { firs: Fir[]; drafts: Fir[] };
        setFirs(parsed.firs);
        setDrafts(parsed.drafts);
      }
    } catch {
      /* ignore corrupt demo state */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify({ firs, drafts }));
  }, [firs, drafts, loaded]);

  const store: Store = {
    firs,
    drafts,
    registerFir: (f, fromDraftId) => {
      const max = firs.reduce((m, x) => Math.max(m, parseInt(x.firNumber.split("/")[1] ?? "0", 10)), 0);
      const fir: Fir = { ...f, id: `f${Date.now()}`, firNumber: `FIR/${String(max + 1).padStart(4, "0")}/2026`, status: "Pending", registeredOn: today() };
      setFirs((p) => [fir, ...p]);
      if (fromDraftId) setDrafts((p) => p.filter((d) => d.id !== fromDraftId));
      return fir;
    },
    saveDraft: (f, id) => {
      if (id) {
        const existing = drafts.find((d) => d.id === id);
        if (existing) {
          const updated: Fir = { ...existing, ...f, registeredOn: today() };
          setDrafts((p) => p.map((d) => (d.id === id ? updated : d)));
          return updated;
        }
      }
      const draft: Fir = { ...f, id: `d${Date.now()}`, firNumber: `DRAFT-${String(drafts.length + 1).padStart(3, "0")}`, status: "Draft", registeredOn: today() };
      setDrafts((p) => [draft, ...p]);
      return draft;
    },
    deleteDraft: (id) => setDrafts((p) => p.filter((d) => d.id !== id)),
    setStatus: (id, status) => setFirs((p) => p.map((x) => (x.id === id ? { ...x, status } : x))),
    reset: () => {
      setFirs(SAMPLE_FIRS);
      setDrafts(SAMPLE_DRAFTS);
    },
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useFirStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useFirStore must be used inside FirStoreProvider");
  return s;
}
