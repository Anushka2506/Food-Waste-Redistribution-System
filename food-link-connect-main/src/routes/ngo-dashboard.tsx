import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getRequests, FoodRequest } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ListOrdered, CheckCircle2, Search } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/ngo-dashboard")({
  head: () => ({ meta: [{ title: "NGO Dashboard — ReNourish" }] }),
  component: NgoDashboard,
});

function NgoDashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<FoodRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user || role !== "ngo") {
      navigate({ to: "/login", replace: true });
    } else {
      fetchRequests();
    }
  }, [user, role, authLoading, navigate]);

  const fetchRequests = async () => {
    try {
      const data = await getRequests();
      setRequests(data);
    } catch (error) {
      toast.error("Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) return <div className="p-12 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></div>;

  const stats = {
    total: requests.length,
    requested: requests.filter(r => r.status === "REQUESTED").length,
    delivered: requests.filter(r => r.status === "DELIVERED").length,
  };

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold">NGO Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Welcome back, {user?.name}</p>
        </div>
        <Button size="lg" className="gap-2" asChild>
          <Link to="/food">
            <Search className="h-5 w-5" /> Browse Food
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <ListOrdered className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.total}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Loader2 className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.requested}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Delivered</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.delivered}</div></CardContent>
        </Card>
      </div>

      <div className="mt-10">
        <h2 className="mb-4 text-xl font-bold">My Requests</h2>
        {requests.length === 0 ? (
          <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
            No requests yet. Click "Browse Food" to find available listings.
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {requests.map(r => (
              <Card key={r.id} className="p-5">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="font-semibold">{r.foodName}</h3>
                    <div className="text-sm text-muted-foreground">Qty: {r.foodQuantity} • {r.foodLocation}</div>
                  </div>
                  <Badge variant={r.status === 'DELIVERED' ? 'default' : 'outline'} className="capitalize">
                    {r.status.toLowerCase()}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
