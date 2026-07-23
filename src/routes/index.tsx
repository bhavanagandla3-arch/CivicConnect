import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Bot, ClipboardCheck, MapPin, Phone, Sprout, Vote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SiteHeader } from "@/components/site-header";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smart Village Complaint Portal" },
      { name: "description", content: "Report village issues, track resolution and build better rural governance with AI-powered complaint management." },
      { property: "og:title", content: "Smart Village Complaint Portal" },
      { property: "og:description", content: "Report village issues, track resolution and build better rural governance with AI-powered complaint management." },
      { property: "og:url", content: "https://egramconnect.lovable.app/" },
    ],
    links: [{ rel: "canonical", href: "https://egramconnect.lovable.app/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Smart Village Complaint Portal",
          url: "https://egramconnect.lovable.app/",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Smart Village Complaint Portal",
          url: "https://egramconnect.lovable.app/",
          contactPoint: {
            "@type": "ContactPoint",
            telephone: "+1-800-XXX-XXXX",
            contactType: "customer support",
          },
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { t } = useI18n();
  const features = [
    { icon: Bot, title: t("feat1Title"), desc: t("feat1Desc") },
    { icon: ClipboardCheck, title: t("feat2Title"), desc: t("feat2Desc") },
    { icon: Vote, title: t("feat3Title"), desc: t("feat3Desc") },
    { icon: MapPin, title: t("feat4Title"), desc: t("feat4Desc") },
  ];
  const steps = [
    { n: 1, t: t("step1"), d: t("step1d") },
    { n: 2, t: t("step2"), d: t("step2d") },
    { n: 3, t: t("step3"), d: t("step3d") },
    { n: 4, t: t("step4"), d: t("step4d") },
  ];
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
        <div className="container mx-auto px-4 py-20 md:py-28 text-primary-foreground relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs backdrop-blur mb-6">
              <Sprout className="h-3.5 w-3.5" /> {t("tagline")}
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight tracking-tight">{t("appName")}</h1>
            <p className="mt-5 text-lg md:text-xl opacity-90">{t("heroSubtitle")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary">
                <Link to="/auth" search={{ tab: "signup" }}>{t("getStarted")}</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white">
                <Link to="/auth">{t("signIn")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b">
        <div className="container mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { v: "10,000+", l: t("totalComplaints") },
            { v: "92%", l: t("resolved") },
            { v: "48h", l: "Avg. response" },
            { v: "120+", l: "Villages" },
          ].map((s) => (
            <div key={s.l}>
              <div className="text-3xl md:text-4xl font-bold text-primary">{s.v}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center">{t("features")}</h2>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f) => (
            <Card key={f.title} className="border-border/60">
              <CardContent className="pt-6">
                <div className="rounded-lg bg-accent text-accent-foreground p-2.5 w-fit">
                  <f.icon className="h-5 w-5" />
                </div>
                <div className="mt-4 font-semibold">{f.title}</div>
                <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-muted/40 border-y">
        <div className="container mx-auto px-4 py-16">
          <h2 className="text-3xl font-bold text-center">{t("howItWorks")}</h2>
          <div className="mt-10 grid md:grid-cols-4 gap-4">
            {steps.map((s) => (
              <div key={s.n} className="rounded-xl bg-card border p-5">
                <div className="h-9 w-9 rounded-full bg-primary text-primary-foreground grid place-items-center font-bold">
                  {s.n}
                </div>
                <div className="mt-4 font-semibold">{s.t}</div>
                <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold">{t("contact")}</h2>
          <p className="mt-3 text-muted-foreground">{t("contactBlurb")}</p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm">
            <Phone className="h-4 w-4 text-primary" /> 1800-XXX-XXXX
          </div>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} {t("appName")}
      </footer>
    </div>
  );
}
