import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, HeartHandshake, Leaf, MapPin, Truck, Users, Zap } from "lucide-react";
import heroImg from "@/assets/hero-food.jpg";
import { WorldNetwork } from "@/components/WorldNetwork";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ReNourish — Share Food, Save Lives" },
      { name: "description", content: "Join the movement to reduce food waste. Donors share excess food, NGOs request it, volunteers deliver." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[var(--gradient-hero)] opacity-95" />
        <img src={heroImg} alt="Hands sharing fresh food" className="absolute inset-0 h-full w-full object-cover mix-blend-overlay" width={1536} height={1024} />
        <div className="container relative mx-auto px-4 py-20 md:py-32">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-green-100/80 px-4 py-1.5 text-sm font-semibold text-[#166534] backdrop-blur-sm drop-shadow-sm border border-green-200">
              <Leaf className="h-4 w-4" /> Zero waste, full hearts
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight text-[#166534] drop-shadow-sm md:text-6xl">
              Turn surplus food<br />into shared meals.
            </h1>
            <p className="mt-6 text-lg text-[#166534]/90 drop-shadow-sm md:text-xl font-medium">
              ReNourish connects restaurants, hotels, and event organizers with NGOs and volunteers — so good food finds its way to people who need it.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild className="bg-[#166534] text-white font-bold hover:bg-[#166534]/90">
                <Link to="/signup">Join ReNourish <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="border-[#166534]/50 bg-white/50 text-[#166534] hover:bg-white/80">
                <Link to="/about">How it works</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b bg-background py-12">
        <div className="container mx-auto grid grid-cols-2 gap-6 px-4 md:grid-cols-4">
          {[
            { v: "1.3B", l: "tons wasted yearly" },
            { v: "828M", l: "people go hungry" },
            { v: "100%", l: "free to use" },
            { v: "3", l: "roles, one mission" },
          ].map((s) => (
            <div key={s.l} className="text-center">
              <div className="text-3xl font-extrabold text-primary md:text-4xl">{s.v}</div>
              <div className="mt-1 text-xs text-muted-foreground md:text-sm">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      <WorldNetwork />

      {/* Roles */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold md:text-4xl">Built for everyone in the chain</h2>
            <p className="mt-3 text-muted-foreground">Three roles. One simple workflow. Real impact.</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { icon: HeartHandshake, title: "Donors", desc: "Restaurants, hotels and event organizers list surplus food in seconds, with location and expiry.", color: "bg-primary/10 text-primary" },
              { icon: Users, title: "NGOs", desc: "Browse available food on a live map, request what you need, and coordinate pickup.", color: "bg-accent/10 text-accent" },
              { icon: Truck, title: "Volunteers", desc: "Pick up approved donations and deliver them to NGOs. Track your impact in one place.", color: "bg-success/10 text-success" },
            ].map((r) => (
              <Card key={r.title} className="border-2 p-8 transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]">
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${r.color}`}>
                  <r.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-5 text-xl font-bold">{r.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{r.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How */}
      <section className="bg-muted/40 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold md:text-4xl">How ReNourish works</h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { n: "01", icon: Zap, t: "List surplus food", d: "Donors post food details — name, quantity, expiry, and pickup location." },
              { n: "02", icon: MapPin, t: "Request & approve", d: "NGOs see live listings on a map, send a request, and donors approve." },
              { n: "03", icon: Truck, t: "Deliver & rate", d: "Volunteers claim deliveries, mark them complete, and everyone leaves a rating." },
            ].map((s) => (
              <div key={s.n} className="relative">
                <div className="text-6xl font-extrabold text-primary/15">{s.n}</div>
                <s.icon className="absolute right-4 top-4 h-8 w-8 text-primary" />
                <h3 className="mt-2 text-xl font-bold">{s.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="rounded-3xl bg-[var(--gradient-hero)] p-10 text-center md:p-16">
            <h2 className="text-3xl font-bold text-[#166534] md:text-4xl">Ready to share what you have?</h2>
            <p className="mx-auto mt-3 max-w-xl text-[#166534]/90 font-medium">Sign up in under a minute. Pick your role. Start making a difference today.</p>
            <Button size="lg" asChild className="mt-6 bg-[#166534] text-white font-bold hover:bg-[#166534]/90">
              <Link to="/signup">Get started free <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <div className="container mx-auto px-4">© {new Date().getFullYear()} ReNourish. Built with love to end food waste.</div>
      </footer>
    </>
  );
}
