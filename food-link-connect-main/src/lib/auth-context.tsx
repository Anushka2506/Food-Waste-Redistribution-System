import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { getStoredUser, clearAuth, loginUser as apiLoginUser, registerUser as apiRegisterUser, AuthResponse } from "@/lib/api";

export type AppRole = "donor" | "ngo" | "volunteer";

export interface AppUser {
  id: number;
  name: string;
  email: string;
}

interface AuthContextType {
  user: AppUser | null;
  role: AppRole | null;
  loading: boolean;
  loginUser: (email: string, pass: string) => Promise<AuthResponse>;
  registerUser: (payload: any) => Promise<AuthResponse>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = getStoredUser();
    if (stored) {
      setUser({ id: stored.id, name: stored.name, email: stored.email });
      setRole(stored.role as AppRole);
    }
    setLoading(false);
  }, []);

  const loginUser = async (email: string, pass: string) => {
    const data = await apiLoginUser(email, pass);
    setUser({ id: data.userId, name: data.name, email: data.email });
    setRole(data.role as AppRole);
    return data;
  };

  const registerUser = async (payload: any) => {
    const data = await apiRegisterUser(payload);
    setUser({ id: data.userId, name: data.name, email: data.email });
    setRole(data.role as AppRole);
    return data;
  };

  const signOut = () => {
    clearAuth();
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, loginUser, registerUser, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
