"use client";

import Link from "next/link";
import {
  BookOpen,
  KeyRound,
  LayoutGrid,
  ListOrdered,
  Webhook,
} from "lucide-react";
import { NAV_GROUPS } from "@/lib/api-catalog";
import { cn } from "@/lib/utils";

const hintIcon: Record<string, typeof LayoutGrid> = {
  overview: LayoutGrid,
  authentication: KeyRound,
  "status-codes": ListOrdered,
  callbacks: Webhook,
};

export function normalizePath(path: string) {
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path || "/";
}

export function DocsNav({
  pathname,
  onNavigate,
  className,
}: {
  pathname: string;
  onNavigate?: () => void;
  className?: string;
}) {
  const current = normalizePath(pathname);

  return (
    <div className={cn("flex h-full flex-col", className)}>
      <div className="border-b border-border/60 px-5 py-4">
        <div className="flex items-center gap-2">
          <BookOpen className="size-3.5 text-primary" />
          <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Documentation
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-2 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground/80 uppercase">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = hintIcon[item.id];
                const isActive = normalizePath(item.href) === current;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-sm transition",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {Icon ? (
                      <Icon
                        className={cn(
                          "size-3.5 shrink-0",
                          isActive
                            ? "text-primary-foreground"
                            : "text-muted-foreground group-hover:text-foreground",
                        )}
                      />
                    ) : (
                      <span
                        className={cn(
                          "rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                          isActive
                            ? "bg-primary-foreground/15 text-primary-foreground"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {item.hint}
                      </span>
                    )}
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}

export function getFlatNavItems() {
  return NAV_GROUPS.flatMap((group) =>
    group.items.map((item) => ({
      id: item.id,
      href: item.href,
      label: item.label,
      hint: item.hint,
    })),
  );
}
