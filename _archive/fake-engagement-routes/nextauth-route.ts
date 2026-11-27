import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    name: "Sandeshaya Auth Service",
    status: "healthy",
  });
}

export async function POST() {
  return NextResponse.json({
    success: true,
    message: "Auth provider endpoint",
  });
}
