import { Component, Suspense, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConsentBanner } from "@/components/ConsentBanner";
import { QueryError } from "@/components/booking/QueryState";
import { fitsAvailability, schoolOverview, stockholmNow, substituteOverview, type HomeAssignment } from "@/lib/home-overview";
import { formatTime } from "@/lib/subjects";

class HomeErrorBoundary extends Component<{ children: ReactNode; retry: () => void }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() {
    return this.state.failed ? <QueryError message="Kunde inte hämta din översikt." retry={() => {
      this.props.retry(); this.setState({ failed: false });
    }} /> : this.props.children;
  }
}

export function PersonalHome({ userId }: { userId: string }) {
  const client = useQueryClient();
  return <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:py-12">
    <ConsentBanner userId={userId} />
    <HomeErrorBoundary retry={() => { void client.resetQueries({ queryKey: ["home-overview", userId] }); }}>
      <Suspense fallback={<p role="status" className="text-muted-foreground">Laddar din startsida…</p>}>
        <HomeContent userId={userId} />
      </Suspense>
    </HomeErrorBoundary>
  </main>;
}

function HomeContent({ userId }: { userId: string }) {
  const { data: account } = useSuspenseQuery({
    queryKey: ["home-overview", userId, "account"],
    queryFn: async ({ signal }) => {
      const [profile, school, roles] = await Promise.all([
        supabase.from("profiles").select("full_name, approved, background_status, subjects, availability").eq("id", userId).abortSignal(signal).maybeSingle(),
        supabase.rpc("my_school_id").abortSignal(signal),
        supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").abortSignal(signal).maybeSingle(),
      ]);
      if (profile.error || school.error || roles.error) throw new Error("Kunde inte hämta kontot");
      return { profile: profile.data, schoolId: school.data, isAdmin: !!roles.data };
    },
    staleTime: 30_000,
  });
  if (account.isAdmin) return <div className="grid gap-5"><h1 className="text-3xl md:text-4xl">Välkommen tillbaka</h1><p className="text-muted-foreground">Hantera skolor, vikarier och uppdrag i adminpanelen.</p><Button asChild className="w-fit"><Link to="/admin">Öppna adminpanelen <ArrowRight className="h-4 w-4" /></Link></Button></div>;
  if (account.schoolId) return <SchoolHome userId={userId} schoolId={account.schoolId} />;
  return <SubstituteHome userId={userId} profile={account.profile} />;
}

type HomeProfile = { full_name: string; approved: boolean; background_status: string; subjects: string[]; availability: string | null } | null;

function PassList({ title, rows, empty, school = false, availability, subjects = [] }: {
  title: string; rows: HomeAssignment[]; empty: string; school?: boolean;
  availability?: string | null; subjects?: string[];
}) {
  return <Card className="shadow-soft min-w-0"><CardHeader><CardTitle className="text-xl"><h2>{title}</h2></CardTitle></CardHeader><CardContent>
    {rows.length === 0 ? <p className="text-sm text-muted-foreground">{empty}</p> : <ul className="divide-y divide-border">{rows.slice(0, 4).map(a => <li key={a.id} className="py-4 first:pt-0">
      <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{a.subject}</h3><Badge variant="secondary">{school ? (a.status === "filled" ? "Tillsatt" : "Öppet") : a.assigned_to_me ? "Du är tillsatt" : a.application_status === "pending" ? "Inväntar skolans val" : "Öppet"}</Badge></div>
      <p className="mt-2 flex items-center gap-2 text-sm"><CalendarDays className="h-4 w-4 shrink-0" />{new Intl.DateTimeFormat("sv-SE", { day: "numeric", month: "short", weekday: "short" }).format(new Date(`${a.assignment_date}T12:00:00Z`))} · {formatTime(a.start_time)}–{formatTime(a.end_time)}</p>
      <p className="mt-1 break-words text-sm text-muted-foreground">{school ? (a.substitute_name ? `Vikarie: ${a.substitute_name}` : `${a.applicant_count ?? 0} intresseanmälningar`) : a.school_name}</p>
      {!school && !a.assigned_to_me && a.application_status !== "pending" && <div className="mt-2 flex flex-wrap gap-2">
        {fitsAvailability(a, availability) && <Badge variant="outline">Inom dina tider</Badge>}
        {subjects.includes(a.subject) && <Badge variant="outline">Önskat ämne</Badge>}
      </div>}
      <Link to={school ? "/skola" : "/uppdrag"} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4">{school ? "Hantera pass" : "Visa i schemat"}<ArrowRight className="h-4 w-4" /></Link>
    </li>)}</ul>}
  </CardContent></Card>;
}

