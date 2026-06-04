"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, PencilLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useProfileStore } from "@/store/profile-store";

function normalizePhone(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  return hasPlus ? `+${digits}` : digits;
}

function isValidPhone(value: string): boolean {
  const normalized = normalizePhone(value);
  return /^\+?\d{10,15}$/.test(normalized);
}

export default function ProfilePage() {
  const { fullName, email, mobileNumber, setMobileNumber } = useProfileStore();
  const [draftMobile, setDraftMobile] = useState(mobileNumber);
  const [isEditing, setIsEditing] = useState(mobileNumber.length === 0);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const displayMobile = useMemo(() => (mobileNumber ? mobileNumber : "Not added"), [mobileNumber]);

  const handleSave = () => {
    setSaved(false);
    setError("");
    if (!isValidPhone(draftMobile)) {
      setError("Enter a valid mobile number (10-15 digits, optional +country code).");
      return;
    }
    const normalized = normalizePhone(draftMobile);
    setMobileNumber(normalized);
    setDraftMobile(normalized);
    setIsEditing(false);
    setSaved(true);
  };

  const handleCancel = () => {
    setDraftMobile(mobileNumber);
    setError("");
    setSaved(false);
    setIsEditing(false);
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-6 py-10">
      <div className="mb-6">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
      </div>

      <Card>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Profile</h1>
            <p className="mt-1 text-sm text-zinc-400">Update your contact details anytime.</p>
          </div>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)} className="gap-2">
              <PencilLine className="h-3.5 w-3.5" />
              Edit
            </Button>
          )}
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-zinc-500">Full name</p>
            <p className="mt-1 text-sm text-zinc-200">{fullName}</p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wide text-zinc-500">Email</p>
            <p className="mt-1 text-sm text-zinc-200">{email || "Not added"}</p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wide text-zinc-500">Mobile number</p>
            {!isEditing ? (
              <p className="mt-1 text-sm text-zinc-200">{displayMobile}</p>
            ) : (
              <div className="mt-2">
                <input
                  type="tel"
                  value={draftMobile}
                  onChange={(e) => setDraftMobile(e.target.value)}
                  placeholder="+919999999999"
                  className="w-full rounded-xl border border-white/20 bg-black/20 px-3 py-2 text-sm text-white outline-none ring-cyan-400/40 placeholder:text-zinc-500 focus:ring-2"
                />
                {error ? <p className="mt-2 text-xs text-rose-400">{error}</p> : null}
              </div>
            )}
          </div>
        </div>

        {saved && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mobile number updated
          </div>
        )}

        {isEditing && (
          <div className="mt-6 flex items-center gap-2">
            <Button onClick={handleSave}>Save changes</Button>
            <Button variant="ghost" onClick={handleCancel}>
              Cancel
            </Button>
          </div>
        )}
      </Card>
    </main>
  );
}
