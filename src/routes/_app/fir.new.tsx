import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/fir/PageHeader";
import { FirWizard } from "@/components/fir/FirWizard";

export const Route = createFileRoute("/_app/fir/new")({
  validateSearch: (search: Record<string, unknown>): { draft?: string } =>
    typeof search["draft"] === "string" ? { draft: search["draft"] } : {},
  head: () => pageHead("Register New FIR", "Register a new First Information Report step by step."),
  component: NewFir,
});

function NewFir() {
  const { draft } = Route.useSearch();
  // key remounts the wizard when switching between drafts or a fresh form.
  return draft ? <FirWizard key={draft} draftId={draft} /> : <FirWizard key="new" />;
}
