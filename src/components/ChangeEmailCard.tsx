import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ChangeEmailCard() {
  const { session } = useAuth();
  const current = session?.user.email ?? "";
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = z.string().trim().toLowerCase().email().safeParse(email);
    if (!parsed.success) { toast.error("Ange en giltig e-postadress."); return; }
    if (parsed.data === current.toLowerCase()) { toast.error("Det är redan din e-postadress."); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser(
      { email: parsed.data },
      { emailRedirectTo: new URL("/profil", window.location.origin).href },
    );
    setBusy(false);
    if (error) { toast.error("Kunde inte byta e-postadress. Försök igen."); return; }
    setEmail("");
    toast.success("Bekräftelsemejl skickat. Klicka på länken i mejlet för att slutföra bytet.");
  }

  return (
    <Card className="mt-6 shadow-soft">
      <CardHeader>
        <CardTitle>E-postadress</CardTitle>
        <CardDescription>Nuvarande: {current}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="grid gap-2">
            <Label htmlFor="new-email">Ny e-postadress</Label>
            <Input id="new-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <Button type="submit" disabled={busy}>{busy ? "Vänta…" : "Byt e-post"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
