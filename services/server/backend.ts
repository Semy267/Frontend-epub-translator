import "server-only";

export class BackendError extends Error {
  constructor(public readonly status: number) {
    super(`Backend request failed (${status})`);
  }
}

export function backendRequest(
  path: string,
  token?: string,
  init: RequestInit = {},
) {
  const base =
    process.env.API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_BASE ||
    "http://localhost:8000";
  const headers = new Headers(init.headers);
  const apiKey = process.env.API_KEY || process.env.NEXT_PUBLIC_API_KEY;
  if (apiKey) headers.set("apiKey", apiKey);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  return fetch(`${base.replace(/\/+$/, "")}${path}`, {
    ...init,
    headers,
    cache: "no-store",
    redirect: "manual",
  });
}

export async function readBackend<T>(path: string, token: string): Promise<T> {
  const response = await backendRequest(path, token);
  if (!response.ok) throw new BackendError(response.status);
  return response.json() as Promise<T>;
}
