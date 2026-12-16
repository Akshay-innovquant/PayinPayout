"use client";

import { useEffect } from "react";
import { Menu, X } from "lucide-react";
import { DocsNav } from "@/components/api-docs/docs-nav";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pathname: string;
  activeLabel?: string;
};

export function MobileNav({
  open,
  onOpenChange,
  pathname,
  activeLabel,
}: Props) {
  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onOpenChange(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange]);

  return (
    <>
      <div className="flex min-w-0 items-center gap-2 lg:hidden">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-10 shrink-0 rounded-xl border-border/70 shadow-sm"
          aria-label="Open documentation menu"
          aria-expanded={open}
          onClick={() => onOpenChange(true)}
        >
          <Menu className="size-4" />
        </Button>
        <div className="min-w-0 flex-1 rounded-xl border border-border/70 bg-card/80 px-3 py-2.5 shadow-sm">
          <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Current page
          </p>
          <p className="truncate text-sm font-medium">{activeLabel ?? "Docs"}</p>
        </div>
      </div>

      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
      >
        <button
          type="button"
          className={cn(
            "absolute inset-0 bg-black/45 transition-opacity duration-200",
            open ? "opacity-100" : "opacity-0",
          )}
          aria-label="Close documentation menu"
          onClick={() => onOpenChange(false)}
        />

        <aside
          className={cn(
            "absolute inset-y-0 left-0 flex w-[min(100%,20rem)] flex-col border-r border-border bg-card shadow-2xl transition-transform duration-200 ease-out",
            open ? "translate-x-0" : "-translate-x-full",
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Documentation navigation"
        >
          <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
            <p className="text-sm font-semibold">Browse docs</p>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close menu"
              onClick={() => onOpenChange(false)}
            >
              <X className="size-4" />
            </Button>
          </div>
          <DocsNav
            pathname={pathname}
            onNavigate={() => onOpenChange(false)}
            className="min-h-0 flex-1"
          />
        </aside>
      </div>
    </>
  );
}
