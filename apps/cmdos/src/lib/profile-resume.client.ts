import {
  buildProfileResumeStoragePath,
  PROFILE_RESUME_BUCKET,
  sanitizeResumeFileName,
} from "@bluechip/shared/profile-resume";
import type { ResumeLayoutMeta } from "@bluechip/shared/resume-studio";
import { supabase } from "@bluechip/supabase";
import { extractResumeFromPdfFile } from "@/lib/resume-pdf.client";

export type PreparedProfileResumeUpload = {
  storagePath: string;
  fileName: string;
  fileSizeBytes: number;
  extractedText: string;
  layoutMeta: ResumeLayoutMeta;
};

/**
 * Validates and extracts text from a PDF in browser memory, then uploads the PDF
 * directly to the authenticated user's private Storage folder.
 */
export async function uploadProfileResumePdf(
  file: File,
  userId: string,
): Promise<PreparedProfileResumeUpload> {
  if (typeof window === "undefined") {
    throw new Error("Profile resume upload must run in the browser.");
  }

  const cleanUserId = userId.trim();
  if (!cleanUserId) {
    throw new Error("Please sign in to upload your resume.");
  }

  const extracted = await extractResumeFromPdfFile(file);
  const storagePath = buildProfileResumeStoragePath(cleanUserId);

  const { error } = await supabase.storage.from(PROFILE_RESUME_BUCKET).upload(storagePath, file, {
    contentType: "application/pdf",
    upsert: false,
  });

  if (error) {
    throw new Error(error.message || "Could not upload your resume PDF to private storage.");
  }

  return {
    storagePath,
    fileName: sanitizeResumeFileName(file.name),
    fileSizeBytes: file.size,
    extractedText: extracted.text,
    layoutMeta: extracted.layoutMeta,
  };
}

/** Removes an orphaned storage object if finalizing database metadata fails. */
export async function cleanupUploadedResumeObject(storagePath: string): Promise<void> {
  try {
    await supabase.storage.from(PROFILE_RESUME_BUCKET).remove([storagePath]);
  } catch {
    // Non-fatal cleanup
  }
}
