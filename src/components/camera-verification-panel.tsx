"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Upload, BadgeCheck, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useInterviewHistoryStore } from "@/store/interview-history-store";
import { useInterviewStore } from "@/store/interview-store";
import { VerificationMode, VerificationResult } from "@/types/interview";

interface CameraVerificationPanelProps {
  visible: boolean;
  mode: VerificationMode;
  interviewType: string;
  questionText: string;
  answerText: string;
  followUpText?: string;
  onImageReady?: () => void;
  onVerificationComplete?: (result: VerificationResult) => void;
  onCancel?: () => void;
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Unable to read file"));
    reader.readAsDataURL(file);
  });
}

export function CameraVerificationPanel({
  visible,
  mode,
  interviewType,
  questionText,
  answerText,
  followUpText,
  onImageReady,
  onVerificationComplete,
  onCancel,
}: CameraVerificationPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { activeSessionId, attachVerificationToLatestTurn } = useInterviewHistoryStore();
  const { transcript } = useInterviewStore();

  const [captureDataUrl, setCaptureDataUrl] = useState<string>("");
  const [isCapturing, setIsCapturing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verification, setVerification] = useState<VerificationResult | null>(null);
  const [error, setError] = useState("");
  const [cameraReady, setCameraReady] = useState(false);

  const label = useMemo(
    () => (mode === "whiteboard" ? "Whiteboard verification" : "Handwritten verification"),
    [mode]
  );

  useEffect(() => {
    if (!visible) return;

    let canceled = false;
    setCameraReady(false);
    navigator.mediaDevices
      ?.getUserMedia({ video: true, audio: false })
      .then((stream) => {
        if (canceled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            setCameraReady(true);
          };
        }
      })
      .catch(() => {
        setError("Camera access denied. Use image upload instead.");
        setCameraReady(true);
      });

    return () => {
      canceled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setCameraReady(false);
    };
  }, [visible]);

  if (!visible) {
    return null;
  }

  const captureFrame = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    if (!video.videoWidth || !video.videoHeight) {
      setError("Camera is not ready yet.");
      return;
    }

    setIsCapturing(true);
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setError("Unable to access canvas.");
      setIsCapturing(false);
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/png");
    setCaptureDataUrl(dataUrl);
    onImageReady?.();
    setError("");
    setIsCapturing(false);
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      setCaptureDataUrl(dataUrl);
      onImageReady?.();
      setError("");
    } catch {
      setError("Failed to read image file");
    }
  };

  const verifyEvidence = async () => {
    if (!captureDataUrl) {
      setError("Capture or upload an image first.");
      return;
    }

    setIsVerifying(true);
    setError("");
    try {
      const response = await fetch("/api/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewType,
          mode,
          questionText,
          answerText,
          followUpText,
          imageDataUrl: captureDataUrl,
          useOllama: true,
        }),
      });

      if (!response.ok) {
        const errData = (await response.json()) as { error?: string; reason?: string };
        throw new Error(errData.reason || errData.error || "Verification failed");
      }

      const data = (await response.json()) as { verification: VerificationResult };
      setVerification(data.verification);
      if (activeSessionId) {
        attachVerificationToLatestTurn({
          id: activeSessionId,
          verification: data.verification,
        });
      }
      if (onVerificationComplete) {
        onVerificationComplete(data.verification);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setIsVerifying(false);
    }
  };

  const evidenceSummary = verification
    ? [
        `Answer score: ${verification.answerScore}/2`,
        `Image score: ${verification.imageScore ?? verification.reasoningScore}/1`,
        `Total: ${verification.totalScore}/3`,
      ]
    : [];

  const latestCandidateAnswer =
    [...transcript].reverse().find((entry) => entry.role === "candidate")?.text ?? answerText;

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-white">{label}</p>
          <p className="mt-1 text-xs text-zinc-400">
            Capture rough work or a whiteboard sketch, then verify the visible reasoning.
          </p>
        </div>
        <BadgeCheck className="h-5 w-5 text-cyan-400" />
      </div>

      {!verification ? (
        <div className="grid gap-4 lg:grid-cols-[1.3fr_0.9fr]">
          <div className="space-y-3">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/30">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={cameraReady ? "h-56 w-full object-cover" : "hidden"}
              />
              {!cameraReady ? (
                <div className="flex h-56 w-full items-center justify-center text-sm text-zinc-400">
                  Starting camera...
                </div>
              ) : null}
            </div>
            <canvas ref={canvasRef} className="hidden" />
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={captureFrame} disabled={isCapturing || !cameraReady}>
                <Camera className="mr-2 h-4 w-4" />
                {isCapturing ? "Capturing..." : "Capture image"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload image
              </Button>
              <Button
                type="button"
                className="bg-gradient-to-r from-cyan-500 to-blue-500"
                onClick={verifyEvidence}
                disabled={isVerifying || !captureDataUrl}
              >
                {isVerifying ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {isVerifying ? "Verifying..." : "Run vision verification"}
              </Button>
              {onCancel && (
                <Button type="button" variant="outline" onClick={onCancel}>
                  Cancel
                </Button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleUpload}
              />
            </div>
            {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
              <p className="text-[11px] uppercase tracking-wide text-zinc-500">Question</p>
              <p className="mt-1 text-sm text-zinc-200">{questionText || "Waiting for question..."}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
              <p className="text-[11px] uppercase tracking-wide text-zinc-500">Candidate answer</p>
              <p className="mt-1 text-sm text-zinc-200">
                {latestCandidateAnswer || "Waiting for answer..."}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
              <p className="text-[11px] uppercase tracking-wide text-zinc-500">AI follow-up</p>
              <p className="mt-1 text-sm text-zinc-200">{followUpText || "Waiting for follow-up..."}</p>
            </div>
            {captureDataUrl ? (
              <div className="overflow-hidden rounded-2xl border border-white/10">
                <img
                  src={captureDataUrl}
                  alt="Captured evidence"
                  className="h-40 w-full object-cover"
                  loading="lazy"
                />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {verification ? (
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-medium text-emerald-200">Vision verification complete</p>
            <span className="rounded-full bg-black/20 px-2 py-1 text-xs text-emerald-100">
              {verification.verified ? "Verified" : "Needs more reasoning"}
            </span>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {evidenceSummary.map((item) => (
              <div key={item} className="rounded-xl bg-black/20 px-3 py-2 text-sm text-emerald-50">
                {item}
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-emerald-100/90">{verification.feedback}</p>
          <p className="mt-2 text-xs text-emerald-200/70">
            Observed: {verification.observedItems.join(", ") || "none"} · Missing:{" "}
            {verification.missingItems.join(", ") || "none"}
          </p>
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="mt-4 w-full"
            >
              Continue interview
            </Button>
          )}
        </div>
      ) : null}
    </Card>
  );
}
