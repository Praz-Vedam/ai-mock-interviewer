import {
  generateConfigKey,
  generateConfigKeyHash,
  generateSEBConfig,
  type SEBConfig,
  verifyConfigKeyHash,
} from "@certible/seb-node";
import type { InterviewType } from "@/types/interview";
import { resolveAppBaseUrl } from "@/lib/seb/env";

/** Non-default SEB settings used for config key generation and .seb export. */
export function buildInterviewSebConfig(startURL: string): SEBConfig {
  const host = new URL(startURL).hostname;

  return {
    startURL,
    allowQuit: process.env.SEB_ALLOW_QUIT === "true",
    browserViewMode: 1,
    // Use WKWebView on macOS/iOS — classic WebView is deprecated and shows a blocking warning.
    browserWindowWebView: 3,
    // Config key is validated via the SEB JavaScript API (see client-headers.ts).
    sendBrowserExamKey: false,
    URLFilterEnableContentFilter: false,
    enableBrowserWindowToolbar: false,
    allowSpellCheck: false,
    allowDictionaryLookup: false,
    allowFind: false,
    allowPrint: false,
    allowScreenCapture: false,
    allowDownloads: false,
    allowUploads: false,
    URLFilterEnable: true,
    URLFilterRules: [
      { active: true, regex: false, expression: host, action: 1 },
      ...(host !== "localhost"
        ? [{ active: true, regex: false, expression: "localhost", action: 1 as const }]
        : []),
      { active: true, regex: false, expression: "", action: 0 },
    ],
  };
}

export function getInterviewStartUrl(type: InterviewType, baseUrl?: string): string {
  const root = (baseUrl ?? resolveAppBaseUrl()).replace(/\/$/, "");
  return `${root}/interview/${type}`;
}

export function getInterviewConfigKey(type: InterviewType, baseUrl?: string): string {
  const override = process.env.SEB_CONFIG_KEY?.trim();
  if (override) return override.toLowerCase();

  const startURL = getInterviewStartUrl(type, baseUrl);
  return generateConfigKey(buildInterviewSebConfig(startURL));
}

export function getExpectedConfigKeyHash(
  requestUrl: string,
  type: InterviewType,
  baseUrl?: string
): string {
  const configKey = getInterviewConfigKey(type, baseUrl);
  return generateConfigKeyHash(requestUrl, configKey);
}

export function verifyInterviewConfigKeyHash(
  requestUrl: string,
  type: InterviewType,
  receivedHash: string | null | undefined,
  baseUrl?: string
): boolean {
  if (!receivedHash?.trim()) return false;
  const configKey = getInterviewConfigKey(type, baseUrl);
  return verifyConfigKeyHash(requestUrl, configKey, receivedHash.trim().toLowerCase());
}

export async function createInterviewSebFile(
  type: InterviewType,
  baseUrl?: string
): Promise<{ data: Buffer; filename: string; configKey: string; startURL: string }> {
  const startURL = getInterviewStartUrl(type, baseUrl);
  const config = buildInterviewSebConfig(startURL);
  const configKey = generateConfigKey(config);

  const password = process.env.SEB_CONFIG_PASSWORD?.trim();
  const result = await generateSEBConfig(
    config,
    password ? { encrypt: true, password } : undefined
  );

  const label = type.replace(/-/g, "_");
  return {
    data: Buffer.from(result.data),
    filename: `intervue-ai_${label}.seb`,
    configKey,
    startURL,
  };
}
