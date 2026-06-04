"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ProfileState {
  fullName: string;
  email: string;
  mobileNumber: string;
  setProfile: (payload: { fullName?: string; email?: string; mobileNumber?: string }) => void;
  setMobileNumber: (mobileNumber: string) => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      fullName: "Candidate",
      email: "",
      mobileNumber: "",
      setProfile: (payload) =>
        set((state) => ({
          fullName: payload.fullName ?? state.fullName,
          email: payload.email ?? state.email,
          mobileNumber: payload.mobileNumber ?? state.mobileNumber,
        })),
      setMobileNumber: (mobileNumber) => set({ mobileNumber }),
    }),
    {
      name: "profile-store-v1",
    }
  )
);
