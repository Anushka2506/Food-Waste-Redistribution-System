// ============================================================
// Central API service — all calls go to the Spring Boot backend
// ============================================================

const BASE_URL = import.meta.env.VITE_API_URL || "/api";


// ─── Token helpers ────────────────────────────────────────────
export function getToken(): string | null {
  return localStorage.getItem("renourish_token");
}

export function getStoredUser() {
  const raw = localStorage.getItem("renourish_user");
  return raw ? JSON.parse(raw) : null;
}

function storeAuth(data: AuthResponse) {
  localStorage.setItem("renourish_token", data.token);
  localStorage.setItem("renourish_user", JSON.stringify({
    id: data.userId,
    name: data.name,
    email: data.email,
    role: data.role,
  }));
}

export function clearAuth() {
  localStorage.removeItem("renourish_token");
  localStorage.removeItem("renourish_user");
}

// ─── Base fetch wrapper ────────────────────────────────────────
async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

  try {
    const res = await fetch(`${BASE_URL}${path}`, { 
      ...options, 
      headers,
      signal: controller.signal 
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Request failed" }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }

    return res.json();
  } catch (error: any) {
    console.error(`[API] Error calling ${path}:`, error.message);
    if (error.message === "Failed to fetch") {
      console.warn(`[API] Backend unreachable at ${path}. Returning empty/null fallback.`);
      if (path.includes("/auth")) {
        throw new Error("Backend is unreachable. Please make sure the server is running on port 5000.");
      }
      // Return empty array for list endpoints, or null for others
      if (path.includes("/all") || path.includes("/my") || path.includes("/mine")) {
        return [] as any;
      }
      return null as any;
    }
    throw error;
  }
}

// ─── Types ───────────────────────────────────────────────────
export interface AuthResponse {
  token: string;
  userId: number;
  name: string;
  email: string;
  role: "donor" | "ngo" | "volunteer";
}

export interface FoodListing {
  id: number;
  name: string;
  description: string | null;
  category: string;
  quantity: string;
  locationAddress: string;
  latitude: number | null;
  longitude: number | null;
  expiryTime: string | null;
  status: "AVAILABLE" | "REQUESTED" | "IN_DELIVERY" | "DELIVERED";
  donorId: number;
  donorName: string;
  createdAt: string;
  requestId?: number;
}

export interface FoodRequest {
  id: number;
  status: "REQUESTED" | "ACCEPTED" | "DELIVERED";
  message: string;
  createdAt: string;
  foodId: number;
  foodName: string;
  foodQuantity: string;
  foodLocation: string;
  requesterId: number;
  requesterName: string;
  deliveryStatus?: string;
}

export interface Delivery {
  id: number;
  status: "claimed" | "in_progress" | "completed";
  requestId: number;
  foodName: string;
  foodLocation: string;
  createdAt: string;
}

// ─── Auth ────────────────────────────────────────────────────
const MOCK_USER: AuthResponse = {
  token: "mock-jwt-token",
  userId: 1,
  name: "Demo User",
  email: "demo@example.com",
  role: "donor"
};

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  role: "DONOR" | "NGO" | "VOLUNTEER";
}): Promise<AuthResponse> {
  console.log("[API] Calling registration for:", payload.email);
  try {
    const data = await apiFetch<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    
    if (data) {
      console.log("[API] Registration successful!", data);
      storeAuth(data);
    }
    return data;
  } catch (error: any) {
    console.error("[API] Registration error:", error.message);
    if (error.name === "AbortError") {
      throw new Error("Registration request timed out. Please check your connection.");
    }
    throw error;
  }
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  console.log("[API] Calling login for email:", email);
  try {
    const data = await apiFetch<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    
    if (data) {
      console.log("[API] Login successful!", data);
      storeAuth(data);
    }
    return data;
  } catch (error: any) {
    console.error("[API] Login error:", error.message);
    if (error.name === "AbortError") {
      throw new Error("Login request timed out. Please check your connection.");
    }
    throw error;
  }
}

// ─── Food ────────────────────────────────────────────────────
export async function getFoodListings(): Promise<FoodListing[]> {
  try {
    return await apiFetch<FoodListing[]>("/food/all");
  } catch (error: any) {
    if (error.message === "Failed to fetch") {
      console.warn("[API] Backend unreachable. Falling back to MOCK FOOD LISTINGS.");
      return [
        {
          id: 1,
          name: "Fresh Vegetables (Mock)",
          description: "Demo data: Backend is offline",
          category: "Produce",
          quantity: "5 kg",
          locationAddress: "Mock Location, New Delhi",
          status: "available",
          donorId: 1,
          donorName: "Mock Donor",
          createdAt: new Date().toISOString(),
          expiryTime: new Date(Date.now() + 86400000).toISOString(),
          latitude: 28.6139,
          longitude: 77.2090
        }
      ] as any;
    }
    throw error;
  }
}

export async function getFoodById(id: number): Promise<FoodListing> {
  return apiFetch<FoodListing>(`/food/${id}`);
}

export async function getMyFoodListings(): Promise<FoodListing[]> {
  return apiFetch<FoodListing[]>("/food/my");
}

export async function addFood(payload: {
  name: string;
  description?: string;
  category: string;
  quantity: string;
  locationAddress: string;
  latitude?: number;
  longitude?: number;
  expiryTime?: string;
}): Promise<FoodListing> {
  return apiFetch<FoodListing>("/food/add", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteFood(id: number): Promise<{ success: boolean }> {
  return apiFetch<{ success: boolean }>(`/food/${id}`, { method: "DELETE" });
}

// ─── Requests ────────────────────────────────────────────────
export async function getRequests(): Promise<FoodRequest[]> {
  return apiFetch<FoodRequest[]>("/request/all");
}

export async function createRequest(foodId: number, message = ""): Promise<FoodRequest> {
  return apiFetch<FoodRequest>("/request/create", {
    method: "POST",
    body: JSON.stringify({ foodId, message }),
  });
}

export async function acceptRequest(id: number): Promise<FoodRequest> {
  return apiFetch<FoodRequest>(`/request/${id}/accept`, { method: "PUT" });
}

export async function approveRequest(id: number): Promise<FoodRequest> {
  return apiFetch<FoodRequest>(`/request/${id}/approve`, { method: "PUT" });
}

export async function rejectRequest(id: number): Promise<FoodRequest> {
  return apiFetch<FoodRequest>(`/request/${id}/reject`, { method: "PUT" });
}

export async function completeRequest(id: number): Promise<FoodRequest> {
  return apiFetch<FoodRequest>(`/request/${id}/complete`, { method: "PUT" });
}

// ─── Deliveries ──────────────────────────────────────────────
export async function getMyDeliveries(): Promise<Delivery[]> {
  return apiFetch<Delivery[]>("/delivery/mine");
}

export async function getAvailableRequests(): Promise<FoodRequest[]> {
  return apiFetch<FoodRequest[]>("/request/all");
}

export async function claimDelivery(requestId: number): Promise<Delivery> {
  return apiFetch<Delivery>(`/delivery/claim/${requestId}`, { method: "POST" });
}

export async function updateDeliveryStatus(id: number, status: string): Promise<Delivery> {
  return apiFetch<Delivery>(`/delivery/${id}/status?status=${status}`, { method: "PUT" });
}

export async function completeDelivery(id: number): Promise<Delivery> {
  return apiFetch<Delivery>(`/delivery/${id}/complete`, { method: "PUT" });
}
