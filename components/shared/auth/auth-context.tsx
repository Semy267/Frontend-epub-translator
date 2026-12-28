"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  endSession,
  initializeSession,
  loginSession,
  startGuestSession,
} from "@/services/sessionService";
import type { UserProfile } from "@/types/session";

interface AuthContextType {
  user: UserProfile | null;
  role: "SUPERADMIN" | "GUEST" | null;
  isGuest: boolean;
  isSuperadmin: boolean;
  isLoading: boolean;
  error: string | null;
  retrySession: () => void;
  loginAsAdmin: (email: string, password: string) => Promise<boolean>;
  continueAsGuest: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser?: UserProfile;
}) {
  const [user, setUser] = useState<UserProfile | null>(initialUser ?? null);
  const [isLoading, setIsLoading] = useState(!initialUser);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (initialUser) {
      localStorage.removeItem("token");
      setUser(initialUser);
      setIsLoading(false);
      return;
    }
    let active = true;
    setIsLoading(true);
    setError(null);
    initializeSession()
      .then((profile) => {
        if (active) {
          setUser(profile);
          router.refresh();
        }
      })
      .catch((cause: unknown) => {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not restore your session.",
          );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt, initialUser, router]);

  const changeAccount = useCallback(
    async (action: () => Promise<UserProfile>) => {
      setIsLoading(true);
      setError(null);
      try {
        await queryClient.cancelQueries();
        const profile = await action();
        queryClient.clear();
        localStorage.removeItem("token");
        setUser(profile);
        router.refresh();
        return true;
      } catch (cause) {
        toast.error(
          cause instanceof Error
            ? cause.message
            : "Could not update your session.",
        );
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [queryClient, router],
  );

  const loginAsAdmin = (email: string, password: string) =>
    changeAccount(() => loginSession(email, password));
  const continueAsGuest = () =>
    changeAccount(() => startGuestSession(user?.role === "SUPERADMIN"));

  const logout = async () => {
    await changeAccount(async () => {
      await endSession();
      setUser(null);
      localStorage.removeItem("token");
      queryClient.clear();
      try {
        return await startGuestSession();
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not start a guest session.",
        );
        router.refresh();
        throw cause;
      }
    });
  };

  const isSuperadmin = Boolean(
    user?.role === "SUPERADMIN" && !user.is_anonymous,
  );
  const role = user ? (isSuperadmin ? "SUPERADMIN" : "GUEST") : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isGuest: role === "GUEST",
        isSuperadmin,
        isLoading,
        error,
        retrySession: () => setAttempt((current) => current + 1),
        loginAsAdmin,
        continueAsGuest,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
