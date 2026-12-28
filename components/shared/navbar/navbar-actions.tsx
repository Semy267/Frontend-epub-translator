"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Lock,
  LogOut,
  Menu,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { useAuth } from "@/components/shared/auth/auth-context";
import { LoginDialog } from "@/components/shared/auth/login-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { navigationLinks } from "./navigation-links";
import { ThemeToggle } from "./theme-toggle";

function AccountActions({ onLogin }: { onLogin: () => void }) {
  const { isSuperadmin, isLoading, logout } = useAuth();

  if (isLoading)
    return (
      <span role="status" className="text-xs">
        Loading session…
      </span>
    );

  const RoleIcon = isSuperadmin ? ShieldCheck : UserCheck;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 border-2 border-border bg-accent px-2 py-1 font-mono text-xs font-bold uppercase text-accent-foreground">
        <RoleIcon aria-hidden="true" className="size-3.5" />
        {isSuperadmin ? "Superadmin" : "Guest Demo"}
      </span>
      <Button
        variant="outline"
        size="sm"
        className="min-h-11 lg:min-h-0"
        onClick={isSuperadmin ? logout : onLogin}
      >
        {isSuperadmin ? (
          <LogOut aria-hidden="true" />
        ) : (
          <Lock aria-hidden="true" />
        )}
        {isSuperadmin ? "Log out" : "Login Admin"}
      </Button>
    </div>
  );
}

export function NavbarActions() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const loginFromMenu = useRef(false);

  function openLoginFromMenu() {
    loginFromMenu.current = true;
    setMenuOpen(false);
  }

  return (
    <>
      <div className="hidden items-center gap-3 lg:flex">
        <AccountActions onLogin={() => setLoginOpen(true)} />
        <Button asChild size="sm" className="hidden xl:inline-flex">
          <Link href="/projects">
            Workspace <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
        <ThemeToggle />
      </div>

      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogTrigger asChild>
          <Button
            ref={mobileTrigger}
            variant="outline"
            className="min-h-11 lg:hidden"
          >
            <Menu aria-hidden="true" /> Menu
          </Button>
        </DialogTrigger>
        <DialogContent
          aria-describedby={undefined}
          className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto p-4 sm:p-6"
          onCloseAutoFocus={(event) => {
            if (!loginFromMenu.current) return;
            event.preventDefault();
            setLoginOpen(true);
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <DialogTitle>Menu</DialogTitle>
            <DialogClose asChild>
              <Button
                variant="ghost"
                aria-label="Close menu"
                className="size-11 p-0"
              >
                <X aria-hidden="true" />
              </Button>
            </DialogClose>
          </div>
          <nav aria-label="Mobile navigation" className="grid gap-2">
            {navigationLinks.map(({ href, label }) => (
              <DialogClose asChild key={href}>
                <Link
                  href={href}
                  className="flex min-h-11 items-center border border-border px-3 font-mono text-sm font-bold hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {label}
                </Link>
              </DialogClose>
            ))}
          </nav>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <AccountActions onLogin={openLoginFromMenu} />
            <ThemeToggle />
          </div>
        </DialogContent>
      </Dialog>

      <LoginDialog
        open={loginOpen}
        onOpenChange={(open) => {
          setLoginOpen(open);
          if (!open && loginFromMenu.current) {
            loginFromMenu.current = false;
            requestAnimationFrame(() => mobileTrigger.current?.focus());
          }
        }}
      />
    </>
  );
}
