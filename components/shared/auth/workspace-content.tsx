"use client";

import { useAuth } from "./auth-context";
import { SessionPending } from "./session-pending";

export function WorkspaceContent({
  userId,
  children,
}: {
  userId?: string;
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  if (isLoading || !userId || user?.id !== userId) return <SessionPending />;
  return <div key={userId}>{children}</div>;
}
