import { NextRequest, NextResponse } from "next/server";

export function getExpectedBearerToken(): string {
  const raw =
    process.env.API_BEARER_TOKEN?.trim() ||
    "ledgerlab-test-token-change-me";
  // Strip accidental wrapping quotes from .env values
  return raw.replace(/^["']|["']$/g, "");
}

export function extractBearerToken(request: NextRequest): string | null {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (!scheme || scheme.toLowerCase() !== "bearer" || !token) return null;
  return token.trim();
}

export function unauthorizedResponse(message = "Unauthorized"): NextResponse {
  return NextResponse.json(
    {
      success: false,
      message,
      status: 401,
    },
    {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Bearer realm="LedgerLab", charset="UTF-8"',
      },
    },
  );
}

export function requireBearer(request: NextRequest): NextResponse | null {
  const expected = getExpectedBearerToken();
  const token = extractBearerToken(request);

  if (!token) {
    return unauthorizedResponse(
      "Missing Authorization header. Use: Authorization: Bearer <token>",
    );
  }

  if (token !== expected) {
    return unauthorizedResponse("Invalid bearer token");
  }

  return null;
}
