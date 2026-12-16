export type PayinOutcome =
  | "success"
  | "failed"
  | "expire"
  | "not_found"
  | "server_error"
  | "bad_request";

export type PayoutOutcome =
  | "success"
  | "failed"
  | "not_found"
  | "server_error"
  | "bad_request";

function pickOutcomeRaw(body: Record<string, unknown>): string {
  const value =
    body.outCome ??
    body.outcome ??
    body.OutCome ??
    body.Outcome ??
    body.forceStatus ??
    body.result ??
    "";
  return String(value).trim().toLowerCase();
}

export function resolvePayinOutcome(
  body: Record<string, unknown>,
): PayinOutcome | null {
  const raw = pickOutcomeRaw(body);
  if (raw === "success" || raw === "ok" || raw === "completed") return "success";
  if (raw === "failed" || raw === "fail" || raw === "failure") return "failed";
  if (raw === "expire" || raw === "expired") return "expire";
  if (raw === "not_found" || raw === "404" || raw === "notfound") return "not_found";
  if (
    raw === "server_error" ||
    raw === "error" ||
    raw === "500" ||
    raw === "internal"
  ) {
    return "server_error";
  }
  if (raw === "bad_request" || raw === "400" || raw === "invalid") {
    return "bad_request";
  }
  return null;
}

export function resolvePayoutOutcome(
  body: Record<string, unknown>,
): PayoutOutcome | null {
  const raw = pickOutcomeRaw(body);
  if (raw === "success" || raw === "ok" || raw === "completed") return "success";
  if (raw === "failed" || raw === "fail" || raw === "failure") return "failed";
  if (raw === "not_found" || raw === "404" || raw === "notfound") return "not_found";
  if (
    raw === "server_error" ||
    raw === "error" ||
    raw === "500" ||
    raw === "internal"
  ) {
    return "server_error";
  }
  if (raw === "bad_request" || raw === "400" || raw === "invalid") {
    return "bad_request";
  }
  return null;
}

/** Maps business outCome → HTTP status used for testing. */
export function httpStatusForOutcome(
  outCome: PayinOutcome | PayoutOutcome,
): number {
  switch (outCome) {
    case "success":
      return 200;
    case "failed":
    case "bad_request":
      return 400;
    case "expire":
    case "not_found":
      return 404;
    case "server_error":
      return 500;
    default:
      return 400;
  }
}

export function generateUtr(): string {
  let utr = "";
  for (let i = 0; i < 12; i += 1) {
    utr += Math.floor(Math.random() * 10).toString();
  }
  return utr;
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "127.0.0.1";
  return headers.get("x-real-ip") || "127.0.0.1";
}
