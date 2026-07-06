import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/dashboard")({
  component: DashboardDispatcher,
});

function DashboardDispatcher() {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user || !role) {
      navigate({ to: "/login", replace: true });
    } else {
      navigate({ to: `/${role}-dashboard`, replace: true });
    }
  }, [user, role, loading, navigate]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="text-center text-muted-foreground">Redirecting to your dashboard...</div>
    </div>
  );
}
