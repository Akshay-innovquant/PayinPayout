export type PayinStatus = "pending" | "success" | "failed" | "expired";
export type PayoutStatus = "pending" | "success" | "failed";

export type CallbackEvent =
  | "payin.success"
  | "payin.failed"
  | "payin.expire"
  | "payout.success"
  | "payout.failed";

export const CALLBACK_EVENTS: CallbackEvent[] = [
  "payin.success",
  "payin.failed",
  "payin.expire",
  "payout.success",
  "payout.failed",
];

export type CallbackDeliveryResult = {
  url: string;
  target: "payin" | "payout" | "generic";
  ok: boolean;
  status?: number;
  body?: string;
  error?: string;
};

export type CallbackPayload = {
  event: CallbackEvent;
  orderId: string;
  amount?: number;
  status: string;
  type: "payin" | "payout";
  paymentMethod?: string;
  utr?: string;
  paymentLink?: string;
  mode?: string;
  ip?: string;
  triggeredAt: string;
  source: "auto" | "manual" | "payment_page";
};
