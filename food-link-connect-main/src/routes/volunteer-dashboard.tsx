import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getRequests, claimDelivery, completeDelivery, getMyDeliveries, FoodRequest, Delivery } from "@/lib/api";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Truck, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/volunteer-dashboard")({
  head: () => ({ meta: [{ title: "Volunteer Dashboard — ReNourish" }] }),
  component: VolunteerDashboard,
});

function VolunteerDashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<FoodRequest[]>([]);
  const [myDeliveries, setMyDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user || role !== "volunteer") {
      navigate({ to: "/login", replace: true });
    } else {
      fetchData();
    }
  }, [user, role, authLoading, navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [reqData, deliveryData] = await Promise.all([
        getRequests(),
        getMyDeliveries()
      ]);
      setRequests(reqData || []);
      setMyDeliveries(deliveryData || []);
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id: number) => {
    try {
      await claimDelivery(id);
      toast.success("Delivery claimed!");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to claim delivery");
    }
  };

  const handleComplete = async (id: number) => {
    try {
      await completeDelivery(id);
      toast.success("Food delivered successfully!");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to complete delivery");
    }
  };

  if (authLoading || loading) return <div className="p-12 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></div>;

  const available = requests.filter(r => r.status === "REQUESTED");
  const myActive = myDeliveries.filter(d => d.status === "claimed" || d.status === "in_progress");

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Volunteer Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Available and active pickups for delivery.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Available section */}
        <div>
          <h2 className="mb-4 text-xl font-bold flex items-center gap-2">
            <Truck className="h-5 w-5" /> Available Pickups
          </h2>
          {available.length === 0 ? (
            <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
              No new food requests at the moment.
            </div>
          ) : (
            <div className="space-y-4">
              {available.map(r => (
                <Card key={r.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{r.foodName}</CardTitle>
                    <p className="text-sm text-muted-foreground">{r.foodLocation}</p>
                  </CardHeader>
                  <CardContent className="text-sm">
                    <p><strong>NGO:</strong> {r.requesterName}</p>
                    <p><strong>Quantity:</strong> {r.foodQuantity}</p>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={() => handleAccept(r.id)} className="w-full">Accept Delivery</Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Active section */}
        <div>
          <h2 className="mb-4 text-xl font-bold flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" /> My Active Deliveries
          </h2>
          {myActive.length === 0 ? (
            <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
              No active deliveries. Accept one from the left.
            </div>
          ) : (
            <div className="space-y-4">
              {myActive.map(r => (
                <Card key={r.id} className="border-l-4 border-l-success">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{r.foodName}</CardTitle>
                      <Badge>Accepted</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="text-sm">
                    <p className="text-muted-foreground">{r.foodLocation}</p>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={() => handleComplete(r.id)} className="w-full">Mark as Delivered</Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
