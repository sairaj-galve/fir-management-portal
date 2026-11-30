import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PageHeader, pageHead } from "@/components/fir/PageHeader";
import { DEMO_OFFICER } from "@/lib/fir-data";
import { useFirStore } from "@/lib/fir-store";

export const Route = createFileRoute("/_app/settings")({
  head: () => pageHead("Settings", "Officer profile and portal preferences."),
  component: SettingsPage,
});

function SettingsPage() {
  const { reset } = useFirStore();
  const [dark, setDark] = useState(false);
  const [notify, setNotify] = useState(true);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  const toggleDark = (v: boolean) => { setDark(v); document.documentElement.classList.toggle("dark", v); };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Settings" subtitle="Manage your profile and portal preferences." />
      <Card>
        <CardHeader><CardTitle className="text-base">Officer profile</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {([["Name", DEMO_OFFICER.name], ["Badge ID", DEMO_OFFICER.badge], ["Rank", DEMO_OFFICER.rank], ["Police station", DEMO_OFFICER.station]] as const).map(([l, v]) => (
            <div key={l} className="space-y-1.5"><Label htmlFor={l}>{l}</Label><Input id={l} defaultValue={v} readOnly /></div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Preferences</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4"><Label htmlFor="dark">Dark mode</Label><Switch id="dark" checked={dark} onCheckedChange={toggleDark} /></div>
          <div className="flex items-center justify-between gap-4"><Label htmlFor="notify">Case update notifications</Label><Switch id="notify" checked={notify} onCheckedChange={setNotify} /></div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Demo data</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">Restore the original sample FIRs and drafts.</p>
          <Button variant="outline" onClick={() => { reset(); toast.success("Sample data restored"); }}>Reset sample data</Button>
        </CardContent>
      </Card>
    </div>
  );
}
