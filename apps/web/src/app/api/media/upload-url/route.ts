import { NextRequest, NextResponse } from "next/server";
import { requestUploadUrl } from "@/features/media/actions/mediaActions";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const result = await requestUploadUrl(body);

  if (!result.success) {
    return NextResponse.json({ success: false, error: result.error }, { status: 400 });
  }

  return NextResponse.json(result);
}
