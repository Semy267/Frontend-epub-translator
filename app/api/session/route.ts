import { NextRequest, NextResponse } from "next/server";
import { backendRequest } from "@/services/server/backend";
import {
  getSessionToken,
  isSameOrigin,
  sessionCookie,
  sessionCookieOptions,
} from "@/services/server/session";
import type { UserProfile } from "@/types/session";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function signedIn(user: UserProfile, token: string) {
  const response = json(user);
  response.cookies.set(sessionCookie, token, {
    ...sessionCookieOptions,
    maxAge: 7 * 24 * 3600,
  });
  return response;
}

function backendUnavailable() {
  return json(
    { detail: "The translation service is temporarily unavailable." },
    503,
  );
}

export async function GET() {
  const token = await getSessionToken();
  if (!token) return json({ detail: "No active session." }, 401);
  try {
    const response = await backendRequest("/api/auth/me", token);
    if (response.ok) return json(await response.json());
    if (response.status === 401)
      return json({ detail: "Session expired." }, 401);
    return backendUnavailable();
  } catch {
    return backendUnavailable();
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return json({ detail: "Invalid origin." }, 403);

  let body: {
    action?: string;
    email?: string;
    password?: string;
    token?: string;
  } | null;
  try {
    body = await request.json();
  } catch {
    return json({ detail: "Invalid session request." }, 400);
  }

  try {
    if (body?.action === "restore") {
      if (
        typeof body.token !== "string" ||
        !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(body.token) ||
        body.token.length > 4000
      ) {
        return json({ detail: "Invalid session token." }, 401);
      }
      const profile = await backendRequest("/api/auth/me", body.token);
      if (profile.ok) return signedIn(await profile.json(), body.token);
      if (profile.status === 401)
        return json({ detail: "Session expired." }, 401);
      return backendUnavailable();
    }

    if (body?.action === "upload-token") {
      const token = await getSessionToken();
      if (!token) return json({ detail: "No active session." }, 401);
      const apiBase = (
        process.env.NEXT_PUBLIC_API_BASE ||
        process.env.API_BASE_URL ||
        ""
      ).replace(/\/+$/, "");
      return json({ token, apiBase });
    }

    if (
      body?.action !== "login" &&
      body?.action !== "guest" &&
      body?.action !== "switch-guest"
    ) {
      return json({ detail: "Invalid session action." }, 400);
    }
    if (body.action === "guest") {
      const existingToken = await getSessionToken();
      if (existingToken) {
        const profile = await backendRequest("/api/auth/me", existingToken);
        if (profile.ok) return json(await profile.json());
        if (profile.status !== 401) return backendUnavailable();
      }
    }

    const response = await backendRequest(
      `/api/auth/${body.action === "login" ? "login" : "guest"}`,
      undefined,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          body.action === "login"
            ? { email: body.email, password: body.password }
            : {},
        ),
      },
    );
    if (!response.ok) {
      if (response.status >= 500) return backendUnavailable();
      const error = await response.json().catch(() => null);
      return json(
        {
          detail:
            typeof error?.detail === "string"
              ? error.detail
              : "Could not start session.",
        },
        response.status,
      );
    }
    const session: { user: UserProfile; access_token: string } =
      await response.json();
    return signedIn(session.user, session.access_token);
  } catch {
    return backendUnavailable();
  }
}

export function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) return json({ detail: "Invalid origin." }, 403);

  const response = json({ ok: true });
  response.cookies.set(sessionCookie, "", {
    ...sessionCookieOptions,
    maxAge: 0,
  });
  return response;
}
