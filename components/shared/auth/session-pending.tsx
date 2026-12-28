"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "./auth-context";

export function SessionPending() {
  const { error, retrySession } = useAuth();
  return (
    <main className="container space-y-4 pt-24">
      <h1 className="text-xl font-bold">Workspace</h1>
      {error ? (
        <>
          <p role="alert">{error}</p>
          <Button onClick={retrySession}>Retry</Button>
        </>
      ) : (
        <p role="status">Restoring your session…</p>
      )}
    </main>
  );
}
