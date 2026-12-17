import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SAMPLE_COMPLAINTS, type Complaint } from "@/lib/fir-data";
import { FirStoreProvider, useFirStore } from "@/lib/fir-store";
import { assessComplaintRecord, complaintToFirInput, extractStatementFacts } from "@/lib/fir-workflow";

const complaint: Complaint = {
  ref: "CMP/2026/0400", receivedOn: "2026-12-16", mode: "Written", language: "Marathi",
  complainant: "Demo Informant", phone: "9876543210", address: "Demo Pune address",
  incidentType: "Theft", incidentDate: "2026-12-15", location: "Demo market",
  original: "माझा फोन चोरीला गेला.", translated: "My phone was stolen at the demo market.", summary: "Phone theft reported.",
  station: "Demo station", status: "Under Assessment", outcome: "", outcomeNotes: "", cognizable: "",
  informantVerified: true, informantSignature: "Demo Informant", assessedBy: "Demo officer", firNumber: "",
};
beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("Officer assessment rules", () => {
  it("requires the officer's explicit authorization, not an AI outcome", () => {
    expect(() => assessComplaintRecord(complaint, "FIR", "Officer assessment", false)).toThrow("Officer authorization");
  });
  it("requires informant verification and signature before FIR authorization", () => {
    expect(() => assessComplaintRecord({ ...complaint, informantVerified: false }, "FIR", "Officer assessment", true)).toThrow("informant");
    expect(() => assessComplaintRecord({ ...complaint, informantSignature: "" }, "FIR", "Officer assessment", true)).toThrow("informant");
  });
  it("transfers verified complaint information without losing the original statement", () => {
    const authorized = assessComplaintRecord(complaint, "FIR", "Officer assessed the reported theft", true);
    const input = complaintToFirInput(authorized);
    expect(input.complainant).toBe("Demo Informant");
    expect(input.extra?.complaintRef).toBe("CMP/2026/0400");
    expect(input.extra?.originalStatement).toBe("माझा फोन चोरीला गेला.");
    expect(input.extra?.translatedStatement).toBe("My phone was stolen at the demo market.");
    expect(input.extra?.statement).toBe("My phone was stolen at the demo market.");
    expect(input.sections).toBe("");
  });
  it("does not allow an unassessed complaint to become an FIR draft", () => {
    expect(() => complaintToFirInput(complaint)).toThrow("officer");
  });
});

describe("Safe simulated statement assistance", () => {
  it("leaves missing information blank rather than inventing dates or offence classifications", () => {
    const facts = extractStatementFacts("Yesterday my scooter went missing outside a shop.");
    expect(facts.incidentDate).toBe("");
    expect(facts.offenceType).toBe("");
    expect(facts.location).toBe("");
    expect(facts.accused).toBe("");
  });
  it("auto-fills only facts explicitly supplied in the statement", () => {
    expect(extractStatementFacts("Offence type: Theft\nIncident date: 2026-12-15\nIncident time: 17:30\nLocation: Demo market\nAccused: Unknown")).toMatchObject({ offenceType: "Theft", incidentDate: "2026-12-15", incidentTime: "17:30", location: "Demo market", accused: "Unknown" });
  });
});

describe("Separate browser-local workflows", () => {
  const setup = () => renderHook(() => useFirStore(), { wrapper: FirStoreProvider });
  it("creates exactly one draft even if FIR authorization and resume are repeated in one event", () => {
    const { result } = setup();
    const initial = result.current.drafts.length;
    act(() => {
      result.current.assessComplaint("CMP/2026/0301", "FIR", "Officer verified the theft complaint", true);
      result.current.assessComplaint("CMP/2026/0301", "FIR", "Officer verified the theft complaint", true);
      result.current.ensureComplaintDraft("CMP/2026/0301");
    });
    expect(result.current.drafts).toHaveLength(initial + 1);
    expect(result.current.drafts.filter((d) => d.extra?.complaintRef === "CMP/2026/0301")).toHaveLength(1);
  });
  for (const [outcome, status] of [["NC", "Non-Cognizable"], ["REFER", "Referred"], ["CLOSE", "Closed"]]) {
    it(`keeps ${outcome} in History without creating an FIR draft`, () => {
      if (!outcome) throw new Error("Missing outcome fixture");
      const { result } = setup();
      const initial = result.current.drafts.length;
      act(() => { expect(result.current.assessComplaint("CMP/2026/0301", outcome, "Officer reasoning", true)).toBeNull(); });
      expect(result.current.drafts).toHaveLength(initial);
      expect(result.current.complaints.find((c) => c.ref === "CMP/2026/0301")?.status).toBe(status);
    });
  }
  it("direct FIR registration creates no complaint and retains its independent draft", () => {
    const { result } = setup();
    const initial = result.current.complaints.length;
    const sample = SAMPLE_COMPLAINTS[0];
    if (!sample) throw new Error("Missing fictional sample");
    const input = complaintToFirInput(assessComplaintRecord({ ...complaint }, "FIR", "Officer reasoning", true));
    const direct = { ...input, extra: { ...input.extra, complaintRef: "" } };
    // The extra block is required for this fixture; guard to satisfy strict TS.
    if (!input.extra) throw new Error("Missing fixture details");
    act(() => { result.current.saveDraft({ ...direct, extra: { ...input.extra, complaintRef: "" } }); });
    expect(result.current.complaints).toHaveLength(initial);
    expect(result.current.drafts[0]?.extra?.complaintRef).toBe("");
  });
  it("submission removes the linked draft and updates the original complaint exactly once", () => {
    const { result } = setup();
    act(() => { result.current.assessComplaint("CMP/2026/0301", "FIR", "Officer reasoning", true); });
    const draft = result.current.drafts.find((d) => d.extra?.complaintRef === "CMP/2026/0301");
    if (!draft) throw new Error("Missing authorized draft");
    const initial = result.current.firs.length;
    act(() => {
      result.current.registerFir(draft, draft.id);
      result.current.registerFir(draft, draft.id);
    });
    expect(result.current.firs).toHaveLength(initial + 1);
    expect(result.current.drafts.some((d) => d.id === draft.id)).toBe(false);
    expect(result.current.complaints.find((c) => c.ref === "CMP/2026/0301")?.status).toBe("FIR Registered");
  });
});