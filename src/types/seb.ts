import type { InterviewType } from "@/types/interview";

export interface SebStatusResponse {
  required: boolean;
  strictConfig: boolean;
  inSeb: boolean;
  configValid: boolean;
  allowed: boolean;
  interviewType: InterviewType;
  sebVersion: string | null;
}

export interface SebConfigMetaResponse {
  interviewType: InterviewType;
  startURL: string;
  configKey: string;
  downloadUrl: string;
  required: boolean;
}
