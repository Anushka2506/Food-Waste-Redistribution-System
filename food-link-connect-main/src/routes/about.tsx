import { createFileRoute, Link } from "@tanstack/react-router";
import { HeartHandshake, Truck, Users } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — ReNourish" },
      { name: "description", content: "Learn how ReNourish connects food donors, NGOs, and volunteers." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-bold md:text-5xl">About ReNourish</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        Every day, perfectly good food is thrown away while millions go hungry. ReNourish bridges that gap with a simple, role-based platform.
      </p>

      <div className="mt-12 space-y-8">
        {[
          { icon: HeartHandshake, t: "For Donors", d: "Restaurants, hotels, and event organizers can list excess food with details like quantity, expiry, and location — all in seconds." },
          { icon: Users, t: "For NGOs", d: "Browse available donations in your area on a live map, send requests directly to donors, and manage incoming food easily." },
          { icon: Truck, t: "For Volunteers", d: "Accept delivery tasks, mark pickups and drop-offs, and help close the loop between surplus and need." },
        ].map((b) => (
          <div key={b.t} className="flex gap-4 rounded-2xl border bg-card p-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <b.icon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">{b.t}</h3>
              <p className="mt-1 text-muted-foreground">{b.d}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl bg-muted p-8 text-center">
        <h2 className="text-2xl font-bold">Join us today</h2>
        <p className="mt-2 text-muted-foreground">Free, simple, impactful.</p>
        <Link to="/signup" className="mt-4 inline-block rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90">
          Create your account
        </Link>
      </div>
    </div>
  );
}
