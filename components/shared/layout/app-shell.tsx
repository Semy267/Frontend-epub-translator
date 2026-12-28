import { AuthProvider } from "@/components/shared/auth/auth-context";
import Navbar from "@/components/shared/navbar";
import type { UserProfile } from "@/types/session";

export function AppShell({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser?: UserProfile;
}) {
  return (
    <AuthProvider initialUser={initialUser}>
      <Navbar />
      {children}
    </AuthProvider>
  );
}
