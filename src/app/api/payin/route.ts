import type { NextRequest } from "next/server";
import { connectDb } from "@/lib/db";
import { PayinModel } from "@/lib/models/payin";
import { dispatchPayinEvent, payinEventFromStatus } from "@/lib/callback";
import { error, getBaseUrl, json, readJsonBody } from "@/lib/http";
import {
  generateUtr,
  getClientIp,
  httpStatusForOutcome,
  resolvePayinOutcome,
  type PayinOutcome,
} from "@/lib/outcome";

type CreatePayinBody = {
  orderId?: string;
  amount?: number | string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  outCome?: string;
  outcome?: string;
  callbackUrl?: string;
};

function payinMessage(outCome: PayinOutcome): string {
  switch (outCome) {
    case "success":
      return "payin initiated successfully";
    case "failed":
      return "payin initiated failed";
    case "expire":
      return "payin expired";
    case "not_found":
      return "payin not found";
    case "server_error":
      return "Internal server error";
    case "bad_request":
      return "Bad request";
  }
}

function payinDbStatus(
  outCome: PayinOutcome,
):
  | "success"
  | "failed"
  | "expired"
  | "not_found"
  | "server_error"
  | "bad_request" {
  switch (outCome) {
    case "success":
      return "success";
    case "failed":
      return "failed";
    case "expire":
      return "expired";
    case "not_found":
      return "not_found";
    case "server_error":
      return "server_error";
    case "bad_request":
      return "bad_request";
  }
}

export async function POST(request: NextRequest) {
  const { data, parseError } = await readJsonBody<CreatePayinBody>(request);
  if (parseError || !data) return error(parseError ?? "Invalid body", 400);

  const amount = Number(data.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return error("amount must be a positive number", 400);
  }

  if (!data.orderId?.trim()) return error("orderId is required", 400);
  if (!data.customerName?.trim()) return error("customerName is required", 400);
  if (!data.customerPhone?.trim()) return error("customerPhone is required", 400);
  if (!data.customerEmail?.trim()) return error("customerEmail is required", 400);

  const outCome = resolvePayinOutcome(data as Record<string, unknown>);
  if (!outCome) {
    return error(
      'outCome is required. Use: "success" | "failed" | "expire" | "not_found" | "server_error" | "bad_request"',
      400,
    );
  }

  if (data.callbackUrl) {
    try {
      new URL(data.callbackUrl);
    } catch {
      return error("callbackUrl must be a valid URL", 400);
    }
  }

  // Forced bad_request via outCome (valid payload, simulated 400)
  if (outCome === "bad_request") {
    return error("Bad request", 400, { status: "bad_request" });
  }

  await connectDb();

  const ip = getClientIp(request.headers);
  const httpStatus = httpStatusForOutcome(outCome);
  const isSuccess = outCome === "success";
  const status = payinDbStatus(outCome);
  const message = payinMessage(outCome);
  const utr = isSuccess ? generateUtr() : "";

  const payin = await PayinModel.create({
    orderId: data.orderId.trim(),
    amount,
    customerName: data.customerName.trim(),
    customerPhone: data.customerPhone.trim(),
    customerEmail: data.customerEmail.trim(),
    outCome,
    status,
    httpStatus,
    paymentMethod: "UPI",
    utr,
    paymentLink: "",
    ip,
    currency: "INR",
    callbackUrl: data.callbackUrl?.trim() || "",
    callbackSent: false,
    message,
  });

  if (isSuccess) {
    payin.paymentLink = `${getBaseUrl(request)}/pay/${payin._id.toString()}`;
    await payin.save();
  }

  const autoEvent = payinEventFromStatus(status);
  if (autoEvent) {
    await dispatchPayinEvent(payin, autoEvent, "auto");
  }

  const responseData = {
    orderId: payin.orderId,
    amount: payin.amount,
    status: isSuccess ? "INR" : status,
    paymentMethod: payin.paymentMethod,
    utr: payin.utr,
    paymentLink: payin.paymentLink || "",
    ip: payin.ip,
  };

  if (outCome === "server_error") {
    return json(
      {
        success: false,
        message: "Internal server error",
        status: 500,
        data: responseData,
      },
      500,
    );
  }

  if (outCome === "not_found" || outCome === "expire") {
    return json(
      {
        success: false,
        message,
        status: outCome === "expire" ? "expired" : "not_found",
        data: {
          ...responseData,
          status: outCome === "expire" ? "expired" : "not_found",
          paymentLink: "",
          utr: "",
        },
      },
      404,
    );
  }

  if (outCome === "failed") {
    return json(
      {
        success: false,
        message: "payin initiated failed",
        status: "failed",
        data: {
          ...responseData,
          status: "failed",
          paymentLink: "",
          utr: "",
        },
      },
      400,
    );
  }

  return json(
    {
      success: true,
      message: "payin initiated successfully",
      data: responseData,
    },
    200,
  );
}

export async function GET() {
  await connectDb();
  const items = await PayinModel.find().sort({ createdAt: -1 }).limit(100).lean();

  return json({
    success: true,
    data: items.map((tx) => ({
      id: String(tx._id),
      orderId: tx.orderId,
      amount: tx.amount,
      status: tx.status,
      outCome: tx.outCome,
      httpStatus: tx.httpStatus,
      paymentMethod: tx.paymentMethod,
      utr: tx.utr,
      paymentLink: tx.paymentLink,
      ip: tx.ip,
      createdAt: tx.createdAt,
    })),
  });
}
