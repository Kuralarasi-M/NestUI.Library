import { getLoggedInUser } from "./authServices";

export const BACKEND_URL = import.meta.env.VITE_API_BASE_URL || "https://localhost:7062";

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const user = getLoggedInUser();
  const headers = new Headers(options.headers || {});

  if (!headers.has("Content-Type") && options.body && typeof options.body === "string") {
    headers.set("Content-Type", "application/json");
  }
  if (user?.token) {
    headers.set("Authorization", `Bearer ${user.token}`);
  }

  const response = await fetch(`${BACKEND_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    throw new Error("Session expired (401). Please log in again.");
  }

  const text = await response.text();
  let data: any = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const msg =
      (data && typeof data === "object" && data.message) ||
      (typeof data === "string" && data) ||
      `Request failed (${response.status})`;
    throw new Error(msg);
  }

  return data as T;
}
