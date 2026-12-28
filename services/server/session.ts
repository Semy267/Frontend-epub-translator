import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import type { UserProfile } from "@/types/session";
import { BackendError, readBackend } from "./backend";

export const sessionCookie = "epub_session";

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

export async function getSessionToken() {
  return (await cookies()).get(sessionCookie)?.value;
}

export function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  // Next can normalize the internal hostname to localhost. The HTTP Host
  // still matches the origin used by the browser for its session cookie.
  const host = request.headers.get("host");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  return (
    origin === request.nextUrl.origin ||
    Boolean(host && origin === `${request.nextUrl.protocol}//${host}`) ||
    Boolean(appUrl && origin === new URL(appUrl).origin)
  );
}

export const getSession = cache(async () => {
  const token = await getSessionToken();
  if (!token) return null;

  try {
    const user = await readBackend<UserProfile>("/api/auth/me", token);
    return { token, user };
  } catch (error) {
    if (error instanceof BackendError && error.status === 401) return null;
    throw error;
  }
});
