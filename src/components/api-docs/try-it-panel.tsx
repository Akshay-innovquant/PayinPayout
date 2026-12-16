"use client";

import { useMemo, useState } from "react";
import { Loader2, Play, RotateCcw } from "lucide-react";
import type { ApiEndpoint } from "@/lib/api-catalog";
import { useApiToken } from "@/components/api-docs/token-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ResponseSkeleton } from "@/components/api-docs/skeletons";
import { AppSelect } from "@/components/ui/app-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  endpoint: ApiEndpoint;
};

type RunResult = {
  status: number;
  ok: boolean;
  ms: number;
  body: string;
  error?: string;
};

function statusColor(status: number) {
  if (status >= 200 && status < 300) return "bg-[var(--success)] text-[var(--success-foreground)]";
  if (status === 401) return "bg-amber-500 text-white";
  if (status >= 400 && status < 500) return "bg-destructive text-white";
  if (status >= 500) return "bg-rose-800 text-white";
  return "bg-secondary text-secondary-foreground";
}

export function TryItPanel({ endpoint }: Props) {
  const { token } = useApiToken();
  const [pathId, setPathId] = useState("");
  const [body, setBody] = useState(
    endpoint.sampleBody ? JSON.stringify(endpoint.sampleBody, null, 2) : "",
  );
  const [outcome, setOutcome] = useState(
    String(endpoint.sampleBody?.outCome ?? "success"),
  );
  const [skipAuth, setSkipAuth] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);

  const resolvedPath = useMemo(() => {
    if (!endpoint.path.includes("{id}")) return endpoint.path;
    return endpoint.path.replace("{id}", pathId.trim() || "YOUR_ID");
  }, [endpoint.path, pathId]);

  function applyOutcome(next: string) {
    setOutcome(next);
    if (!endpoint.sampleBody) return;
    try {
      const parsed = body ? JSON.parse(body) : { ...endpoint.sampleBody };
      parsed.outCome = next;
      setBody(JSON.stringify(parsed, null, 2));
    } catch {
      setBody(
        JSON.stringify({ ...endpoint.sampleBody, outCome: next }, null, 2),
      );
    }
  }

  function reset() {
    setBody(
      endpoint.sampleBody ? JSON.stringify(endpoint.sampleBody, null, 2) : "",
    );
    setOutcome(String(endpoint.sampleBody?.outCome ?? "success"));
    setPathId("");
    setSkipAuth(false);
    setResult(null);
  }

  async function run() {
    setLoading(true);
    setResult(null);
    const started = performance.now();

    try {
      if (endpoint.path.includes("{id}") && !pathId.trim()) {
        setResult({
          status: 0,
          ok: false,
          ms: 0,
          body: "",
          error: "Enter a MongoDB payin id before running this request.",
        });
        return;
      }

      const headers: Record<string, string> = {
        Accept: "application/json",
      };

      if (!skipAuth) {
        if (!token.trim()) {
          setResult({
            status: 0,
            ok: false,
            ms: 0,
            body: "",
            error:
              "Paste your API_BEARER_TOKEN in the Auth bar at the top, or enable “Send without token” to test 401.",
          });
          return;
        }
        headers.Authorization = `Bearer ${token.trim()}`;
      }

      const init: RequestInit = {
        method: endpoint.method,
        headers,
      };

      if (endpoint.method === "POST") {
        headers["Content-Type"] = "application/json";
        try {
          JSON.parse(body || "{}");
        } catch {
          setResult({
            status: 0,
            ok: false,
            ms: 0,
            body: "",
            error: "Request body is not valid JSON.",
          });
          return;
        }
        init.body = body || "{}";
      }

      const res = await fetch(resolvedPath, init);
      const text = await res.text();
      let pretty = text;
      try {
        pretty = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // keep raw
      }

      setResult({
        status: res.status,
        ok: res.ok,
        ms: Math.round(performance.now() - started),
        body: pretty || "(empty response)",
      });
    } catch (err) {
      setResult({
        status: 0,
        ok: false,
        ms: Math.round(performance.now() - started),
        body: "",
        error: err instanceof Error ? err.message : "Request failed",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-3 border-b border-border bg-muted/40 px-3 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <Badge className="shrink-0 font-mono">{endpoint.method}</Badge>
          <code className="min-w-0 truncate font-mono text-xs sm:text-sm">
            {resolvedPath}
          </code>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={reset}
            className="w-full sm:w-auto"
          >
            <RotateCcw data-icon="inline-start" />
            Reset
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={run}
            disabled={loading}
            className="w-full sm:w-auto"
          >
            {loading ? (
              <Loader2 className="animate-spin" data-icon="inline-start" />
            ) : (
              <Play data-icon="inline-start" />
            )}
            Send
          </Button>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-2">
        <div className="space-y-4 border-b border-border p-3 sm:p-4 lg:border-r lg:border-b-0">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Request
          </p>

          {endpoint.path.includes("{id}") ? (
            <div className="space-y-1.5">
              <Label htmlFor={`${endpoint.id}-id`}>Path param · id</Label>
              <Input
                id={`${endpoint.id}-id`}
                value={pathId}
                onChange={(e) => setPathId(e.target.value)}
                placeholder="MongoDB ObjectId"
                className="font-mono"
              />
            </div>
          ) : null}

          {endpoint.outcomes?.length ? (
            <div className="space-y-1.5">
              <Label htmlFor={`${endpoint.id}-outcome`}>outCome</Label>
              <AppSelect
                id={`${endpoint.id}-outcome`}
                value={outcome}
                onValueChange={applyOutcome}
                placeholder="Select outCome"
                options={endpoint.outcomes.map((item) => ({
                  value: item.value,
                  label: `${item.value} · HTTP ${item.http}`,
                  description: item.note,
                }))}
              />
            </div>
          ) : null}

          {endpoint.method === "POST" ? (
            <div className="space-y-1.5">
              <Label htmlFor={`${endpoint.id}-body`}>JSON body</Label>
              <Textarea
                id={`${endpoint.id}-body`}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="min-h-44 font-mono text-xs leading-relaxed sm:min-h-56"
              />
            </div>
          ) : (
            <p className="rounded-lg bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
              No request body for GET.
            </p>
          )}

          <label className="flex items-start gap-2 text-sm text-muted-foreground sm:items-center">
            <input
              type="checkbox"
              checked={skipAuth}
              onChange={(e) => setSkipAuth(e.target.checked)}
              className="mt-0.5 size-4 shrink-0 rounded border-input sm:mt-0"
            />
            <span>Send without token (expect HTTP 401)</span>
          </label>
        </div>

        <div className="min-w-0 space-y-3 p-3 sm:p-4">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Response
          </p>

          {loading ? (
            <ResponseSkeleton />
          ) : !result ? (
            <div className="flex min-h-44 items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-4 text-center text-sm text-muted-foreground sm:min-h-56">
              Tap <strong className="mx-1 text-foreground">Send</strong> to run
              this endpoint live.
            </div>
          ) : result.error ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive break-words">
              {result.error}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className={statusColor(result.status)}>
                  {result.status}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {result.ms} ms
                </span>
              </div>
              <pre className="max-h-[22rem] overflow-auto rounded-xl bg-[#0f1c24] p-3 font-mono text-[11px] leading-relaxed break-words whitespace-pre-wrap text-[#d7e6ec] sm:max-h-[28rem] sm:p-4 sm:text-[12px] sm:break-normal sm:whitespace-pre dark:bg-black/40">
                {result.body}
              </pre>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
