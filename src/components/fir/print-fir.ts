import { DEMO_OFFICER, type Fir } from "@/lib/fir-data";

const escape = (value: string) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

export function printFir(fir: Fir, authorized = false) {
  const popup = window.open("", "_blank", "width=800,height=900");
  if (!popup) return;
  const extra = fir.extra;
  const section = (title: string, rows: [string, string | undefined][]) => `<h2>${escape(title)}</h2><dl>${rows.map(([label, value]) => `<dt>${escape(label)}</dt><dd>${escape(value || "Not provided")}</dd>`).join("")}</dl>`;
  const css = getComputedStyle(document.documentElement);
  const primary = css.getPropertyValue("--primary");
  const saffron = css.getPropertyValue("--saffron");
  popup.document.write(`<!doctype html><html><head><title>${escape(fir.firNumber)} — e-FIR Portal</title><style>body{font:14px Georgia,serif;margin:36px;color:${primary || "CanvasText"}}h1{font-size:22px}h2{font-size:16px;border-bottom:2px solid ${saffron || "CanvasText"};margin-top:24px}dl{display:grid;grid-template-columns:180px 1fr;gap:8px}dt{font-weight:bold}dd{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.note{font-size:12px}@media print{h2{break-after:avoid}dl{break-inside:auto}}</style></head><body><h1>First Information Report — Demo</h1><p>${escape(fir.firNumber)} · ${escape(DEMO_OFFICER.station)}</p>
  ${section("Registration", [["FIR type", extra?.firType], ["Jurisdiction", extra?.jurisdiction], ["Complaint reference", extra?.complaintRef], ["Date", fir.registeredOn], ["Status", fir.status]])}
  ${section("Complainant", [["Name", fir.complainant], ["Mobile", fir.phone], ["Address", fir.address], ["Gender", extra?.gender], ["Age", extra?.age], ["ID type", extra?.idType], ["ID (last four digits)", extra?.idNumber]])}
  ${section("Incident", [["Offence type", fir.offenceType], ["Sections (officer entered)", fir.sections], ["Date", fir.incidentDate], ["Time", extra?.incidentTime], ["Location", fir.location], ["Description", fir.description]])}
  ${section("Accused and witnesses", [["Accused", fir.accused], ["Description", extra?.accusedDescription], ["Witnesses", extra?.witnesses.map((w) => `${w.name} ${w.phone}`).join("\n")]])}
  ${section("Evidence", [["Files", extra?.evidenceFiles.map((f) => f.name).join("\n")], ["Notes", extra?.evidenceNotes]])}
  ${section("Statements", [["Original statement", extra?.originalStatement || extra?.statement], ["Original language", extra?.statementLanguage], ["Translation", extra?.translatedStatement], ["Reviewed statement", extra?.statement], ["AI-assisted summary (simulated)", extra?.aiSummary]])}
  ${section("Officer verification", [["Officer", fir.officer], ["Badge", DEMO_OFFICER.badge], ["Authorization", authorized ? "Verified and authorized by the demo officer" : "Not yet authorized — review copy"]])}
  <p class="note">Fictional browser-local college prototype. This is not a legally registered FIR.</p></body></html>`);
  popup.document.close();
  popup.focus();
  popup.print();
}