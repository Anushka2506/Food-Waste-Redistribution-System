import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getFoodListings, createRequest, claimDelivery, FoodListing } from "@/lib/api";
import { FoodCard } from "@/components/FoodCard";
import { FoodMap } from "@/components/FoodMap";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { LayoutGrid, Map, Loader2 } from "lucide-react";

export const Route = createFileRoute("/food/")({
  head: () => ({ meta: [{ title: "Browse Food — ReNourish" }] }),
  component: FoodList,
});

function FoodList() {
  const { user, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [view, setView] = useState<"grid" | "map">("grid");
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    if (authLoading) return;
    if (!user) {
      navigate({ to: "/login" });
    } else {
      fetchListings();
      // Poll every 15 seconds to simulate realtime
      const interval = setInterval(fetchListings, 15000);
      return () => clearInterval(interval);
    }
  }, [user, authLoading, navigate]);

  const fetchListings = async () => {
    try {
      const data = await getFoodListings();
      console.log("[DEBUG] Food listings received:", data);
      setListings(data || []);
    } catch (error) {
      console.error("Failed to load food listings", error);
    } finally {
      setLoading(false);
    }
  };

  const requestFood = async (listingId: number) => {
    if (!user) return;
    if (role !== "ngo") {
      toast.error("Only NGOs can request food.");
      return;
    }
    try {
      await createRequest(listingId, "");
      toast.success("Request sent! The donor will review it.");
      fetchListings(); // Refresh locally
    } catch (error: any) {
      toast.error(error.message || "Failed to send request.");
    }
  };

  const handleAccept = async (requestId: number) => {
    try {
      await claimDelivery(requestId);
      toast.success("Delivery claimed!");
      fetchListings();
    } catch (error: any) {
      toast.error(error.message || "Failed to claim delivery.");
    }
  };

  if (authLoading || loading) return <div className="p-12 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Available food</h1>
          <p className="mt-1 text-muted-foreground">{listings.length} listing{listings.length !== 1 ? "s" : ""} ready for pickup</p>
        </div>
        <Tabs value={view} onValueChange={(v) => setView(v as any)}>
          <TabsList>
            <TabsTrigger value="grid"><LayoutGrid className="mr-1 h-4 w-4" /> Grid</TabsTrigger>
            <TabsTrigger value="map"><Map className="mr-1 h-4 w-4" /> Map</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="mt-8">
        {listings.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed p-16 text-center text-muted-foreground">
            No food available right now. Check back soon!
          </div>
        ) : view === "grid" ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((l) => (
              <FoodCard
                key={l.id}
                listing={l as any}
                actionLabel={
                  role === "ngo" && l.status === "AVAILABLE" ? "Request this" : 
                  role === "volunteer" && l.status === "REQUESTED" ? "Accept Delivery" : 
                  undefined
                }
                onAction={
                  role === "ngo" && l.status === "AVAILABLE" ? () => requestFood(l.id) : 
                  role === "volunteer" && l.status === "REQUESTED" && l.requestId ? () => handleAccept(l.requestId!) : 
                  undefined
                }
              />
            ))}
          </div>
        ) : (
          <FoodMap listings={listings as any} />
        )}
      </div>
    </div>
  );
}
