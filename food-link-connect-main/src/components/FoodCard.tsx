import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, MapPin, Package, AlertTriangle } from "lucide-react";
import { formatDistanceToNow, isPast, differenceInHours } from "date-fns";

export interface FoodListing {
  id: number;
  name: string;
  description: string | null;
  quantity: string;
  expiryTime: string | null;
  locationAddress: string;
  status: "AVAILABLE" | "REQUESTED" | "IN_DELIVERY" | "DELIVERED";
  donorId: number;
  donorName?: string;
}

const statusColors = {
  AVAILABLE: "bg-success/15 text-success border-success/30",
  REQUESTED: "bg-warning/15 text-warning-foreground border-warning/30",
  IN_DELIVERY: "bg-accent/15 text-accent border-accent/30",
  DELIVERED: "bg-muted text-muted-foreground border-border",
};

export function FoodCard({ listing, onAction, actionLabel, disabled }: {
  listing: FoodListing;
  onAction?: () => void;
  actionLabel?: string;
  disabled?: boolean;
}) {
  const expiry = listing.expiryTime ? new Date(listing.expiryTime) : null;
  const expired = expiry ? isPast(expiry) : false;
  const expiringSoon = expiry && !expired && differenceInHours(expiry, new Date()) < 6;

  return (
    <Card className="overflow-hidden transition-all hover:shadow-[var(--shadow-elevated)]">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold leading-tight">{listing.name}</h3>
          <Badge variant="outline" className={statusColors[listing.status]}>
            {listing.status.replace("_", " ")}
          </Badge>
        </div>
        {listing.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{listing.description}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-2 pb-3 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Package className="h-4 w-4 text-primary" />
          <span>{listing.quantity}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="h-4 w-4 text-primary" />
          <span className="line-clamp-1">{listing.locationAddress}</span>
        </div>
        <div className={`flex items-center gap-2 ${expired ? "text-destructive" : expiringSoon ? "text-warning-foreground" : "text-muted-foreground"}`}>
          {(expired || expiringSoon) ? <AlertTriangle className="h-4 w-4" /> : <Clock className="h-4 w-4 text-primary" />}
          <span>
            {expiry ? (
              <>
                {expired ? "Expired " : "Expires "}
                {formatDistanceToNow(expiry, { addSuffix: true })}
              </>
            ) : (
              "No expiry set"
            )}
          </span>
        </div>
      </CardContent>
      {onAction && actionLabel && (
        <CardFooter className="pt-0">
          <Button onClick={onAction} disabled={disabled || expired} className="w-full" size="sm">
            {actionLabel}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
