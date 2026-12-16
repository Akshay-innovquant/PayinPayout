"use server";

import { revalidatePath } from "next/cache";
import { connectDb } from "@/lib/db";
import { dispatchPayinEvent, findPayinById } from "@/lib/callback";
import type { CallbackEvent } from "@/lib/types";
import { generateUtr } from "@/lib/outcome";

const ACTION_TO_EVENT: Record<
  "success" | "failed" | "expired",
  CallbackEvent
> = {
  success: "payin.success",
  failed: "payin.failed",
  expired: "payin.expire",
};

export async function resolvePayinAction(
  id: string,
  action: "success" | "failed" | "expired",
): Promise<{ ok: boolean; message: string; event?: CallbackEvent }> {
  await connectDb();
  const tx = await findPayinById(id);
  if (!tx) return { ok: false, message: "Transaction not found" };

  const event = ACTION_TO_EVENT[action];
  const status = action === "expired" ? "expired" : action;

  tx.status = status;
  tx.outCome =
    status === "success" ? "success" : status === "failed" ? "failed" : "expire";
  tx.httpStatus =
    status === "success" ? 200 : status === "failed" ? 400 : 404;
  tx.utr = status === "success" ? tx.utr || generateUtr() : "";
  tx.message =
    status === "success"
      ? "payin initiated successfully"
      : status === "failed"
        ? "payin initiated failed"
        : "payin expired";

  if (status !== "success") {
    tx.paymentLink = tx.paymentLink || "";
  }

  await tx.save();

  const result = await dispatchPayinEvent(tx, event, "payment_page");

  revalidatePath(`/pay/${id}`);

  if (result.skipped) {
    return {
      ok: true,
      message: `${tx.message} (no callback URLs saved — configure in API docs)`,
      event,
    };
  }

  const failed = result.deliveries.filter((d) => !d.ok);
  if (failed.length && failed.length === result.deliveries.length) {
    return {
      ok: true,
      message: `${tx.message} · callback event ${event} failed to deliver`,
      event,
    };
  }

  return {
    ok: true,
    message: `${tx.message} · callback ${event} sent`,
    event,
  };
}
