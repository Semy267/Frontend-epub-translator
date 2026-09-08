"use client";

import Link from "next/link";
import React, { useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import {
  BookOpen,
  Sparkles,
  ShieldCheck,
  UserCheck,
  LogOut,
  Lock,
} from "lucide-react";
import { useAuth } from "@/components/shared/auth/auth-context";
import { LoginDialog } from "@/components/shared/auth/login-dialog";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const { isSuperadmin, isGuest, logout } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/60 px-4 py-3 transition-colors">
        <div className="container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-7">
              <Link href="/" className="flex items-center gap-2.5 group">
                <div className="h-8 w-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary transition-transform duration-200 group-hover:scale-105">
                  <BookOpen className="h-4 w-4" />
                </div>
                <span className="text-lg font-bold text-foreground tracking-tight">
                  EPUB<span className="text-primary">.ai</span>
                </span>
              </Link>

              <nav className="hidden sm:flex items-center gap-5 text-xs font-medium text-muted-foreground">
                <Link
                  href="/projects"
                  className="hover:text-foreground transition-colors"
                >
                  Projects
                </Link>
                <Link
                  href="/projects/new"
                  className="hover:text-foreground transition-colors"
                >
                  New Translation
                </Link>
                <Link
                  href="/#features"
                  className="hover:text-foreground transition-colors"
                >
                  Features
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Role Indicator & Actions */}
              {isSuperadmin ? (
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Superadmin
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={logout}
                    title="Keluar Superadmin"
                    className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-secondary text-muted-foreground border border-border">
                    <UserCheck className="w-3 h-3 text-primary" />
                    Guest Demo
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setLoginOpen(true)}
                    className="h-8 text-xs font-medium gap-1.5 border-border hover:bg-secondary text-foreground"
                  >
                    <Lock className="w-3.5 h-3.5 text-primary" />
                    Login Admin
                  </Button>
                </div>
              )}

              <Link href="/projects">
                <button className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-border/70 bg-card/60 hover:bg-secondary transition-colors text-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  Workspace
                </button>
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
    </>
  );
}
