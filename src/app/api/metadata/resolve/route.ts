import { NextResponse } from "next/server";
import { resolveMetadata } from "@/features/capture/services/metadataResolver";

export async function POST(request: Request) {
  try {
    let body: any;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const { url } = body || {};
    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { success: false, error: "Missing or invalid 'url' string parameter." },
        { status: 400 }
      );
    }

    const result = await resolveMetadata(url);

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Failed to resolve metadata from URL.",
      },
      { status: 500 }
    );
  }
}
