import { WorkspaceContent } from "@/components/shared/auth/workspace-content";
import { getSession } from "@/services/server/session";
import { AppShell } from "./app-shell";

export async function WorkspaceShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession().catch(() => null);
  return (
    <AppShell initialUser={session?.user}>
      <WorkspaceContent userId={session?.user.id}>
        {session ? children : null}
      </WorkspaceContent>
    </AppShell>
  );
}
