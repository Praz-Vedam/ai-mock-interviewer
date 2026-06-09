"use client";

import { useCallback, useEffect, useState } from "react";
import { generateConfigKeyHash, getSEBKeys, isSEBAvailable } from "@certible/seb-node/web";
import { getSebRequestHeaders, refreshSebKeys } from "@/lib/seb/client-headers";

function withoutUrlFragment(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return url.split("#")[0] ?? url;
  }
}
import type { InterviewType } from "@/types/interview";
import type { SebStatusResponse } from "@/types/seb";

interface SebSessionState {
  loading: boolean;
  required: boolean;
  strictConfig: boolean;
  inSeb: boolean;
  configValid: boolean;
  allowed: boolean;
  sebVersion: string | null;
  refresh: () => Promise<void>;
}

export function useSebSession(interviewType: InterviewType): SebSessionState {
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<SebStatusResponse | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      await refreshSebKeys();
      const sebHeaders = await getSebRequestHeaders();
      const pageUrl = encodeURIComponent(withoutUrlFragment(window.location.href));
      const res = await fetch(`/api/seb/status?type=${interviewType}&pageUrl=${pageUrl}`, {
        cache: "no-store",
        headers: sebHeaders,
      });
      const serverStatus = (await res.json()) as SebStatusResponse;

      if (!serverStatus.required) {
        setStatus(serverStatus);
        return;
      }

      const keys = getSEBKeys();
      const inSeb = isSEBAvailable() || keys.isAvailable || serverStatus.inSeb;
      let configValid = serverStatus.configValid;

      if (serverStatus.strictConfig && keys.configKey) {
        const metaRes = await fetch(`/api/seb/config?type=${interviewType}&format=json`, {
          cache: "no-store",
        });
        if (metaRes.ok) {
          const meta = (await metaRes.json()) as { configKey: string };
          const requestUrl = withoutUrlFragment(window.location.href);
          const expected = await generateConfigKeyHash(requestUrl, meta.configKey);
          configValid = keys.configKey.toLowerCase() === expected.toLowerCase();
        }
      }

      setStatus({
        ...serverStatus,
        inSeb,
        configValid,
        allowed: inSeb && configValid,
      });
    } finally {
      setLoading(false);
    }
  }, [interviewType]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    loading,
    required: status?.required ?? false,
    strictConfig: status?.strictConfig ?? true,
    inSeb: status?.inSeb ?? false,
    configValid: status?.configValid ?? false,
    allowed: status?.allowed ?? true,
    sebVersion: status?.sebVersion ?? null,
    refresh,
  };
}
