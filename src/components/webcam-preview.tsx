"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";

export function WebcamPreview({ active }: { active: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;

    let stream: MediaStream | null = null;
    navigator.mediaDevices
      ?.getUserMedia({ video: true, audio: false })
      .then((s) => {
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() => setError("Camera access denied"));

    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [active]);

  return (
    <Card className="relative overflow-hidden p-0">
      <div className="absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full bg-black/50 px-2 py-1 text-xs">
        <span className={`h-2 w-2 rounded-full ${active ? "animate-pulse bg-red-500" : "bg-zinc-500"}`} />
        {active ? "Live" : "Preview"}
      </div>
      {error ? (
        <div className="flex h-48 items-center justify-center bg-zinc-900/80 text-sm text-zinc-400">
          {error}
        </div>
      ) : (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="h-48 w-full object-cover"
        />
      )}
    </Card>
  );
}
