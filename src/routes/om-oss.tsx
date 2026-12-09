import { createFileRoute } from "@tanstack/react-router";
import { Building2, Code2, Megaphone } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/om-oss")({
  head: () => ({
    meta: [
      { title: "Om oss — REKO UF" },
      { name: "description", content: "REKO UF utvecklar en digital förmedlingstjänst som förenklar kontakten mellan gymnasieskolor och vikarier. Möt teamet bakom REKO." },
      { property: "og:title", content: "Om oss — REKO UF" },
      { property: "og:description", content: "REKO UF utvecklar en digital förmedlingstjänst som förenklar kontakten mellan gymnasieskolor och vikarier." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const team = [
  {
    name: "Wilmer Johansson",
    role: "VD",
    icon: Building2,
    text: "Ansvarar för företagets ledning, utveckling och övergripande riktning.",
  },
  {
    name: "Axel Wedel",
    role: "Ekonomi & Marknadsföring",
    icon: Megaphone,
    text: "Ansvarar för företagets ekonomi, marknadsföring och kundkontakt.",
  },
  {
    name: "Morris",
    role: "Programmerare & Produkt",
    icon: Code2,
    text: "Ansvarar för programmering, teknisk utveckling och produktens funktioner.",
  },
];

function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 md:py-20">
        <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">Om oss</span>
        <h1 className="mt-4 text-4xl font-bold text-foreground">Om oss</h1>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-foreground">Vi på REKO</h2>
          <div className="mt-4 space-y-4">
            <p className="leading-relaxed text-muted-foreground">
              REKO utvecklar en digital förmedlingstjänst som förenklar kontakten mellan skolor och vikarier. Skolor kan
              publicera sina behov, få svar från intresserade vikarier och själva välja vem de vill anlita.
            </p>
            <p className="leading-relaxed text-muted-foreground">
              Genom att samla processen på en plats vill vi ge skolorna bättre överblick och minska tiden som läggs på
              vikariehantering. Vi vill komplettera skolornas befintliga rutiner med en digital tjänst som samlar
              vikariebehov, tillgängliga kandidater och skolans egna kontakter.
            </p>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-foreground">Vår vision</h2>
          <div className="mt-4 space-y-4">
            <p className="leading-relaxed text-muted-foreground">
              Vår vision är att skapa en tjänst som gör skillnad för nästa generation. Vi vill ge studenter möjlighet att
              använda sina kunskaper praktiskt och skaffa värdefull arbetslivserfarenhet.
            </p>
            <p className="leading-relaxed text-muted-foreground">
              Samtidigt vill vi bidra till bättre förutsättningar för att elever ska få den undervisning och det stöd de
              behöver, även när ordinarie lärare är frånvarande.
            </p>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-foreground">Möt teamet bakom REKO</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {team.map((person) => (
              <Card key={person.name} className="border-border/70 bg-card shadow-soft">
                <CardContent className="pt-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-primary">
                    <person.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-extrabold text-foreground">{person.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-accent">{person.role}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{person.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-foreground">Det här tror vi på</h2>
          <Card className="mt-6 border-border/70 bg-card shadow-soft">
            <CardContent className="space-y-4 pt-6">
              <p className="leading-relaxed text-muted-foreground">
                Vi vill göra vikariehantering mer tillgänglig, personlig och överskådlig. Vårt mål är att skolor ska
                kunna lägga mindre tid på att hitta vikarier och mer tid på sitt viktiga arbete.
              </p>
              <p className="leading-relaxed text-muted-foreground">
                Vi tror på en tjänst som tar skolornas behov på allvar, med tydlig kommunikation och ett användarvänligt
                system.
              </p>
            </CardContent>
          </Card>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
