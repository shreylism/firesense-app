// Empty VITE_API_URL = demo mode (simulated data).
export const API = import.meta.env.VITE_API_URL || "";
export const DEMO = !API;
const WS = API.replace(/^http/, "ws");

let token = sessionStorage.getItem("fs_token") || "";
export const isAdmin = () => !!token;
const headers = () => (token ? { Authorization: `Bearer ${token}` } : {});

export async function get(path) {
  const r = await fetch(API + path, {
    headers: headers(),
    cache: "no-store"
  });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

export async function put(path, body) {
  const r = await fetch(API + path, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...headers()
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

export async function login(username, password) {
  if (DEMO) {
    token = "demo";
    return true;
  }

  // main.py exposes POST /api/v1/admin/login and returns { token, expires_hours }
  const r = await fetch(API + "/api/v1/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (!r.ok) return false;

  token = (await r.json()).token;
  sessionStorage.setItem("fs_token", token);
  return true;
}

export function logout() {
  token = "";
  sessionStorage.removeItem("fs_token");
}

const HOURS = { "1h": 1, "24h": 24, "7d": 168 };

export const csvUrl = (device, range) =>
  `${API}/api/v1/readings/export.csv?device_id=${device}&hours=${HOURS[range]}`;
