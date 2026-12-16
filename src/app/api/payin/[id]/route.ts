import type { NextRequest } from "next/server";
import { connectDb } from "@/lib/db";
import { findPayinById } from "@/lib/callback";
import { error, json } from "@/lib/http";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  await connectDb();

  const tx = await findPayinById(id);
  if (!tx) {
    return error("Transaction not found", 404, { status: "not_found" });
  }

  return json({
    success: true,
    data: {
      id: tx._id.toString(),
      orderId: tx.orderId,
      amount: tx.amount,
      status: tx.status,
      outCome: tx.outCome,
      httpStatus: tx.httpStatus,
      paymentMethod: tx.paymentMethod,
      utr: tx.utr,
      paymentLink: tx.paymentLink,
      ip: tx.ip,
      customerName: tx.customerName,
      customerPhone: tx.customerPhone,
      customerEmail: tx.customerEmail,
      callbackUrl: tx.callbackUrl,
      callbackSent: tx.callbackSent,
      callbackResponse: tx.callbackResponse,
      createdAt: tx.createdAt,
      updatedAt: tx.updatedAt,
    },
  });
}
