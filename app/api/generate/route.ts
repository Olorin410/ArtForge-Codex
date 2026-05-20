import { NextResponse } from "next/server";
import { generateWithProvider } from "@/lib/ai/providers";
import type { GenerateRequest } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as GenerateRequest;
  const { provider, plan } = await generateWithProvider(body);
  return NextResponse.json({ ...plan, provider });
}
