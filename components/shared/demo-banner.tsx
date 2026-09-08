"use client";

import React, { useState } from "react";
import { useAuth } from "./auth/auth-context";
import { LoginDialog } from "./auth/login-dialog";
import { ShieldCheck, Info, Sparkles, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DemoBanner() {
  const { isGuest, isSuperadmin } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);

  if (!isGuest && !isSuperadmin) return null;

  if (isSuperadmin) {
    return (
      <div className="bg-emerald-500/10 border-b border-emerald-500/20 px-4 py-2 text-xs text-emerald-600 dark:text-emerald-400">
        <div className="container flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>
              <b>Akses Superadmin Aktif:</b> Translasi tanpa batasan karakter
              (unlimited) & proyek disimpan permanen.
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-primary/10 border-b border-primary/20 px-4 py-2.5 text-xs text-foreground">
        <div className="container flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded-md bg-primary/20 text-primary shrink-0">
              <Clock className="w-3.5 h-3.5" />
            </div>
            <div className="text-xs">
              <span className="font-semibold text-primary">
                Mode Tamu (Portfolio Demo):
              </span>{" "}
              Translasi dibatasi maks <b>5.000 karakter</b> dan proyek akan
              otomatis dihapus dalam <b>24 jam</b>.
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setLoginOpen(true)}
            className="h-7 text-[11px] font-semibold border-primary/30 text-primary hover:bg-primary/10 gap-1 ml-auto"
          >
            <Sparkles className="w-3 h-3" />
            Login Superadmin
          </Button>
        </div>
      </div>

      <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
    </>
  );
}
