import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { HeartHandshake, Truck, Users } from "lucide-react";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — ReNourish" }] }),
  component: Signup,
});

type AppRole = "donor" | "ngo" | "volunteer";

const roles: { value: AppRole; label: string; desc: string; icon: any }[] = [
  { value: "donor", label: "Donor", desc: "I have surplus food to share", icon: HeartHandshake },
  { value: "ngo", label: "NGO", desc: "I distribute food to those in need", icon: Users },
  { value: "volunteer", label: "Volunteer", desc: "I can help deliver food", icon: Truck },
];

function Signup() {
  const { registerUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<AppRole | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) return;
    setLoading(true);
    setError("");
    try {
      const data = await registerUser({
        name: fullName,
        email,
        password,
        role: role.toUpperCase(),
      });
      toast.success("Account created!");
      navigate({ to: `/${data.role.toLowerCase()}-dashboard` });
    } catch (err: any) {
      setError(err.message || "Failed to create account");
      toast.error(err.message || "Failed to create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto flex min-h-[80vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg p-8">
        <h1 className="text-2xl font-bold">Join ReNourish</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {step === 1 ? "Choose your role to get started" : "Create your account"}
        </p>

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {step === 1 ? (
          <div className="mt-6 space-y-3">
            {roles.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => { setRole(r.value); setStep(2); }}
                className="flex w-full items-center gap-4 rounded-xl border-2 p-4 text-left transition-all hover:border-primary hover:bg-primary/5"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <r.icon className="h-6 w-6" />
                </div>
                <div>
                  <div className="font-semibold">{r.label}</div>
                  <div className="text-sm text-muted-foreground">{r.desc}</div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="rounded-lg bg-muted/60 px-3 py-2 text-sm">
              Signing up as <strong>{roles.find((r) => r.value === role)?.label}</strong>{" "}
              <button type="button" onClick={() => setStep(1)} className="ml-2 text-primary hover:underline">change</button>
            </div>
            <div>
              <Label htmlFor="signup-name">Full name</Label>
              <input
                id="signup-name"
                name="fullname"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="off"
                placeholder="Your full name"
                className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
            <div>
              <Label htmlFor="signup-email">Email</Label>
              <input
                id="signup-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
                placeholder="you@example.com"
                className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
            <div>
              <Label htmlFor="signup-password">Password</Label>
              <input
                id="signup-password"
                name="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="off"
                placeholder="Min. 6 characters"
                className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50"
            >
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>
        )}

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already have an account? <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
        </p>
      </Card>
    </div>
  );
}
