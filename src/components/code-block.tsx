"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  code: string;
  title?: string;
};

export function CodeBlock({ code, title }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-border/80 bg-[#0f1c24] text-[#d7e6ec] shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
        <p className="min-w-0 truncate font-mono text-[11px] tracking-wide text-white/55 uppercase">
          {title ?? "example"}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={copy}
          className="shrink-0 text-white/70 hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
          <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
        </Button>
      </div>
      <pre className="overflow-x-auto p-3 text-[11px] leading-relaxed whitespace-pre sm:p-4 sm:text-[12px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}
