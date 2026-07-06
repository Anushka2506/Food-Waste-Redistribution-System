import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getMyFoodListings, addFood, deleteFood, getRequests, approveRequest, rejectRequest, FoodListing } from "@/lib/api";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Package, CheckCircle2, Clock, Trash2, MapPin, Plus, Loader2 } from "lucide-react";

export const Route = createFileRoute("/donor-dashboard")({
  head: () => ({ meta: [{ title: "Donor Dashboard — ReNourish" }] }),
  component: DonorDashboard,
});

function DonorDashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [category, setCategory] = useState("Veg");
  const [locationAddress, setLocationAddress] = useState("");
  const [expiryTime, setExpiryTime] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user || role !== "donor") {
      navigate({ to: "/login", replace: true });
    } else {
      loadData();
    }
  }, [user, role, authLoading, navigate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [l, r] = await Promise.all([getMyFoodListings(), getRequests()]);
      setListings(l || []);
      setRequests(r || []);
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await approveRequest(id);
      toast.success("Request approved!");
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to approve request");
    }
  };

  const handleReject = async (id: number) => {
    try {
      await rejectRequest(id);
      toast.success("Request rejected");
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to reject request");
    }
  };

  const handleAddFood = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addFood({
        name,
        quantity,
        category,
        locationAddress,
        expiryTime: expiryTime || undefined,
        description,
      });
      toast.success("Food listing added successfully!");
      setIsModalOpen(false);
      // Reset form
      setName(""); setQuantity(""); setCategory("Veg"); 
      setLocationAddress(""); setExpiryTime(""); setDescription("");
      // Refresh
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to add food");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    try {
      await deleteFood(id);
      toast.success("Listing deleted");
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete");
    }
  };

  if (authLoading || loading) return <div className="p-12 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></div>;

  const stats = {
    total: listings.length,
    available: listings.filter(l => l.status === "AVAILABLE").length,
    delivered: listings.filter(l => l.status === "DELIVERED").length,
    requests: requests.length,
  };

  return (
    <div className="container mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold">Donor Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Welcome back, {user?.name}</p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2">
              <Plus className="h-5 w-5" /> Add Food
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add Food Listing</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddFood} className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Food Name</Label>
                <Input id="name" value={name} onChange={(e: any) => setName(e.target.value)} required placeholder="e.g., Rice and Dal" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input id="quantity" value={quantity} onChange={(e: any) => setQuantity(e.target.value)} required placeholder="e.g., 20 servings" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Veg">Veg</SelectItem>
                      <SelectItem value="Non-Veg">Non-Veg</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Pickup Location</Label>
                <Input id="location" value={locationAddress} onChange={(e: any) => setLocationAddress(e.target.value)} required placeholder="Full address" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="expiry">Expiry Time (Optional)</Label>
                <Input id="expiry" type="datetime-local" value={expiryTime} onChange={(e: any) => setExpiryTime(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="desc">Description (Optional)</Label>
                <Input id="desc" value={description} onChange={(e: any) => setDescription(e.target.value)} placeholder="Any specific details" />
              </div>
              <Button type="submit" disabled={isSubmitting} className="mt-2">
                {isSubmitting ? "Adding..." : "Post Listing"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.total}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.available}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Requests</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.requests}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Delivered</CardTitle>
            <Package className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.delivered}</div></CardContent>
        </Card>
      </div>

      {/* My Listings */}
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 text-xl font-bold">My Listings</h2>
          {listings.length === 0 ? (
            <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
              No food listed yet. Click "Add Food" to get started.
            </div>
          ) : (
            <div className="grid gap-4">
              {listings.map(l => (
                <Card key={l.id} className="flex flex-col">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="line-clamp-1">{l.name}</CardTitle>
                        <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3" /> <span className="line-clamp-1">{l.locationAddress}</span>
                        </div>
                      </div>
                      <Badge variant={l.status === 'AVAILABLE' ? 'default' : 'secondary'} className="capitalize">
                        {l.status.replace("_", " ").toLowerCase()}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 pb-3 text-sm">
                    <div className="flex gap-2">
                      <Badge variant="outline">{l.quantity}</Badge>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-0 justify-end">
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(l.id)} className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="mb-4 text-xl font-bold">Active Requests</h2>
          {requests.length === 0 ? (
            <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
              No requests received yet.
            </div>
          ) : (
            <div className="grid gap-4">
              {requests.map(r => (
                <Card key={r.id} className="overflow-hidden border-l-4 border-l-primary/40">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{r.requesterName} wants {r.foodName}</CardTitle>
                      <Badge className="capitalize" variant="outline">{r.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="text-sm pb-2">
                    <p className="italic text-muted-foreground">"{r.message || "No message provided"}"</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
