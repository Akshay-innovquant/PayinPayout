"use client";

import { Eye, EyeOff, KeyRound, Shield } from "lucide-react";
import { useState } from "react";
import { useApiToken } from "@/components/api-docs/token-store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function AuthBar() {
  const { token, setToken, ready } = useApiToken();
  const [visible, setVisible] = useState(false);

  return (
    <div className="sticky top-14 z-30 border-b border-border/60 bg-card/85 backdrop-blur-xl sm:top-16">
      <div className="flex w-full min-w-0 flex-col gap-2.5 px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5 lg:flex-row lg:items-center lg:px-8">
        <div className="flex items-center justify-between gap-2 lg:w-56 lg:shrink-0 lg:justify-start">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <KeyRound className="size-3.5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-none">Bearer auth</p>
              <p className="mt-1 truncate text-[11px] text-muted-foreground">
                Required for all `/api/*`
              </p>
            </div>
          </div>
          <Badge
            variant="secondary"
            className="h-8 shrink-0 items-center gap-1.5 rounded-xl px-2.5 sm:hidden"
          >
            <Shield className="size-3" />
            {token.trim() ? "Set" : "None"}
          </Badge>
        </div>

        <div className="flex min-w-0 flex-1 gap-2">
          <div className="relative min-w-0 flex-1">
            <Input
              id="bearer-token"
              type={visible ? "text" : "password"}
              value={ready ? token : ""}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste API_BEARER_TOKEN from .env.local"
              className="h-10 w-full rounded-xl border-border/70 bg-background pr-11 font-mono text-xs shadow-sm"
              autoComplete="off"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? "Hide token" : "Show token"}
              className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground"
            >
              {visible ? <EyeOff /> : <Eye />}
            </Button>
          </div>
          <Badge
            variant="secondary"
            className="hidden h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 sm:inline-flex"
          >
            <Shield className="size-3" />
            {token.trim() ? "Token set" : "No token"}
          </Badge>
        </div>
      </div>
    </div>
  );
}