function SubstituteHome({ userId, profile }: { userId: string; profile: HomeProfile }) {
  const { data: rows } = useSuspenseQuery({
    queryKey: ["home-overview", userId, "substitute"],
    queryFn: async ({ signal }) => {
      const { data, error } = await supabase.rpc("substitute_assignments_page", { p_limit: 100, p_offset: 0 }).abortSignal(signal);
      if (error) throw error;
      return data ?? [];
    }, staleTime: 15_000,
  });
  const overview = substituteOverview(rows, profile?.subjects ?? [], profile?.availability, stockholmNow());
  const approved = profile?.approved && profile.background_status === "approved";
  const firstName = profile?.full_name.trim().split(/\s+/)[0];
  return <div className="grid gap-6">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="mb-2 text-sm font-semibold text-muted-foreground">Din översikt</p><h1 className="text-3xl md:text-4xl">Välkommen tillbaka{firstName ? `, ${firstName}` : ""}!</h1><p className="mt-3 text-muted-foreground">Dina kommande pass och intresseanmälningar, samlade på ett ställe.</p></div><Button asChild><Link to="/uppdrag">Öppna mitt schema <ArrowRight className="h-4 w-4" /></Link></Button></div>
    {!approved && <Card><CardContent className="pt-6"><h2 className="text-lg">Din profil väntar på godkännande</h2><p className="mt-2 text-sm text-muted-foreground">När REKO har godkänt din profil kan du se öppna pass och anmäla intresse.</p><Button asChild variant="outline" className="mt-4"><Link to="/profil">Se min profil</Link></Button></CardContent></Card>}
    <div className="grid gap-6 md:grid-cols-2"><PassList title="Mina kommande pass" rows={overview.assigned} empty="Du har inga kommande tilldelade pass ännu." /><PassList title="Mina intresseanmälningar" rows={overview.applications} empty="Du har inga kommande intresseanmälningar som väntar på skolans val." /></div>
    {approved && <section className="grid gap-3"><h2 className="text-2xl">Pass för dig</h2><p className="text-sm text-muted-foreground">Pass inom dina tillgängliga tider visas först, sedan önskade ämnen. Du kan fortfarande se alla öppna pass i schemat.</p><PassList title="Rekommenderade pass" rows={overview.recommended} empty="Det finns inga lediga kommande pass att rekommendera just nu." availability={profile?.availability ?? null} subjects={profile?.subjects ?? []} /></section>}
    {rows.length === 100 && <p className="text-sm text-muted-foreground">Översikten bygger på de 100 första passen i ditt schema. Öppna schemat för hela listan.</p>}
  </div>;
}

function SchoolHome({ userId, schoolId }: { userId: string; schoolId: string }) {
  const { data } = useSuspenseQuery({
    queryKey: ["home-overview", userId, "school", schoolId],
    queryFn: async ({ signal }) => {
      const [school, assignments] = await Promise.all([
        supabase.from("schools").select("name").eq("id", schoolId).abortSignal(signal).maybeSingle(),
        supabase.rpc("school_assignments_page", { p_limit: 100, p_offset: 0 }).abortSignal(signal),
      ]);
      if (school.error || assignments.error) throw new Error("Kunde inte hämta skolans översikt");
      return { school: school.data, rows: assignments.data ?? [] };
    }, staleTime: 15_000,
  });
  const overview = schoolOverview(data.rows, stockholmNow());
  return <div className="grid gap-6">
    <div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><p className="mb-2 text-sm font-semibold text-muted-foreground">Skolans översikt</p><h1 className="break-words text-3xl md:text-4xl">{data.school?.name ?? "Välkommen tillbaka"}</h1><p className="mt-3 text-muted-foreground">Skapa vikariebehov, välj bland sökande och följ skolans kommande pass.</p></div><Button asChild><Link to="/skola" hash="nytt-vikariebehov"><Plus className="h-4 w-4" />Skapa ett pass</Link></Button></div>
    <Card className="bg-secondary/40"><CardContent className="pt-6"><h2 className="text-xl">Behöver ni en vikarie?</h2><p className="mt-2 text-muted-foreground">Ange ämne, datum och tider. Vikarier anmäler intresse och ni väljer vem som får passet.</p><Button asChild variant="outline" className="mt-4"><Link to="/skola" hash="nytt-vikariebehov">Lägg upp vikariebehov <ArrowRight className="h-4 w-4" /></Link></Button></CardContent></Card>
    <div className="grid gap-6 md:grid-cols-2"><PassList title="Pass med sökande" rows={overview.needsSelection} empty="Inga kommande öppna pass väntar på ert val av vikarie." school /><PassList title="Kommande pass" rows={overview.upcoming} empty="Ni har inga kommande pass ännu. Skapa ert första vikariebehov ovan." school /></div>
    <Button asChild variant="outline" className="w-fit"><Link to="/skola">Visa alla skolans pass <ArrowRight className="h-4 w-4" /></Link></Button>
    {data.rows.length === 100 && <p className="text-sm text-muted-foreground">Översikten bygger på skolans 100 senaste pass. Öppna skolans sida för hela listan.</p>}
  </div>;
}