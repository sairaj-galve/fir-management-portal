import type { Complaint } from "@/lib/fir-data";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);

// Opens a printable complaint document in a new window (browser print dialog).
export function printComplaint(c: Complaint) {
  const w = window.open("", "_blank", "width=800,height=900");
  if (!w) return;
  const row = (k: string, v: string) => `<tr><th>${esc(k)}</th><td>${esc(v || "—")}</td></tr>`;
  w.document.write(`<!doctype html><html><head><title>Complaint ${esc(c.ref)}</title><style>
    body{font-family:Georgia,serif;color:#14204a;margin:40px}h1{font-size:20px;margin:0}h2{font-size:14px;margin:24px 0 6px;border-bottom:2px solid #e8912d}
    .bar{height:6px;background:#e8912d;margin-bottom:16px}table{width:100%;border-collapse:collapse;font-size:13px}th{text-align:left;width:30%;padding:4px;color:#555}
    td{padding:4px}p{font-size:13px;white-space:pre-wrap}.sig{display:flex;justify-content:space-between;margin-top:48px;font-size:13px}.note{font-size:11px;color:#777;margin-top:32px}
  </style></head><body><div class="bar"></div><h1>Complaint Record — ${esc(c.station)}</h1><p>Reference: <b>${esc(c.ref)}</b> · Received: ${esc(c.receivedOn)}</p>
  <h2>Informant</h2><table>${row("Name", c.complainant)}${row("Mobile", c.phone)}${row("Address", c.address)}</table>
  <h2>Incident</h2><table>${row("Type", c.incidentType)}${row("Date", c.incidentDate)}${row("Place", c.location)}${row("Mode", `${c.mode} (${c.language})`)}</table>
  <h2>Original statement (${esc(c.language)})</h2><p>${esc(c.original)}</p>
  ${c.translated ? `<h2>Translated statement</h2><p>${esc(c.translated)}</p>` : ""}
  <h2>Summary</h2><p>${esc(c.summary)}</p>
  <div class="sig"><div>Informant signature:<br/><i>${esc(c.informantSignature || "________________")}</i></div><div>Receiving officer:<br/>${esc(c.assessedBy)}</div></div>
  <p class="note">Fictional demo document from a college project prototype. Not a legal record.</p></body></html>`);
  w.document.close();
  w.focus();
  w.print();
}
