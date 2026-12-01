import { describe, expect, it } from "vitest";
import { validateStep, type WizardForm } from "@/components/fir/FirWizard";

const base: WizardForm = {
  firType: "", jurisdiction: "", complainant: "", phone: "", gender: "", age: "", address: "", idType: "", idNumber: "",
  offenceType: "", sections: "", incidentDate: "", incidentTime: "", location: "", description: "",
  accused: "", accusedDescription: "", witnesses: [], evidenceFiles: [], evidenceNotes: "", statement: "", aiSummary: "", complaintRef: "",
};

describe("FIR wizard validation", () => {
  it("requires an FIR type, and jurisdiction for a Zero FIR", () => {
    expect(validateStep(0, base).firType).toBeDefined();
    expect(validateStep(0, { ...base, firType: "Zero FIR" }).jurisdiction).toBeDefined();
    expect(validateStep(0, { ...base, firType: "Normal FIR" })).toEqual({});
  });
  it("blocks complainant step without name, address and valid mobile", () => {
    const e = validateStep(1, { ...base, phone: "12345" });
    expect(Object.keys(e).sort()).toEqual(["address", "complainant", "phone"]);
    expect(validateStep(1, { ...base, complainant: "A", address: "B", phone: "9876543210" })).toEqual({});
  });
  it("accused, witness and evidence steps are optional", () => {
    expect(validateStep(3, base)).toEqual({});
    expect(validateStep(4, base)).toEqual({});
  });
});
