import { createServerFn } from "@tanstack/react-start";
import {
  analyzeTextStructure,
  MAX_RESUME_TEXT_CHARS,
  MIN_RESUME_TEXT_CHARS,
  normalizeResumeText,
  type ResumeAnalysisResult,
  type ResumeLayoutMeta,
  type ResumeQuotaStatus,
} from "@bluechip/shared/resume-studio";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generateAiObject } from "./ai-provider.server";
import {
  buildQuotaBlockedMessage,
  buildResumeAnalysisPrompts,
  buildSafeAnalysisError,
  DEFAULT_RESUME_ANALYSIS_TIMEOUT_MS,
  mapRawQuotaRow,
  normalizeResumeAnalysisResult,
  resumeCheckAiOutputSchema,
  resumeCheckInputSchema,
  resumeLayoutMetaSchema,
  type NonSensitiveProfileContext,
} from "./resume-studio-helpers";

export type ResumeCheckQuotaSlotKind = "free" | "extra_credit" | "coin_spend";

export type AnalyzeResumeResponse =
  | {
      status: "ok";
      slotKind: ResumeCheckQuotaSlotKind;
      result: ResumeAnalysisResult;
      quota: ResumeQuotaStatus;
    }
  | {
      status: "quota_blocked";
      reason: "coins_required" | "insufficient_coins";
      message: string;
      quota: ResumeQuotaStatus;
    };

export const getResumeQuotaStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ResumeQuotaStatus> => {
    const { supabaseAdmin } = await import("@bluechip/supabase/server");
    const { data, error } = await supabaseAdmin.rpc("get_resume_check_quota", {
      _user_id: context.userId,
    });
    if (error) {
      throw new Error(error.message);
    }
    const row = Array.isArray(data) ? data[0] : null;
    if (!row) {
      throw new Error("Could not load resume quota status");
    }
    return mapRawQuotaRow(row);
  });

export const analyzeResumeCheck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => resumeCheckInputSchema.parse(d))
  .handler(async ({ data, context }): Promise<AnalyzeResumeResponse> => {
    const { supabaseAdmin } = await import("@bluechip/supabase/server");
    const { userId } = context;

    let resolvedResumeText = data.resumeText ?? "";
    let resolvedLayoutMeta: ResumeLayoutMeta | undefined = data.layoutMeta;

    if (data.useProfileResume) {
      const { data: savedResumeRow, error: resumeErr } = await supabaseAdmin
        .from("member_resumes")
        .select("extracted_text, layout_meta, page_count")
        .eq("user_id", userId)
        .maybeSingle();

      if (resumeErr) {
        throw new Error(resumeErr.message);
      }
      if (!savedResumeRow) {
        throw new Error(
          "No saved Profile Resume found. Attach your resume on Profile or drop a PDF here.",
        );
      }
      resolvedResumeText = normalizeResumeText(savedResumeRow.extracted_text).slice(
        0,
        MAX_RESUME_TEXT_CHARS,
      );
      if (resolvedResumeText.length < MIN_RESUME_TEXT_CHARS) {
        throw new Error(
          "Your saved Profile Resume did not contain enough readable text. Please replace it with a text-selectable PDF.",
        );
      }
      const parsedLayout = resumeLayoutMetaSchema.safeParse(savedResumeRow.layout_meta);
      resolvedLayoutMeta = parsedLayout.success
        ? parsedLayout.data
        : analyzeTextStructure(resolvedResumeText, savedResumeRow.page_count);
    }

    if (!resolvedLayoutMeta || resolvedResumeText.length < MIN_RESUME_TEXT_CHARS) {
      throw new Error("Resume text is too short. Please upload a text-selectable PDF resume.");
    }

    const safeInputForErrors = { resumeText: resolvedResumeText, jdText: data.jdText };

    const { data: reserveRows, error: reserveError } = await supabaseAdmin.rpc(
      "reserve_resume_check_slot",
      {
        _user_id: userId,
        _allow_coin_spend: data.allowCoinSpend,
      },
    );

    if (reserveError) {
      throw buildSafeAnalysisError(reserveError, safeInputForErrors);
    }

    const reservation = Array.isArray(reserveRows) ? reserveRows[0] : null;
    if (!reservation) {
      throw new Error("Could not reserve resume check quota");
    }

    const reservedQuota = mapRawQuotaRow(reservation);
    if (!reservation.allowed || !reservation.slot_kind) {
      const reason =
        reservation.reason === "coins_required" ? "coins_required" : "insufficient_coins";
      return {
        status: "quota_blocked",
        reason,
        message: buildQuotaBlockedMessage(reservedQuota, reason),
        quota: reservedQuota,
      };
    }

    const slotKind = reservation.slot_kind as ResumeCheckQuotaSlotKind;
    const reservedIstDate = reservation.ist_date;

    try {
      const { data: profileRow } = await supabaseAdmin
        .from("profiles")
        .select("job_title, industry, years_experience, target_role")
        .eq("id", userId)
        .maybeSingle();

      const profileContext: NonSensitiveProfileContext | null = profileRow
        ? {
            job_title: profileRow.job_title,
            industry: profileRow.industry,
            years_experience: profileRow.years_experience,
            target_role: profileRow.target_role,
          }
        : null;

      const { system, prompt, hasJobContext } = buildResumeAnalysisPrompts({
        resumeText: resolvedResumeText,
        layoutMeta: resolvedLayoutMeta,
        profileContext,
        targetCompany: data.targetCompany,
        targetRole: data.targetRole,
        jdText: data.jdText,
      });

      const rawAiOutput = await generateAiObject({
        system,
        prompt,
        schema: resumeCheckAiOutputSchema,
        timeoutMs: DEFAULT_RESUME_ANALYSIS_TIMEOUT_MS,
        maxOutputTokens: 3200,
        temperature: 0.2,
      });

      const result = normalizeResumeAnalysisResult(rawAiOutput, {
        hasJobContext,
        targetCompany: data.targetCompany,
        targetRole: data.targetRole,
      });

      const { data: finalizeRows, error: finalizeError } = await supabaseAdmin.rpc(
        "finalize_resume_check_slot",
        {
          _user_id: userId,
          _slot_kind: slotKind,
          _ist_date: reservedIstDate,
          _succeeded: true,
        },
      );

      if (finalizeError) {
        throw finalizeError;
      }

      const finalizedRow = Array.isArray(finalizeRows) ? finalizeRows[0] : null;
      const finalQuota = finalizedRow ? mapRawQuotaRow(finalizedRow) : reservedQuota;

      return {
        status: "ok",
        slotKind,
        result,
        quota: finalQuota,
      };
    } catch (err) {
      try {
        await supabaseAdmin.rpc("finalize_resume_check_slot", {
          _user_id: userId,
          _slot_kind: slotKind,
          _ist_date: reservedIstDate,
          _succeeded: false,
        });
      } catch {
        // Ignore rollback telemetry failure so the sanitized primary error surfaces.
      }

      throw buildSafeAnalysisError(err, safeInputForErrors);
    }
  });
