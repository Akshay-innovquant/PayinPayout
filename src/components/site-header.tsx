import Link from "next/link";
import { ArrowLeftRight, BookOpen, KeyRound, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { href: "/authentication", label: "Auth", icon: KeyRound },
  { href: "/callbacks", label: "Callbacks", icon: BookOpen },
  { href: "/payin/create", label: "Try Payin", icon: Terminal, primary: true },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-card/80 backdrop-blur-xl">
      <div className="flex h-14 w-full min-w-0 items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 sm:gap-3"
        >
          <span className="relative flex size-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-cyan-700 text-white shadow-[0_8px_24px_rgba(20,184,166,0.28)] transition group-hover:scale-[1.03] sm:size-9">
            <ArrowLeftRight className="size-3.5 sm:size-4" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-semibold tracking-tight sm:text-[15px]">
              LedgerLab
            </span>
            <span className="hidden text-[11px] text-muted-foreground sm:block">
              Payment API reference
            </span>
          </span>
        </Link>

        <nav className="flex shrink-0 items-center gap-1 sm:gap-2">
          <ThemeToggle />
          {links.map((link) => {
            const Icon = link.icon;
            if (link.primary) {
              return (
                <Button
                  key={link.href}
                  size="sm"
                  className="h-9 rounded-full px-2.5 sm:px-3.5"
                  render={<Link href={link.href} />}
                  nativeButton={false}
                >
                  <Icon data-icon="inline-start" />
                  <span className="hidden sm:inline">{link.label}</span>
                </Button>
              );
            }
            return (
              <Button
                key={link.href}
                variant="ghost"
                size="sm"
                className="h-9 rounded-full px-2 sm:px-3"
                render={<Link href={link.href} />}
                nativeButton={false}
              >
                <Icon data-icon="inline-start" />
                <span className="hidden md:inline">{link.label}</span>
              </Button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
