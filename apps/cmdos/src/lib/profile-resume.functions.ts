import { createServerFn } from "@tanstack/react-start";
import {
  buildFallbackProfileResumeSummary,
  isOwnedResumeStoragePath,
  PROFILE_RESUME_BUCKET,
  type ProfileResumeMeta,
  type ProfileResumeSummary,
  type ProfileResumeSummaryStatus,
} from "@bluechip/shared/profile-resume";
import type { Json } from "@bluechip/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generateAiObject } from "./ai-provider.server";
import {
  buildProfileResumeSummaryPrompts,
  normalizeProfileResumeSummary,
  parseStoredProfileResumeMeta,
  profileResumeSummaryAiSchema,
  saveProfileResumeInputSchema,
} from "./profile-resume-helpers";

const PROFILE_RESUME_SUMMARY_TIMEOUT_MS = 18_000;

export const getProfileResume = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ProfileResumeMeta | null> => {
    const { supabase, userId } = context;
    const { data: row, error } = await supabase
      .from("member_resumes")
      .select(
        "file_name, file_size_bytes, page_count, word_count, structured_summary, summary_status, updated_at",
      )
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!row) return null;

    return parseStoredProfileResumeMeta(row);
  });

export const saveProfileResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => saveProfileResumeInputSchema.parse(d))
  .handler(async ({ data, context }): Promise<ProfileResumeMeta> => {
    const { userId } = context;
    if (!isOwnedResumeStoragePath(data.storagePath, userId)) {
      throw new Error("Invalid resume storage path for current member.");
    }

    const { supabaseAdmin } = await import("@bluechip/supabase/server");
    const objectFileName = data.storagePath.slice(userId.length + 1);

    const [existingRes, profileRes, storageListRes] = await Promise.all([
      supabaseAdmin
        .from("member_resumes")
        .select("storage_path")
        .eq("user_id", userId)
        .maybeSingle(),
      supabaseAdmin
        .from("profiles")
        .select("job_title, industry, years_experience")
        .eq("id", userId)
        .maybeSingle(),
      supabaseAdmin.storage.from(PROFILE_RESUME_BUCKET).list(userId, {
        limit: 10,
        search: objectFileName,
      }),
    ]);

    if (existingRes.error) throw new Error(existingRes.error.message);
    if (profileRes.error) throw new Error(profileRes.error.message);
    if (storageListRes.error) throw new Error(storageListRes.error.message);

    const uploadedExists = (storageListRes.data ?? []).some((item) => item.name === objectFileName);
    if (!uploadedExists) {
      throw new Error("Uploaded resume PDF was not found in private storage.");
    }

    const profileHints = {
      jobTitle: profileRes.data?.job_title ?? null,
      industry: profileRes.data?.industry ?? null,
      yearsExperience: profileRes.data?.years_experience ?? null,
    };

    let summary: ProfileResumeSummary;
    let summaryStatus: ProfileResumeSummaryStatus = "ready";

    try {
      const { system, prompt } = buildProfileResumeSummaryPrompts({
        extractedText: data.extractedText,
        layoutMeta: data.layoutMeta,
        profileHints,
      });

      const aiSummary = await generateAiObject({
        system,
        prompt,
        schema: profileResumeSummaryAiSchema,
        timeoutMs: PROFILE_RESUME_SUMMARY_TIMEOUT_MS,
        maxOutputTokens: 1400,
        temperature: 0.1,
      });
      summary = normalizeProfileResumeSummary(aiSummary);
    } catch {
      summary = buildFallbackProfileResumeSummary(data.extractedText, profileHints);
      summaryStatus = "fallback";
    }

    const { data: savedRow, error: saveError } = await supabaseAdmin
      .from("member_resumes")
      .upsert(
        {
          user_id: userId,
          storage_path: data.storagePath,
          file_name: data.fileName,
          file_size_bytes: data.fileSizeBytes,
          page_count: data.layoutMeta.pageCount,
          word_count: data.layoutMeta.wordCount,
          extracted_text: data.extractedText,
          layout_meta: data.layoutMeta as unknown as Json,
          structured_summary: summary as unknown as Json,
          summary_status: summaryStatus,
        },
        { onConflict: "user_id" },
      )
      .select(
        "file_name, file_size_bytes, page_count, word_count, structured_summary, summary_status, updated_at",
      )
      .single();

    if (saveError) throw new Error(saveError.message);

    const previousPath = existingRes.data?.storage_path;
    if (previousPath && previousPath !== data.storagePath) {
      await supabaseAdmin.storage
        .from(PROFILE_RESUME_BUCKET)
        .remove([previousPath])
        .catch(() => {});
    }

    return parseStoredProfileResumeMeta(savedRow, profileHints);
  });

export const getProfileResumeDownloadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ url: string; fileName: string }> => {
    const { supabase, userId } = context;
    const { data: row, error } = await supabase
      .from("member_resumes")
      .select("storage_path, file_name")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!row) {
      throw new Error("No saved resume found on your profile.");
    }

    const { supabaseAdmin } = await import("@bluechip/supabase/server");
    const { data: signed, error: signErr } = await supabaseAdmin.storage
      .from(PROFILE_RESUME_BUCKET)
      .createSignedUrl(row.storage_path, 60, { download: row.file_name });

    if (signErr || !signed?.signedUrl) {
      throw new Error(signErr?.message || "Could not generate resume download link.");
    }

    return {
      url: signed.signedUrl,
      fileName: row.file_name,
    };
  });

export const deleteProfileResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ deleted: boolean }> => {
    const { supabase, userId } = context;
    const { data: row, error: fetchErr } = await supabase
      .from("member_resumes")
      .select("storage_path")
      .eq("user_id", userId)
      .maybeSingle();

    if (fetchErr) throw new Error(fetchErr.message);
    if (!row) {
      return { deleted: false };
    }

    const { supabaseAdmin } = await import("@bluechip/supabase/server");
    const { error: delErr } = await supabaseAdmin
      .from("member_resumes")
      .delete()
      .eq("user_id", userId);
    if (delErr) throw new Error(delErr.message);

    await supabaseAdmin.storage
      .from(PROFILE_RESUME_BUCKET)
      .remove([row.storage_path])
      .catch(() => {});

    return { deleted: true };
  });
