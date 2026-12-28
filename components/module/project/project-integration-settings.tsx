"use client";

import { Send, Database } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CSwitch } from "@/components/shared/custome/c-switcher";

export function ProjectIntegrationSettings({
  telegramEnabled,
  setTelegramEnabled,
  telegramBotToken,
  setTelegramBotToken,
  telegramChatId,
  setTelegramChatId,
  globalTmEnabled,
  setGlobalTmEnabled,
}: {
  telegramEnabled: boolean;
  setTelegramEnabled: (value: boolean) => void;
  telegramBotToken: string;
  setTelegramBotToken: (value: string) => void;
  telegramChatId: string;
  setTelegramChatId: (value: string) => void;
  globalTmEnabled: boolean;
  setGlobalTmEnabled: (value: boolean) => void;
}) {
  return (
    <>
      {/* Section 2: Telegram Notifications */}
      <div className="border-2 border-border bg-card p-6 space-y-4 shadow-hard">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Send className="h-4 w-4 text-primary" />
            <div>
              <h3 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                [02] Telegram Notifications
              </h3>
              <p className="font-mono text-xs text-muted-foreground">
                Receive job completion and error alerts directly in Telegram.
              </p>
            </div>
          </div>
          <CSwitch
            checked={telegramEnabled}
            onChange={(v) => setTelegramEnabled(v)}
          />
        </div>

        {telegramEnabled && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t-2 border-border">
            <div className="space-y-1.5">
              <label className="font-mono text-[11px] font-bold uppercase text-foreground">
                Bot Token
              </label>
              <Input
                value={telegramBotToken}
                onChange={(e) => setTelegramBotToken(e.target.value)}
                placeholder="e.g. 123456:ABC-DEF1234..."
                className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-mono text-[11px] font-bold uppercase text-foreground">
                Chat ID
              </label>
              <Input
                value={telegramChatId}
                onChange={(e) => setTelegramChatId(e.target.value)}
                placeholder="e.g. 987654321"
                className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
              />
            </div>
          </div>
        )}
      </div>

      {/* Section 3: Global TM */}
      <div className="border-2 border-border bg-card p-6 space-y-4 shadow-hard">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-primary" />
            <div>
              <h3 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                [03] Global Translation Memory
              </h3>
              <p className="font-mono text-xs text-muted-foreground">
                Share and recall verified segments across all projects.
              </p>
            </div>
          </div>
          <CSwitch
            checked={globalTmEnabled}
            onChange={(v) => setGlobalTmEnabled(v)}
          />
        </div>
      </div>
    </>
  );
}
