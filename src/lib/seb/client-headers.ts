"use client";

import { getSEBKeys, isSEBAvailable, removeURLFragment } from "@certible/seb-node/web";

/** Refresh SEB keys after client-side navigation (required on older macOS SEB builds). */
export async function refreshSebKeys(): Promise<void> {
  const updateKeys = window.SafeExamBrowser?.security?.updateKeys;
  if (!updateKeys) return;

  await new Promise<void>((resolve) => {
    updateKeys(() => resolve());
  });
}

/** Headers to forward WKWebView config-key validation to server API routes. */
export async function getSebRequestHeaders(): Promise<Record<string, string>> {
  if (!isSEBAvailable()) return {};

  await refreshSebKeys();
  const keys = getSEBKeys();
  if (!keys.configKey) return {};

  const headers: Record<string, string> = {
    "X-SEB-ConfigKeyHash": keys.configKey,
    "X-SEB-Page-Url": removeURLFragment(window.location.href),
  };

  if (keys.version) {
    headers["X-SEB-Version"] = keys.version;
  }

  return headers;
}
