import type { UserProfile } from "@/types/session";

class SessionError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function sessionRequest<T>(method: string, body?: object): Promise<T> {
  const response = await fetch("/api/session", {
    method,
    cache: "no-store",
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new SessionError(response.status, data.detail);
  return data as T;
}

export function loginSession(email: string, password: string) {
  return sessionRequest<UserProfile>("POST", {
    action: "login",
    email,
    password,
  });
}

export function startGuestSession(switchAccount = false) {
  return sessionRequest<UserProfile>("POST", {
    action: switchAccount ? "switch-guest" : "guest",
  });
}

export function endSession() {
  return sessionRequest("DELETE");
}

export function getUploadCredentials() {
  return sessionRequest<{ token: string; apiBase: string }>("POST", {
    action: "upload-token",
  });
}

let restoring: Promise<UserProfile> | undefined;

async function restoreSession() {
  try {
    const user = await sessionRequest<UserProfile>("GET");
    localStorage.removeItem("token");
    return user;
  } catch (error) {
    if (!(error instanceof SessionError) || error.status !== 401) throw error;
  }

  const token = localStorage.getItem("token");
  if (token) {
    try {
      const user = await sessionRequest<UserProfile>("POST", {
        action: "restore",
        token,
      });
      localStorage.removeItem("token");
      return user;
    } catch (error) {
      if (!(error instanceof SessionError) || error.status !== 401) throw error;
      localStorage.removeItem("token");
    }
  }
  return startGuestSession();
}

export function initializeSession() {
  restoring ??= restoreSession().finally(() => {
    restoring = undefined;
  });
  return restoring;
}
