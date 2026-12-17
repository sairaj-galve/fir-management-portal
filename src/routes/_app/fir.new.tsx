import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { pageHead } from "@/components/fir/PageHeader";
import { FirWizard } from "@/components/fir/FirWizard";
import { useFirStore } from "@/lib/fir-store";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_app/fir/new")({
  validateSearch: (search: Record<string, unknown>): { draft?: string; complaint?: string } => ({
    ...(typeof search["draft"] === "string" ? { draft: search["draft"] } : {}),
    ...(typeof search["complaint"] === "string" ? { complaint: search["complaint"] } : {}),
  }),
  head: () => pageHead("Register New FIR", "Register a new First Information Report step by step."),
  component: NewFir,
});

function NewFir() {
  const { draft, complaint } = Route.useSearch();
  const { loaded, drafts } = useFirStore();
  if (!loaded) return <p className="text-sm text-muted-foreground">Loading local FIR records…</p>;
  // key remounts the wizard when switching between drafts, a complaint or a fresh form.
  if (draft) {
    if (!drafts.some((d) => d.id === draft)) return <div className="space-y-3"><p>Draft not found. It may have been deleted or submitted.</p><Button asChild><Link to="/drafts">Open FIR Drafts</Link></Button></div>;
    return <FirWizard key={draft} draftId={draft} />;
  }
  if (complaint) return <ComplaintFir key={complaint} complaintRef={complaint} />;
  return <FirWizard key="new" />;
}

function ComplaintFir({ complaintRef }: { complaintRef: string }) {
  const { ensureComplaintDraft } = useFirStore();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      const draft = ensureComplaintDraft(complaintRef);
      void navigate({ to: "/fir/new", search: { draft: draft.id }, replace: true });
    } catch (e) { setError(e instanceof Error ? e.message : "Cannot open this complaint as an FIR."); }
  }, [complaintRef, ensureComplaintDraft, navigate]);
  return <div className="space-y-3"><p className="text-sm" role={error ? "alert" : "status"}>{error || "Opening the linked FIR draft…"}</p>{error && <Button asChild variant="outline"><Link to="/history">Open History</Link></Button>}</div>;
}
