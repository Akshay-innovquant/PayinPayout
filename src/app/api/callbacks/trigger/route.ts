import type { NextRequest } from "next/server";
import { connectDb } from "@/lib/db";
import {
  dispatchCallback,
  dispatchPayinEvent,
  dispatchPayoutEvent,
  findPayinByOrderId,
  findPayoutByOrderId,
  isCallbackEvent,
} from "@/lib/callback";
import { error, json, readJsonBody } from "@/lib/http";
import type { CallbackEvent, CallbackPayload } from "@/lib/types";

type Body = {
  event?: string;
  orderId?: string;
};

export async function POST(request: NextRequest) {
  const { data, parseError } = await readJsonBody<Body>(request);
  if (parseError || !data) return error(parseError ?? "Invalid body", 400);

  if (!data.event || !isCallbackEvent(data.event)) {
    return error(
      'event is required. Use: "payin.success" | "payin.failed" | "payin.expire" | "payout.success" | "payout.failed"',
      400,
    );
  }

  if (!data.orderId?.trim()) return error("orderId is required", 400);

  const event = data.event as CallbackEvent;
  const orderId = data.orderId.trim();

  await connectDb();

  if (event.startsWith("payin.")) {
    const tx = await findPayinByOrderId(orderId);
    if (!tx) {
      // Still allow manual fire with minimal payload if order not in DB
      const payload: CallbackPayload = {
        event,
        orderId,
        status:
          event === "payin.success"
            ? "success"
            : event === "payin.failed"
              ? "failed"
              : "expired",
        type: "payin",
        triggeredAt: new Date().toISOString(),
        source: "manual",
      };
      const result = await dispatchCallback(payload);
      if (result.skipped) {
        return error(
          "No callback URLs configured. Save payin and/or generic URL first.",
          400,
        );
      }
      return json({
        success: true,
        message: `Triggered ${event} (order not found in DB — minimal payload)`,
        data: { event, orderId, deliveries: result.deliveries },
      });
    }

    const result = await dispatchPayinEvent(tx, event, "manual");
    if (result.skipped) {
      return error(
        "No callback URLs configured. Save payin and/or generic URL first.",
        400,
      );
    }
    return json({
      success: true,
      message: `Triggered ${event}`,
      data: { event, orderId, deliveries: result.deliveries },
    });
  }

  const tx = await findPayoutByOrderId(orderId);
  if (!tx) {
    const payload: CallbackPayload = {
      event,
      orderId,
      status: event === "payout.success" ? "success" : "failed",
      type: "payout",
      triggeredAt: new Date().toISOString(),
      source: "manual",
    };
    const result = await dispatchCallback(payload);
    if (result.skipped) {
      return error(
        "No callback URLs configured. Save payout and/or generic URL first.",
        400,
      );
    }
    return json({
      success: true,
      message: `Triggered ${event} (order not found in DB — minimal payload)`,
      data: { event, orderId, deliveries: result.deliveries },
    });
  }

  const result = await dispatchPayoutEvent(tx, event, "manual");
  if (result.skipped) {
    return error(
      "No callback URLs configured. Save payout and/or generic URL first.",
      400,
    );
  }

  return json({
    success: true,
    message: `Triggered ${event}`,
    data: { event, orderId, deliveries: result.deliveries },
  });
}
