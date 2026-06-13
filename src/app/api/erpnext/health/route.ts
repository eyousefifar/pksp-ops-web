import { NextResponse } from "next/server";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { createFrappeClient } from "@/lib/frappe/client";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export async function GET() {
  const config = getFrappeRuntimeConfig();

  if (config.status === "disabled") {
    return NextResponse.json(
      {
        status: "not_configured",
        messageFa: "اتصال ERPNext هنوز روی سرور تنظیم نشده است.",
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store, private",
        },
      },
    );
  }

  try {
    const client = createFrappeClient({ config });
    const message = await client.callMethod<string>("ping");

    return NextResponse.json(
      {
        status: "ok",
        message,
      },
      {
        headers: {
          "Cache-Control": "no-store, private",
        },
      },
    );
  } catch (error) {
    const safeError = toSafeFrappeError(error);
    return NextResponse.json(
      {
        status: "error",
        messageFa: safeError.messageFa,
      },
      {
        status: 502,
        headers: {
          "Cache-Control": "no-store, private",
        },
      },
    );
  }
}
