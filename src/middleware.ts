import { NextRequest, NextResponse } from "next/server";
import { requireBearer } from "@/lib/auth";

export function middleware(request: NextRequest) {
  const authError = requireBearer(request);
  if (authError) return authError;
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
