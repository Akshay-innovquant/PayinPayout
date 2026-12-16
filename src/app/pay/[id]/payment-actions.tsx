"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Ban, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { ResponseSkeleton } from "@/components/api-docs/skeletons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { resolvePayinAction } from "./resolve-action";

type Props = {
  transactionId: string;
  disabled?: boolean;
};

type Action = "success" | "failed" | "expired";

export function PaymentActions({ transactionId, disabled }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [loading, setLoading] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);

  function run(action: Action) {
    setLoading(action);
    setError(null);
    startTransition(async () => {
      try {
        const result = await resolvePayinAction(transactionId, action);
        if (!result.ok) {
          setError(result.message);
        }
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(null);
      }
    });
  }

  const busy = disabled || pending || loading !== null;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Button
          type="button"
          disabled={busy}
          onClick={() => run("success")}
          size="lg"
          className="h-11 bg-[var(--success)] text-[var(--success-foreground)] hover:bg-[var(--success)]/90"
        >
          {loading === "success" ? (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          ) : (
            <CheckCircle2 data-icon="inline-start" />
          )}
          Success
        </Button>
        <Button
          type="button"
          disabled={busy}
          onClick={() => run("failed")}
          size="lg"
          variant="destructive"
          className="h-11 bg-destructive text-white hover:bg-destructive/90"
        >
          {loading === "failed" ? (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          ) : (
            <XCircle data-icon="inline-start" />
          )}
          Failed
        </Button>
        <Button
          type="button"
          disabled={busy}
          onClick={() => run("expired")}
          size="lg"
          variant="outline"
          className="h-11 border-[var(--warning)]/40 bg-[var(--warning)]/15 text-[var(--warning-foreground)] hover:bg-[var(--warning)]/25"
        >
          {loading === "expired" ? (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          ) : (
            <Ban data-icon="inline-start" />
          )}
          Expire
        </Button>
      </div>

      {busy ? (
        <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
          <p className="mb-2 text-xs text-muted-foreground">
            Updating payment &amp; sending callback…
          </p>
          <ResponseSkeleton />
        </div>
      ) : null}

      {error ? (
        <Alert variant="destructive">
          <XCircle />
          <AlertTitle>Action failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
