import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, ShieldCheck, User, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Emblem } from "@/components/fir/Emblem";
import { DEMO_OFFICER } from "@/lib/fir-data";
import { SESSION_KEY } from "@/lib/fir-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Officer Login — e-FIR Portal" },
      { name: "description", content: "Secure sign-in for police officers to the e-FIR management demo portal." },
      { property: "og:title", content: "Officer Login — e-FIR Portal" },
      { property: "og:description", content: "Secure sign-in for police officers to the e-FIR management demo portal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [badge, setBadge] = useState(DEMO_OFFICER.badge);
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!badge.trim() || !password.trim()) {
      setError("Please enter your Badge ID and password.");
      return;
    }
    localStorage.setItem(SESSION_KEY, badge.trim());
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="h-1.5 bg-saffron" />
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Emblem />
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Department of Home Affairs (Demo)</p>
            <p className="truncate font-serif text-lg font-bold text-primary">e-FIR Management Portal</p>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center bg-primary">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 md:grid-cols-2 md:items-center">
          <div className="text-primary-foreground">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-saffron/50 px-3 py-1 text-xs font-medium text-saffron">
              <ShieldCheck className="h-3.5 w-3.5" /> Authorised Personnel Only
            </p>
            <h1 className="text-3xl font-black leading-tight md:text-4xl">First Information Report management for police stations</h1>
            <p className="mt-4 max-w-md text-primary-foreground/80">
              Register FIRs, save drafts, track case progress and get guidance from the built-in assistant — all in one place.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-primary-foreground/80">
              <li>• Structured FIR registration with offence sections</li>
              <li>• Draft saving and case history</li>
              <li>• AI assistance for drafting narratives</li>
            </ul>
          </div>

          <form onSubmit={submit} className="rounded-xl border bg-card p-6 shadow-xl md:p-8">
            <h2 className="text-xl font-bold text-primary">Officer Sign In</h2>
            <p className="mt-1 text-sm text-muted-foreground">Use your departmental credentials.</p>
            <div className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="badge">Badge ID</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="badge" className="pl-9" value={badge} onChange={(e) => setBadge(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="password" type="password" className="pl-9" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" size="lg">Sign In</Button>
            </div>
            <div className="mt-5 flex gap-2 rounded-md border border-saffron/40 bg-accent p-3 text-xs text-accent-foreground">
              <Info className="h-4 w-4 shrink-0" />
              <span>Demo mode: credentials are pre-filled and any values will sign you in. No real data is used.</span>
            </div>
          </form>
        </div>
      </main>
      <footer className="border-t bg-card py-4 text-center text-xs text-muted-foreground">
        College project prototype · Fictional data only · Not affiliated with any government body
      </footer>
    </div>
  );
}
