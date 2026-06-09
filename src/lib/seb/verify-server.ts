import type { NextRequest } from "next/server";
import { removeURLFragment } from "@certible/seb-node";
import type { InterviewType } from "@/types/interview";
import { verifyInterviewConfigKeyHash } from "@/lib/seb/config";
import { isSebEnforcementEnabled, isSebStrictConfig, resolveAppBaseUrl } from "@/lib/seb/env";

const VALID_TYPES: InterviewType[] = ["hr", "dsa", "system-design", "resume", "vsat"];

export function isSafeExamBrowserUserAgent(userAgent: string | null): boolean {
  if (!userAgent) return false;
  return /safeexambrowser|seb_/i.test(userAgent);
}

function headerValue(value: string | null): string | null {
  return value?.trim() || null;
}

export function getConfigKeyHashFromRequest(req: NextRequest): string | null {
  return (
    headerValue(req.headers.get("x-safeexambrowser-configkeyhash")) ??
    headerValue(req.headers.get("x-seb-configkeyhash"))
  );
}

export function resolveRequestUrl(req: NextRequest): string {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const host = forwardedHost ?? req.headers.get("host") ?? "localhost:3000";
  const proto = req.headers.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https");
  const pathname = req.nextUrl.pathname;
  const search = req.nextUrl.search;
  return removeURLFragment(`${proto}://${host}${pathname}${search}`);
}

/** SEB hashes the page URL; API routes must verify using the interview page referer. */
export function resolveSebConfigKeyUrl(req: NextRequest): string {
  const clientPageUrl = headerValue(req.headers.get("x-seb-page-url"));
  if (clientPageUrl) {
    try {
      return removeURLFragment(clientPageUrl);
    } catch {
      /* fall through */
    }
  }

  const pageUrl = req.nextUrl.searchParams.get("pageUrl");
  if (pageUrl) {
    try {
      return removeURLFragment(pageUrl);
    } catch {
      /* fall through */
    }
  }

  const referer = req.headers.get("referer");
  if (referer && req.nextUrl.pathname.startsWith("/api/")) {
    try {
      return removeURLFragment(referer);
    } catch {
      /* fall through */
    }
  }

  return resolveRequestUrl(req);
}

export function inferInterviewTypeFromRequest(req: NextRequest): InterviewType {
  const referer = req.headers.get("referer");
  if (referer) {
    try {
      const match = new URL(referer).pathname.match(/^\/interview\/([^/]+)/);
      const type = match?.[1] as InterviewType | undefined;
      if (type && VALID_TYPES.includes(type)) return type;
    } catch {
      /* ignore malformed referer */
    }
  }

  const typeParam = req.nextUrl.searchParams.get("type");
  if (typeParam && VALID_TYPES.includes(typeParam as InterviewType)) {
    return typeParam as InterviewType;
  }

  return "hr";
}

export interface SebVerificationResult {
  inSeb: boolean;
  configValid: boolean;
  valid: boolean;
  interviewType: InterviewType;
  requestUrl: string;
}

export function verifySebRequest(req: NextRequest, interviewType?: InterviewType): SebVerificationResult {
  const type = interviewType ?? inferInterviewTypeFromRequest(req);
  const requestUrl = resolveRequestUrl(req);
  const configKeyUrl = resolveSebConfigKeyUrl(req);
  const baseUrl = resolveAppBaseUrl(`${req.nextUrl.protocol}//${req.nextUrl.host}`);
  const inSeb = isSafeExamBrowserUserAgent(req.headers.get("user-agent"));
  const receivedHash = getConfigKeyHashFromRequest(req);

  const configValid = isSebStrictConfig()
    ? verifyInterviewConfigKeyHash(configKeyUrl, type, receivedHash, baseUrl)
    : inSeb || Boolean(receivedHash);

  const valid = inSeb && configValid;

  return { inSeb, configValid, valid, interviewType: type, requestUrl };
}

export function assertSebRequest(req: NextRequest): SebVerificationResult | null {
  if (!isSebEnforcementEnabled()) return null;
  return verifySebRequest(req);
}

export function isSebRequestAllowed(req: NextRequest): boolean {
  const enforcement = assertSebRequest(req);
  if (!enforcement) return true;
  return enforcement.valid;
}
