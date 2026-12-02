import { createFileRoute } from "@tanstack/react-router";
import { AppHeader } from "@/components/AppHeader";
import { PublicFooter } from "@/components/PublicFooter";

export const Route = createFileRoute("/integritetspolicy")({
  head: () => ({
    meta: [
      { title: "Integritetspolicy — REKO UF" },
      { name: "description", content: "Hur REKO UF lagrar och behandlar dina personuppgifter." },
      { property: "og:title", content: "Integritetspolicy — REKO UF" },
      { property: "og:description", content: "Hur REKO UF lagrar och behandlar dina personuppgifter." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrivacyPage,
});

const sections: { title: string; body: string[] }[] = [
  {
    title: "Vem ansvarar för dina uppgifter",
    body: [
      "REKO UF är personuppgiftsansvarig. REKO UF är en förmedlingstjänst: vi kopplar ihop gymnasieskolor med vikarier. Vi är inte arbetsgivare och hyr inte ut personal — anställningen sker mellan skolan och vikarien. Vi tar aldrig betalt av vikarier.",
      "Kontakt: REKO UF, hej@rekoweb.com.",
    ],
  },
  {
    title: "Vilka uppgifter vi sparar",
    body: [
      "Namn, mejladress och telefonnummer. Som vikarie även adress, ämnen, tillgänglighet, dina intresseanmälningar samt ditt CV och din profilbild om du laddar upp dem. Hemadressen visas inte för skolor.",
      "Vi sparar inte ditt utdrag ur belastningsregistret. Du visar upp originalet och vi noterar bara att det är kontrollerat och när.",
      "Skolor och lärare: skolans namn, kontaktperson, kontaktuppgifter och adress.",
      "Du måste vara 18 år eller äldre för att bli vikarie.",
    ],
  },
  {
    title: "Varför vi får spara dem",
    body: [
      "Uppgifterna behövs för att tjänsten ska fungera — att matcha vikariebehov med vikarier (avtal, artikel 6.1 b i dataskyddsförordningen).",
      "Användningsloggen sparas för att förbättra tjänsten (berättigat intresse, artikel 6.1 f). Den är pseudonymiserad och innehåller aldrig namn, mejl, telefonnummer eller postnummer.",
      "När du skapar ett vikariekonto och godkänner integritetspolicyn samtycker du till att skolor du anmält intresse till eller fått uppdrag hos kan läsa ditt uppladdade CV och se din uppladdade profilbild (samtycke, artikel 6.1 a i dataskyddsförordningen). Uppladdning är frivillig. Du kan när som helst ta tillbaka delningen genom att ta bort CV:t eller bilden från din profil.",
    ],
  },
  {
    title: "Vem som får del av uppgifterna",
    body: [
      "Skolor får granska behöriga sökandes namn, profil, profilbild och CV inför val av vikarie. Hemadressen delas inte. Skolan ser bara CV och profilbild om vikarien laddat upp dem och godkänt integritetspolicyn.",
      "Vi använder Lovable och Supabase för webbplats, inloggning, databas och privat fillagring samt en mejltjänst för kontomeddelanden och bokningsbesked. Kontakta oss för uppgifter om personuppgiftsbiträden och lagringsplats. Avstånd används inte för att filtrera vikarieuppdrag.",
    ],
  },
  {
    title: "Hur länge vi sparar dem",
    body: [
      "Kontouppgifter sparas för att driva ditt konto och hantera uppdrag. Du kan begära radering genom att kontakta oss. Radering av kontouppgifter och filer hanteras separat från uppdragshistorik för att avslutade uppdrag inte ska öppnas igen.",
      "Det finns en administrativ rutin för att rensa användningsloggar äldre än 12 månader. Automatiska lagringstider för övriga uppgifter fastställs av REKO; kontakta oss för besked om vilka uppgifter som finns kvar om dig.",
    ],
  },
  {
    title: "Dina rättigheter",
    body: [
      "Du har rätt att få veta vilka uppgifter vi har om dig, få dem rättade eller raderade, invända mot behandlingen och få ut dem i ett läsbart format. Du ändrar det mesta själv på din profilsida — kontakta oss för resten.",
      "Är du missnöjd med hur vi hanterar dina uppgifter kan du klaga hos Integritetsskyddsmyndigheten (IMY), imy.se.",
    ],
  },
  {
    title: "Kakor",
    body: [
      "Nödvändig lagring används för att du ska kunna vara inloggad. Inga reklamkakor.",
      "Om du godkänner analys mäter vi anonymt hur sidan används: vilka sidor du besöker, var du klickar, hur långt du scrollar, hur länge du stannar, om formulär påbörjas eller skickas samt enhetstyp. Vi sparar aldrig vad du skriver, inga lösenord och ingen koppling till ditt konto. Ett slumpmässigt besöks-id sparas i webbläsaren tills fliken stängs.",
      "Den rättsliga grunden är ditt samtycke. Uppgifterna raderas efter 90 dagar. Du kan när som helst ändra ditt val via ”Cookie-inställningar” längst ned på sidan, och en webbläsarsignal om att inte spåras (Global Privacy Control) respekteras alltid.",
    ],
  },
];

function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 md:py-20">
        <h1 className="text-4xl font-bold text-foreground">Integritetspolicy</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Här förklarar vi vilka uppgifter REKO UF sparar, varför vi sparar dem och vilka rättigheter du har.
        </p>
        <div className="mt-10 space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-bold text-foreground">{section.title}</h2>
              <div className="mt-3 space-y-3">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="leading-relaxed text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
