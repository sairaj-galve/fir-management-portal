import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Bot, Send, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader, pageHead } from "@/components/fir/PageHeader";

export const Route = createFileRoute("/_app/assistant")({
  head: () => pageHead("AI Assistance", "Guidance for drafting and classifying FIRs."),
  component: Assistant,
});

type Msg = { role: "user" | "bot"; text: string };

const SUGGESTIONS = [
  "Which section applies to mobile phone theft?",
  "Help me write an FIR narrative for cyber fraud",
  "What details are mandatory in an FIR?",
  "Checklist for a missing person report",
];

// Simulated replies — this prototype does not call any real AI service.
function reply(q: string): string {
  const s = q.toLowerCase();
  if (s.includes("theft") || s.includes("stolen")) return "For theft of movable property, BNS Section 303(2) generally applies. Record: item description, estimated value, IMEI / registration number, time window and place, and any CCTV or witnesses nearby.";
  if (s.includes("cyber") || s.includes("upi") || s.includes("fraud")) return "Suggested narrative: \"On [date] at about [time], the complainant received a call from [number] claiming to be from [bank]. Under the pretext of [KYC update], the caller obtained [OTP/UPI PIN] and ₹[amount] was debited via [transaction IDs].\" Typical sections: BNS 318(4), IT Act 66D. Also advise the complainant to call 1930 and report on the cybercrime portal.";
  if (s.includes("mandatory") || s.includes("details") || s.includes("required")) return "Key FIR details: complainant name & contact, date/time and place of occurrence, nature of offence, description of events, accused details (if known), witnesses, property involved, and the delay reason if reported late.";
  if (s.includes("missing")) return "Missing person checklist: recent photograph, physical description & clothing, last seen place/time, mobile number, known contacts, medical conditions. Circulate to nearby stations and check hospitals.";
  if (s.includes("assault") || s.includes("hurt")) return "For voluntarily causing hurt, BNS 115(2) is commonly applied; add 352 for intentional insult. Note injuries and refer the victim for a medical examination.";
  return "I can help with offence classification, suggested sections, FIR narrative drafting and checklists. Try asking about a specific offence type. (Demo assistant — always verify with legal guidance.)";
}

function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "bot", text: "Namaste, Officer. I'm the e-FIR assistant. How can I help with your report today?" }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [msgs, typing]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || typing) return;
    setMsgs((m) => [...m, { role: "user", text: t }]);
    setInput("");
    setTyping(true);
    setTimeout(() => { setMsgs((m) => [...m, { role: "bot", text: reply(t) }]); setTyping(false); }, 700);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="AI Assistance" subtitle="Simulated assistant for demonstration. Suggestions are illustrative, not legal advice." />
      <Card>
        <CardContent className="flex h-[60vh] flex-col p-0">
          <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${m.role === "bot" ? "bg-primary text-primary-foreground" : "bg-saffron text-saffron-foreground"}`}>
                  {m.role === "bot" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>
                <div className={`max-w-[80%] rounded-lg px-4 py-2.5 text-sm ${m.role === "bot" ? "bg-muted" : "bg-primary text-primary-foreground"}`}>{m.text}</div>
              </div>
            ))}
            {typing && <p className="pl-11 text-sm text-muted-foreground">Assistant is typing…</p>}
            <div ref={end} />
          </div>
          <div className="border-t p-3">
            <div className="mb-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-full border px-3 py-1 text-xs hover:bg-accent">{s}</button>
              ))}
            </div>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(input); }}>
              <Input aria-label="Ask the assistant" placeholder="Ask about sections, narratives, checklists…" value={input} onChange={(e) => setInput(e.target.value)} />
              <Button type="submit" aria-label="Send"><Send className="h-4 w-4" /></Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
