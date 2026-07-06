import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getRequests, approveRequest, rejectRequest, claimDelivery, FoodRequest } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Check, X, Loader2 } from "lucide-react";

export const Route = createFileRoute("/requests")({
  head: () => ({ meta: [{ title: "Requests — ReNourish" }] }),
  component: Requests,
});

function Requests() {
  const { user, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<FoodRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    if (authLoading) return;
    if (!user) {
      navigate({ to: "/login" });
    } else {
      load();
    }
  }, [user, authLoading, navigate]);

  const load = async () => {
    try {
      const data = await getRequests();
      setItems(data);
    } catch (error) {
      toast.error("Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  const updateRequest = async (id: number, status: "approved" | "rejected") => {
    try {
      if (status === "approved") {
        await approveRequest(id);
      } else {
        await rejectRequest(id);
      }
      toast.success(`Request ${status}`);
      load();
    } catch (error: any) {
      toast.error(error.message || `Failed to ${status} request`);
    }
  };

  const handleAccept = async (id: number) => {
    try {
      await claimDelivery(id);
      toast.success("Delivery claimed!");
      load();
    } catch (error: any) {
      toast.error(error.message || "Failed to claim delivery");
    }
  };

  if (authLoading || loading) return <div className="p-12 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">{role === "donor" ? "Incoming requests" : role === "ngo" ? "My requests" : "Open deliveries"}</h1>
      <p className="mt-1 text-muted-foreground">
        {role === "donor" && "Approve or reject food requests from NGOs."}
        {role === "ngo" && "Track requests you've sent to donors."}
        {role === "volunteer" && "Approved requests waiting for a delivery volunteer."}
      </p>

      <div className="mt-8 grid gap-4">
        {items.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed p-16 text-center text-muted-foreground">No requests yet.</div>
        ) : items.map((r) => {
          return (
            <Card key={r.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold">{r.foodName}</h3>
                    <Badge variant="outline" className="capitalize">{r.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{r.foodQuantity} • {r.foodLocation}</p>
                </div>
                <div className="flex gap-2">
                  {role === "donor" && r.status === "REQUESTED" && (
                    <>
                      <Button size="sm" onClick={() => updateRequest(r.id, "approved")}>
                        <Check className="mr-1 h-4 w-4" /> Approve
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updateRequest(r.id, "rejected")}>
                        <X className="mr-1 h-4 w-4" /> Reject
                      </Button>
                    </>
                  )}
                  {role === "volunteer" && r.status === "REQUESTED" && (
                    <Button size="sm" onClick={() => handleAccept(r.id)}>
                      <Check className="mr-1 h-4 w-4" /> Deliver This
                    </Button>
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
