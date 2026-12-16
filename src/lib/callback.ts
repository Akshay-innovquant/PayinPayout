import { PayinModel, type PayinDocument } from "./models/payin";
import { PayoutModel, type PayoutDocument } from "./models/payout";
import {
  CALLBACK_CONFIG_KEY,
  CallbackConfigModel,
  type CallbackConfigDocument,
} from "./models/callback-config";
import type {
  CallbackDeliveryResult,
  CallbackEvent,
  CallbackPayload,
} from "./types";
import { CALLBACK_EVENTS } from "./types";

export { CALLBACK_EVENTS };

export function isCallbackEvent(value: string): value is CallbackEvent {
  return CALLBACK_EVENTS.includes(value as CallbackEvent);
}

export function eventType(event: CallbackEvent): "payin" | "payout" {
  return event.startsWith("payin.") ? "payin" : "payout";
}

export async function getCallbackConfig(): Promise<CallbackConfigDocument> {
  let config = await CallbackConfigModel.findOne({ key: CALLBACK_CONFIG_KEY });
  if (!config) {
    config = await CallbackConfigModel.create({
      key: CALLBACK_CONFIG_KEY,
      payinCallbackUrl: "",
      payoutCallbackUrl: "",
      genericCallbackUrl: "",
    });
  }
  return config;
}

export async function updateCallbackConfig(input: {
  payinCallbackUrl?: string;
  payoutCallbackUrl?: string;
  genericCallbackUrl?: string;
}): Promise<CallbackConfigDocument> {
  const config = await getCallbackConfig();
  if (input.payinCallbackUrl !== undefined) {
    config.payinCallbackUrl = input.payinCallbackUrl.trim();
  }
  if (input.payoutCallbackUrl !== undefined) {
    config.payoutCallbackUrl = input.payoutCallbackUrl.trim();
  }
  if (input.genericCallbackUrl !== undefined) {
    config.genericCallbackUrl = input.genericCallbackUrl.trim();
  }
  await config.save();
  return config;
}

function validateOptionalUrl(url: string, field: string): string | null {
  if (!url) return null;
  try {
    new URL(url);
    return null;
  } catch {
    return `${field} must be a valid URL`;
  }
}

export function validateCallbackUrls(input: {
  payinCallbackUrl?: string;
  payoutCallbackUrl?: string;
  genericCallbackUrl?: string;
}): string | null {
  return (
    validateOptionalUrl(input.payinCallbackUrl ?? "", "payinCallbackUrl") ||
    validateOptionalUrl(input.payoutCallbackUrl ?? "", "payoutCallbackUrl") ||
    validateOptionalUrl(input.genericCallbackUrl ?? "", "genericCallbackUrl")
  );
}

async function postCallback(
  url: string,
  target: CallbackDeliveryResult["target"],
  payload: CallbackPayload,
): Promise<CallbackDeliveryResult> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-LedgerLab-Event": payload.event,
        "X-Order-Id": payload.orderId,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    const body = await response.text().catch(() => "");
    return {
      url,
      target,
      ok: response.ok,
      status: response.status,
      body: body.slice(0, 1000),
    };
  } catch (error) {
    return {
      url,
      target,
      ok: false,
      error: error instanceof Error ? error.message : "Callback failed",
    };
  }
}

export async function resolveCallbackTargets(
  event: CallbackEvent,
): Promise<{ target: CallbackDeliveryResult["target"]; url: string }[]> {
  const config = await getCallbackConfig();
  const targets: { target: CallbackDeliveryResult["target"]; url: string }[] =
    [];

  if (eventType(event) === "payin" && config.payinCallbackUrl) {
    targets.push({ target: "payin", url: config.payinCallbackUrl });
  }
  if (eventType(event) === "payout" && config.payoutCallbackUrl) {
    targets.push({ target: "payout", url: config.payoutCallbackUrl });
  }
  if (config.genericCallbackUrl) {
    targets.push({ target: "generic", url: config.genericCallbackUrl });
  }

  return targets;
}

export async function dispatchCallback(
  payload: CallbackPayload,
): Promise<{ deliveries: CallbackDeliveryResult[]; skipped: boolean }> {
  const targets = await resolveCallbackTargets(payload.event);
  if (!targets.length) {
    return { deliveries: [], skipped: true };
  }

  const deliveries = await Promise.all(
    targets.map(({ url, target }) => postCallback(url, target, payload)),
  );

  return { deliveries, skipped: false };
}

export function payinEventFromStatus(
  status: string,
): CallbackEvent | null {
  if (status === "success") return "payin.success";
  if (status === "failed") return "payin.failed";
  if (status === "expired" || status === "expire") return "payin.expire";
  return null;
}

export function payoutEventFromOutcome(
  outCome: string,
): CallbackEvent | null {
  if (outCome === "success") return "payout.success";
  if (outCome === "failed") return "payout.failed";
  return null;
}

export async function dispatchPayinEvent(
  tx: PayinDocument,
  event: CallbackEvent,
  source: CallbackPayload["source"],
) {
  const payload: CallbackPayload = {
    event,
    orderId: tx.orderId,
    amount: tx.amount,
    status:
      event === "payin.success"
        ? "success"
        : event === "payin.failed"
          ? "failed"
          : "expired",
    type: "payin",
    paymentMethod: tx.paymentMethod || "UPI",
    utr: tx.utr || "",
    paymentLink: tx.paymentLink || "",
    ip: tx.ip || "",
    triggeredAt: new Date().toISOString(),
    source,
  };

  const result = await dispatchCallback(payload);
  const anyOk = result.deliveries.some((d) => d.ok);

  tx.callbackSent = anyOk;
  tx.callbackResponse = {
    ok: anyOk,
    status: result.deliveries[0]?.status,
    body: JSON.stringify(result.deliveries).slice(0, 1000),
    error: result.skipped
      ? "No callback URLs configured"
      : result.deliveries.find((d) => !d.ok)?.error,
  };
  await tx.save();
  return result;
}

export async function dispatchPayoutEvent(
  tx: PayoutDocument,
  event: CallbackEvent,
  source: CallbackPayload["source"],
) {
  const payload: CallbackPayload = {
    event,
    orderId: tx.orderId,
    amount: tx.amount,
    status: event === "payout.success" ? "success" : "failed",
    type: "payout",
    mode: tx.mode,
    triggeredAt: new Date().toISOString(),
    source,
  };

  return dispatchCallback(payload);
}

export async function findPayinById(id: string): Promise<PayinDocument | null> {
  if (!/^[a-f\d]{24}$/i.test(id)) return null;
  return PayinModel.findById(id);
}

export async function findPayinByOrderId(
  orderId: string,
): Promise<PayinDocument | null> {
  return PayinModel.findOne({ orderId }).sort({ createdAt: -1 });
}

export async function findPayoutByOrderId(
  orderId: string,
): Promise<PayoutDocument | null> {
  return PayoutModel.findOne({ orderId }).sort({ createdAt: -1 });
}

/** @deprecated kept for older imports — use dispatchPayinEvent */
export async function sendPayinCallback(tx: PayinDocument) {
  const event = payinEventFromStatus(tx.status);
  if (!event) return tx;
  await dispatchPayinEvent(tx, event, "auto");
  return tx;
}
