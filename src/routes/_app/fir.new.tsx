import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/fir/PageHeader";
import { FirWizard } from "@/components/fir/FirWizard";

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
  // key remounts the wizard when switching between drafts, a complaint or a fresh form.
  if (draft) return <FirWizard key={draft} draftId={draft} />;
  if (complaint) return <FirWizard key={complaint} complaintRef={complaint} />;
  return <FirWizard key="new" />;
}
