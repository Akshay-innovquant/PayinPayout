"use client";

import { useEffect, useState } from "react";
import { Loader2, Play, Save, Webhook } from "lucide-react";
import { useApiToken } from "@/components/api-docs/token-store";
import { CALLBACK_EVENTS, type CallbackEvent } from "@/lib/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AppSelect } from "@/components/ui/app-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CodeBlock } from "@/components/code-block";
import {
  CallbackSettingsSkeleton,
  ResponseSkeleton,
} from "@/components/api-docs/skeletons";

type Settings = {
  payinCallbackUrl: string;
  payoutCallbackUrl: string;
  genericCallbackUrl: string;
};

const SAMPLE_PAYLOAD = `{
  "event": "payin.success",
  "orderId": "ORDTEST7092122118991",
  "amount": 400,
  "status": "success",
  "type": "payin",
  "paymentMethod": "UPI",
  "utr": "634818519475",
  "paymentLink": "http://127.0.0.1:3000/pay/<id>",
  "ip": "127.0.0.1",
  "triggeredAt": "2026-12-15T16:30:00.000Z",
  "source": "manual"
}`;

export function CallbacksPanel() {
  const { token } = useApiToken();
  const [settings, setSettings] = useState<Settings>({
    payinCallbackUrl: "",
    payoutCallbackUrl: "",
    genericCallbackUrl: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [triggering, setTriggering] = useState(false);
  const [event, setEvent] = useState<CallbackEvent>("payin.success");
  const [orderId, setOrderId] = useState("ORDTEST7092122118991");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<string>("");

  function authHeaders(): HeadersInit {
    const headers: HeadersInit = { Accept: "application/json" };
    if (token.trim()) {
      headers.Authorization = `Bearer ${token.trim()}`;
    }
    return headers;
  }

  async function loadSettings() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/callbacks/settings", {
        headers: authHeaders(),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setError(body?.message ?? `Failed to load settings (${res.status})`);
        return;
      }
      setSettings({
        payinCallbackUrl: body.data?.payinCallbackUrl ?? "",
        payoutCallbackUrl: body.data?.payoutCallbackUrl ?? "",
        genericCallbackUrl: body.data?.genericCallbackUrl ?? "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load settings");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function saveSettings() {
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/callbacks/settings", {
        method: "PUT",
        headers: {
          ...authHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setError(body?.message ?? `Save failed (${res.status})`);
        return;
      }
      setMessage("Callback URLs saved");
      setSettings({
        payinCallbackUrl: body.data?.payinCallbackUrl ?? "",
        payoutCallbackUrl: body.data?.payoutCallbackUrl ?? "",
        genericCallbackUrl: body.data?.genericCallbackUrl ?? "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function trigger() {
    setTriggering(true);
    setMessage(null);
    setError(null);
    setLastResult("");
    try {
      const res = await fetch("/api/callbacks/trigger", {
        method: "POST",
        headers: {
          ...authHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ event, orderId }),
      });
      const body = await res.json().catch(() => null);
      const pretty = JSON.stringify(body, null, 2);
      setLastResult(pretty);
      if (!res.ok) {
        setError(body?.message ?? `Trigger failed (${res.status})`);
        return;
      }
      setMessage(body?.message ?? `Triggered ${event}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Trigger failed");
    } finally {
      setTriggering(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Webhook className="size-4 text-primary" />
              Saved callback URLs
            </CardTitle>
            <CardDescription>
              Payin events go to payin + generic. Payout events go to payout +
              generic.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <CallbackSettingsSkeleton />
            ) : (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="payin-cb">Payin callback URL</Label>
                  <Input
                    id="payin-cb"
                    value={settings.payinCallbackUrl}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        payinCallbackUrl: e.target.value,
                      }))
                    }
                    placeholder="https://your-app.com/webhooks/payin"
                    className="font-mono text-xs"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Receives payin.success / payin.failed / payin.expire
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="payout-cb">Payout callback URL</Label>
                  <Input
                    id="payout-cb"
                    value={settings.payoutCallbackUrl}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        payoutCallbackUrl: e.target.value,
                      }))
                    }
                    placeholder="https://your-app.com/webhooks/payout"
                    className="font-mono text-xs"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Receives payout.success / payout.failed
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="generic-cb">Generic callback URL</Label>
                  <Input
                    id="generic-cb"
                    value={settings.genericCallbackUrl}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        genericCallbackUrl: e.target.value,
                      }))
                    }
                    placeholder="https://webhook.site/your-id"
                    className="font-mono text-xs"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Receives both payin and payout events (good for testing)
                  </p>
                </div>
                <Button type="button" onClick={saveSettings} disabled={saving}>
                  {saving ? (
                    <Loader2 className="animate-spin" data-icon="inline-start" />
                  ) : (
                    <Save data-icon="inline-start" />
                  )}
                  Save URLs
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Manual trigger</CardTitle>
            <CardDescription>
              Fire a callback for a specific orderId to the saved URLs.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cb-event">Event</Label>
              <AppSelect
                id="cb-event"
                value={event}
                onValueChange={(value) => setEvent(value as CallbackEvent)}
                placeholder="Select event"
                options={CALLBACK_EVENTS.map((item) => ({
                  value: item,
                  label: item,
                  description: item.startsWith("payin.")
                    ? "Sent to payin + generic URLs"
                    : "Sent to payout + generic URLs",
                }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cb-order">Order ID</Label>
              <Input
                id="cb-order"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="ORDTEST7092122118991"
                className="font-mono"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  "payin.success",
                  "payin.failed",
                  "payin.expire",
                  "payout.success",
                  "payout.failed",
                ] as CallbackEvent[]
              ).map((item) => (
                <Badge
                  key={item}
                  variant={event === item ? "default" : "outline"}
                  className="cursor-pointer font-mono text-[10px]"
                  onClick={() => setEvent(item)}
                >
                  {item}
                </Badge>
              ))}
            </div>
            <Button type="button" onClick={trigger} disabled={triggering}>
              {triggering ? (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              ) : (
                <Play data-icon="inline-start" />
              )}
              Trigger callback
            </Button>
          </CardContent>
        </Card>
      </div>

      {message ? (
        <Alert>
          <Webhook />
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}
      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <CodeBlock title="Example callback payload" code={SAMPLE_PAYLOAD} />
        {triggering ? (
          <div className="rounded-xl border border-border p-4">
            <p className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Triggering callback…
            </p>
            <ResponseSkeleton />
          </div>
        ) : lastResult ? (
          <CodeBlock title="Last trigger response" code={lastResult} />
        ) : (
          <div className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
            Trigger result will appear here
          </div>
        )}
      </div>
    </div>
  );
}
