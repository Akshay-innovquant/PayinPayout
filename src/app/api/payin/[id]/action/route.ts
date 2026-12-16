import type { NextRequest } from "next/server";
import { connectDb } from "@/lib/db";
import { findPayinById, sendPayinCallback } from "@/lib/callback";
import { error, json, readJsonBody } from "@/lib/http";
import { generateUtr } from "@/lib/outcome";

type Params = { params: Promise<{ id: string }> };

type ActionBody = {
  action?: string;
};

export async function POST(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const { data, parseError } = await readJsonBody<ActionBody>(request);
  if (parseError || !data) return error(parseError ?? "Invalid body");

  const raw = (data.action ?? "").toLowerCase();
  const status =
    raw === "success"
      ? "success"
      : raw === "failed"
        ? "failed"
        : raw === "expire" || raw === "expired"
          ? "expired"
          : null;

  if (!status) {
    return error('action must be one of: "success", "failed", "expire"');
  }

  await connectDb();
  const tx = await findPayinById(id);
  if (!tx) return error("Transaction not found", 404);

  if (tx.status === "failed" || tx.status === "expired") {
    return error(`Transaction already ${tx.status}`, 409, {
      data: { orderId: tx.orderId, status: tx.status },
    });
  }

  tx.status = status;
  tx.outCome =
    status === "success" ? "success" : status === "failed" ? "failed" : "expire";
  tx.utr = status === "success" ? tx.utr || generateUtr() : "";
  tx.message =
    status === "success"
      ? "payin initiated successfully"
      : status === "failed"
        ? "payin initiated failed"
        : "payin expired";

  if (status !== "success") {
    tx.paymentLink = "";
  }

  await tx.save();

  if (tx.callbackUrl) {
    await sendPayinCallback(tx);
  }

  if (status === "failed") {
    return json(
      {
        success: false,
        message: "payin initiated failed",
        status: "failed",
        data: {
          orderId: tx.orderId,
          amount: tx.amount,
          status: "failed",
          paymentMethod: tx.paymentMethod,
          utr: "",
          paymentLink: "",
          ip: tx.ip,
        },
      },
      422,
    );
  }

  return json({
    success: status === "success",
    message: tx.message,
    data: {
      orderId: tx.orderId,
      amount: tx.amount,
      status: status === "success" ? "INR" : status,
      paymentMethod: tx.paymentMethod,
      utr: tx.utr,
      paymentLink: tx.paymentLink || "",
      ip: tx.ip,
    },
  });
}
