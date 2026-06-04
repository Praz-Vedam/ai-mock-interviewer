/** Server and public flags for Safe Exam Browser enforcement. */

export function isSebEnforcementEnabled(): boolean {
  return process.env.SEB_REQUIRED === "true";
}

export function isSebStrictConfig(): boolean {
  return process.env.SEB_STRICT_CONFIG !== "false";
}

export function getPublicSebRequired(): boolean {
  return process.env.NEXT_PUBLIC_SEB_REQUIRED === "true";
}

export function resolveAppBaseUrl(requestOrigin?: string): string {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.APP_URL ??
    process.env.VERCEL_URL;

  if (configured) {
    const trimmed = configured.replace(/\/$/, "");
    return trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
  }

  if (requestOrigin) {
    return requestOrigin.replace(/\/$/, "");
  }

  return "http://localhost:3000";
}
