import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { MapPin } from "lucide-react";

export const Route = createFileRoute("/food/new")({
  head: () => ({ meta: [{ title: "New Listing — ReNourish" }] }),
  component: NewListing,
});

function NewListing() {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "", description: "", quantity: "",
    expiry_time: "", location_address: "",
    latitude: null as number | null, longitude: null as number | null,
  });

  useEffect(() => {
    if (!loading) {
      if (!user) navigate({ to: "/login" });
      else if (role !== "donor") {
        toast.error("Only donors can create listings.");
        navigate({ to: "/dashboard" });
      }
    }
  }, [user, role, loading, navigate]);

  const useMyLocation = () => {
    if (!navigator.geolocation) { toast.error("Geolocation not supported"); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, latitude: pos.coords.latitude, longitude: pos.coords.longitude }));
        toast.success("Location captured");
      },
      () => toast.error("Couldn't get location"),
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    const { error } = await supabase.from("food_listings").insert({
      donor_id: user.id,
      name: form.name,
      description: form.description,
      quantity: form.quantity,
      expiry_time: new Date(form.expiry_time).toISOString(),
      location_address: form.location_address,
      latitude: form.latitude,
      longitude: form.longitude,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Listing posted!");
      navigate({ to: "/food" });
    }
  };

  if (loading || !user) return <div className="container mx-auto p-12 text-center">Loading…</div>;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">Share surplus food</h1>
      <p className="mt-1 text-muted-foreground">Fill in the details so NGOs can find your donation.</p>

      <Card className="mt-6 p-6">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="name">Food name</Label>
            <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Vegetable curry, sandwiches" />
          </div>
          <div>
            <Label htmlFor="desc">Description (optional)</Label>
            <Textarea id="desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Anything NGOs should know — allergens, packaging, etc." />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="qty">Quantity</Label>
              <Input id="qty" required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="e.g. 20 meals, 5 kg" />
            </div>
            <div>
              <Label htmlFor="exp">Expiry date & time</Label>
              <Input id="exp" type="datetime-local" required value={form.expiry_time} onChange={(e) => setForm({ ...form, expiry_time: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="addr">Pickup address</Label>
            <Input id="addr" required value={form.location_address} onChange={(e) => setForm({ ...form, location_address: e.target.value })} placeholder="Street, city" />
          </div>
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" size="sm" onClick={useMyLocation}>
              <MapPin className="mr-1 h-4 w-4" /> Use my location
            </Button>
            {form.latitude && (
              <span className="text-xs text-muted-foreground">
                {form.latitude.toFixed(4)}, {form.longitude!.toFixed(4)}
              </span>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Posting…" : "Post listing"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
