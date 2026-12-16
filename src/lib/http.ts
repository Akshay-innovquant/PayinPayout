import { NextRequest, NextResponse } from "next/server";

export function json(
  data: unknown,
  status = 200,
): NextResponse {
  return NextResponse.json(data, { status });
}

export function error(
  message: string,
  status = 400,
  extra?: Record<string, unknown>,
): NextResponse {
  return NextResponse.json({ success: false, message, ...extra }, { status });
}

export function getBaseUrl(request: NextRequest): string {
  const proto = request.headers.get("x-forwarded-proto") ?? "http";
  const host =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    "localhost:3000";
  return `${proto}://${host}`;
}

export async function readJsonBody<T>(
  request: NextRequest,
): Promise<{ data?: T; parseError?: string }> {
  try {
    const data = (await request.json()) as T;
    return { data };
  } catch {
    return { parseError: "Invalid JSON body" };
  }
}
