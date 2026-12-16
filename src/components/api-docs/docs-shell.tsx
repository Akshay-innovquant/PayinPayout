"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { TokenProvider } from "@/components/api-docs/token-store";
import { AuthBar } from "@/components/api-docs/auth-bar";
import {
  DocsNav,
  getFlatNavItems,
  normalizePath,
} from "@/components/api-docs/docs-nav";
import { MobileNav } from "@/components/api-docs/mobile-nav";

export function DocsShell({ children }: { children: React.ReactNode }) {
  const pathname = normalizePath(usePathname() || "/");
  const [mobileOpen, setMobileOpen] = useState(false);

  const flatItems = getFlatNavItems();
  const activeItem =
    flatItems.find((item) => normalizePath(item.href) === pathname) ??
    flatItems[0];

  return (
    <TokenProvider>
      <AuthBar />
      <div className="grid w-full min-h-0 min-w-0 flex-1 lg:grid-cols-[272px_minmax(0,1fr)]">
        <aside className="hidden min-h-[calc(100vh-8.5rem)] border-r border-border/70 bg-card lg:block">
          <div className="sticky top-[8.5rem] flex h-[calc(100vh-8.5rem)] flex-col overflow-hidden">
            <DocsNav pathname={pathname} />
          </div>
        </aside>

        <div className="min-w-0 w-full px-3 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
          <div className="mb-5 sm:mb-6 lg:hidden">
            <MobileNav
              open={mobileOpen}
              onOpenChange={setMobileOpen}
              pathname={pathname}
              activeLabel={activeItem?.label}
            />
          </div>
          <div className="w-full min-w-0 pb-16">{children}</div>
        </div>
      </div>
    </TokenProvider>
  );
}
