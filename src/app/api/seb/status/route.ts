import { NextRequest, NextResponse } from "next/server";
import { verifySebRequest } from "@/lib/seb/verify-server";
import {
  getPublicSebRequired,
  isSebEnforcementEnabled,
  isSebStrictConfig,
} from "@/lib/seb/env";
import type { InterviewType } from "@/types/interview";
import type { SebStatusResponse } from "@/types/seb";

const VALID_TYPES: InterviewType[] = ["hr", "dsa", "system-design", "resume", "vsat"];

export async function GET(req: NextRequest) {
  const typeParam = req.nextUrl.searchParams.get("type") ?? "hr";
  const interviewType = VALID_TYPES.includes(typeParam as InterviewType)
    ? (typeParam as InterviewType)
    : "hr";

  const verification = verifySebRequest(req, interviewType);
  const required = isSebEnforcementEnabled() || getPublicSebRequired();

  const body: SebStatusResponse = {
    required,
    strictConfig: isSebStrictConfig(),
    inSeb: verification.inSeb,
    configValid: verification.configValid,
    allowed: required ? verification.valid : true,
    interviewType: verification.interviewType,
    sebVersion:
      req.headers.get("x-safeexambrowser-version") ?? req.headers.get("x-seb-version"),
  };

  return NextResponse.json(body);
}
