import { NextRequest, NextResponse } from "next/server";
import { createInterviewSebFile } from "@/lib/seb/config";
import { resolveAppBaseUrl } from "@/lib/seb/env";
import type { InterviewType } from "@/types/interview";
import type { SebConfigMetaResponse } from "@/types/seb";

const VALID_TYPES: InterviewType[] = ["hr", "dsa", "system-design", "resume", "vsat"];

export async function GET(req: NextRequest) {
  const typeParam = req.nextUrl.searchParams.get("type") ?? "hr";
  if (!VALID_TYPES.includes(typeParam as InterviewType)) {
    return NextResponse.json({ error: "Invalid interview type" }, { status: 400 });
  }

  const type = typeParam as InterviewType;
  const baseUrl = resolveAppBaseUrl(req.nextUrl.origin);
  const { data, filename, configKey, startURL } = await createInterviewSebFile(type, baseUrl);

  const format = req.nextUrl.searchParams.get("format");
  if (format === "json") {
    const body: SebConfigMetaResponse = {
      interviewType: type,
      startURL,
      configKey,
      downloadUrl: `/api/seb/config?type=${type}`,
      required: process.env.SEB_REQUIRED === "true",
    };
    return NextResponse.json(body);
  }

  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
      "X-SEB-Config-Key": configKey,
    },
  });
}
