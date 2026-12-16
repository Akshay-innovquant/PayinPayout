import type { NextRequest } from "next/server";
import { connectDb } from "@/lib/db";
import {
  getCallbackConfig,
  updateCallbackConfig,
  validateCallbackUrls,
} from "@/lib/callback";
import { error, json, readJsonBody } from "@/lib/http";

export async function GET() {
  await connectDb();
  const config = await getCallbackConfig();
  return json({
    success: true,
    data: {
      payinCallbackUrl: config.payinCallbackUrl || "",
      payoutCallbackUrl: config.payoutCallbackUrl || "",
      genericCallbackUrl: config.genericCallbackUrl || "",
      updatedAt: config.updatedAt,
    },
  });
}

type Body = {
  payinCallbackUrl?: string;
  payoutCallbackUrl?: string;
  genericCallbackUrl?: string;
};

export async function PUT(request: NextRequest) {
  const { data, parseError } = await readJsonBody<Body>(request);
  if (parseError || !data) return error(parseError ?? "Invalid body", 400);

  const validationError = validateCallbackUrls(data);
  if (validationError) return error(validationError, 400);

  await connectDb();
  const config = await updateCallbackConfig(data);

  return json({
    success: true,
    message: "Callback URLs saved",
    data: {
      payinCallbackUrl: config.payinCallbackUrl || "",
      payoutCallbackUrl: config.payoutCallbackUrl || "",
      genericCallbackUrl: config.genericCallbackUrl || "",
      updatedAt: config.updatedAt,
    },
  });
}
