import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export const Route = createFileRoute("/deliveries/mine")({
  head: () => ({ meta: [{ title: "My Deliveries — ReNourish" }] }),
  component: MyDeliveries,
});

function MyDeliveries() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => { if (!loading && !user) navigate({ to: "/login" }); }, [user, loading, navigate]);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("deliveries")
      .select("*, food_requests(*, food_listings(*))")
      .eq("volunteer_id", user.id)
      .order("created_at", { ascending: false });
    setItems(data ?? []);
  };
  useEffect(() => { load(); }, [user]);

  const advance = async (d: any, next: "picked_up" | "delivered") => {
    const updates: any = { status: next };
    if (next === "delivered") updates.completed_at = new Date().toISOString();
    const { error } = await supabase.from("deliveries").update(updates).eq("id", d.id);
    if (error) { toast.error(error.message); return; }
    if (next === "delivered") {
      await supabase.from("food_listings").update({ status: "delivered" }).eq("id", d.food_requests.listing_id);
    }
    toast.success(`Marked as ${next.replace("_", " ")}`);
    load();
  };

  if (loading || !user) return <div className="container mx-auto p-12 text-center">Loading…</div>;

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">My deliveries</h1>
      <p className="mt-1 text-muted-foreground">Track and complete your assigned pickups.</p>

      <div className="mt-8 grid gap-4">
        {items.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed p-16 text-center text-muted-foreground">
            No deliveries yet. Check the requests page for open ones.
          </div>
        ) : items.map((d) => {
          const listing = d.food_requests?.food_listings;
          return (
            <Card key={d.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold">{listing?.name}</h3>
                    <Badge variant="outline" className="capitalize">{d.status.replace("_", " ")}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{listing?.quantity} • {listing?.location_address}</p>
                </div>
                <div className="flex gap-2">
                  {d.status === "assigned" && (
                    <Button size="sm" onClick={() => advance(d, "picked_up")}>Mark picked up</Button>
                  )}
                  {d.status === "picked_up" && (
                    <Button size="sm" onClick={() => advance(d, "delivered")}>Mark delivered</Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
