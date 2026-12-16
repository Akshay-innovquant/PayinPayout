import type { NextRequest } from "next/server";
import { connectDb } from "@/lib/db";
import { PayoutModel } from "@/lib/models/payout";
import { dispatchPayoutEvent, payoutEventFromOutcome } from "@/lib/callback";
import { error, json, readJsonBody } from "@/lib/http";
import {
  httpStatusForOutcome,
  resolvePayoutOutcome,
  type PayoutOutcome,
} from "@/lib/outcome";

type CreatePayoutBody = {
  orderId?: string;
  amount?: number | string;
  mode?: string;
  beneficiaryName?: string;
  beneficiaryAccount?: string;
  beneficiaryIfsc?: string;
  beneficiaryBank?: string;
  beneficiaryPhone?: string;
  beneficiaryEmail?: string;
  outCome?: string;
  outcome?: string;
};

function payoutMessage(outCome: PayoutOutcome): string {
  switch (outCome) {
    case "success":
      return "Payout initiated successfully";
    case "failed":
      return "Payout initiated failed";
    case "not_found":
      return "Payout not found";
    case "server_error":
      return "Internal server error";
    case "bad_request":
      return "Bad request";
  }
}

export async function POST(request: NextRequest) {
  const { data, parseError } = await readJsonBody<CreatePayoutBody>(request);
  if (parseError || !data) return error(parseError ?? "Invalid body", 400);

  const amount = Number(data.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return error("amount must be a positive number", 400);
  }

  if (!data.orderId?.trim()) return error("orderId is required", 400);
  if (!data.mode?.trim()) return error("mode is required", 400);
  if (!data.beneficiaryName?.trim()) return error("beneficiaryName is required", 400);
  if (!data.beneficiaryAccount?.trim()) {
    return error("beneficiaryAccount is required", 400);
  }
  if (!data.beneficiaryIfsc?.trim()) return error("beneficiaryIfsc is required", 400);
  if (!data.beneficiaryBank?.trim()) return error("beneficiaryBank is required", 400);
  if (!data.beneficiaryPhone?.trim()) return error("beneficiaryPhone is required", 400);
  if (!data.beneficiaryEmail?.trim()) return error("beneficiaryEmail is required", 400);

  const outCome = resolvePayoutOutcome(data as Record<string, unknown>);
  if (!outCome) {
    return error(
      'outCome is required. Use: "success" | "failed" | "not_found" | "server_error" | "bad_request"',
      400,
    );
  }

  if (outCome === "bad_request") {
    return error("Bad request", 400, { status: "bad_request" });
  }

  await connectDb();

  const httpStatus = httpStatusForOutcome(outCome);
  const isSuccess = outCome === "success";
  const message = payoutMessage(outCome);
  const status = isSuccess
    ? "pending"
    : outCome === "failed"
      ? "failed"
      : outCome;

  const payout = await PayoutModel.create({
    orderId: data.orderId.trim(),
    amount,
    mode: data.mode.trim(),
    beneficiaryName: data.beneficiaryName.trim(),
    beneficiaryAccount: data.beneficiaryAccount.trim(),
    beneficiaryIfsc: data.beneficiaryIfsc.trim(),
    beneficiaryBank: data.beneficiaryBank.trim(),
    beneficiaryPhone: data.beneficiaryPhone.trim(),
    beneficiaryEmail: data.beneficiaryEmail.trim(),
    outCome,
    status,
    httpStatus,
    success: isSuccess,
    message,
  });

  const responseData = {
    orderId: payout.orderId,
    amount: payout.amount,
    mode: payout.mode,
    status: payout.status,
  };

  const autoEvent = payoutEventFromOutcome(outCome);
  if (autoEvent) {
    await dispatchPayoutEvent(payout, autoEvent, "auto");
  }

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

  if (outCome === "not_found") {
    return json(
      {
        success: false,
        message: "Payout not found",
        status: "not_found",
        data: responseData,
      },
      404,
    );
  }

  if (outCome === "failed") {
    return json(
      {
        success: false,
        message: "Payout initiated failed",
        data: {
          ...responseData,
          status: "failed",
        },
      },
      400,
    );
  }

  return json(
    {
      success: true,
      message: "Payout initiated successfully",
      data: {
        orderId: payout.orderId,
        amount: payout.amount,
        mode: payout.mode,
        status: "pending",
      },
    },
    200,
  );
}

export async function GET() {
  await connectDb();
  const items = await PayoutModel.find().sort({ createdAt: -1 }).limit(100).lean();

  return json({
    success: true,
    data: items.map((tx) => ({
      id: String(tx._id),
      orderId: tx.orderId,
      amount: tx.amount,
      mode: tx.mode,
      status: tx.status,
      outCome: tx.outCome,
      httpStatus: tx.httpStatus,
      success: tx.success,
      message: tx.message,
      createdAt: tx.createdAt,
    })),
  });
}
