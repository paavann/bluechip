import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import {
  APICallError,
  generateText,
  NoObjectGeneratedError,
  Output,
  streamText,
  type ModelMessage,
} from "ai";
import type { z } from "zod";

const DEFAULT_BASE_URL = "https://integrate.api.nvidia.com/v1";
const DEFAULT_MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b";

export class AiConfigurationError extends Error {
  constructor(message = "AI provider is not configured") {
    super(message);
    this.name = "AiConfigurationError";
  }
}

export class AiRateLimitError extends Error {
  constructor(message = "AI rate limit reached. Please try again shortly.") {
    super(message);
    this.name = "AiRateLimitError";
  }
}

function getLlmApiKey(): string {
  const apiKey =
    process.env.LLM_API_KEY?.trim() ||
    process.env.NVIDIA_API_KEY?.trim() ||
    process.env.AI_API_KEY?.trim();
  if (!apiKey) {
    throw new AiConfigurationError("AI provider is not configured. Set LLM_API_KEY.");
  }
  return apiKey;
}

export function getAiBaseUrl(): string {
  return process.env.AI_BASE_URL?.trim().replace(/\/+$/, "") || DEFAULT_BASE_URL;
}

export function getAiModelId(override?: string): string {
  return override?.trim() || process.env.AI_MODEL?.trim() || DEFAULT_MODEL;
}

function getDefaultProviderOptions(modelId: string) {
  const effort = process.env.AI_REASONING_EFFORT?.trim();
  if (effort) {
    return { llm: { reasoningEffort: effort } };
  }
  if (getAiBaseUrl().includes("integrate.api.nvidia.com") && modelId.includes("nemotron")) {
    return { llm: { reasoningEffort: "none" } };
  }
  return undefined;
}

export function getAiLanguageModel(
  modelOverride?: string,
  options?: { supportsStructuredOutputs?: boolean },
) {
  const provider = createOpenAICompatible({
    name: "llm",
    baseURL: getAiBaseUrl(),
    apiKey: getLlmApiKey(),
    supportsStructuredOutputs: options?.supportsStructuredOutputs ?? true,
  });
  return provider.chatModel(getAiModelId(modelOverride));
}

export function mapAiError(err: unknown): Error {
  if (err instanceof AiConfigurationError || err instanceof AiRateLimitError) {
    return err;
  }
  if (APICallError.isInstance(err)) {
    if (err.statusCode === 429) {
      return new AiRateLimitError();
    }
    if (err.statusCode === 401 || err.statusCode === 403) {
      return new AiConfigurationError("AI provider authentication failed. Check LLM_API_KEY.");
    }
    return new Error(`AI service error (${err.statusCode ?? "upstream"})`);
  }
  if (NoObjectGeneratedError.isInstance(err)) {
    return new Error(
      "The AI model returned an incomplete response. Please try again — no check or Coins were used.",
    );
  }
  if (
    err instanceof Error &&
    (err.name === "AbortError" ||
      err.name === "TimeoutError" ||
      /aborted|timed out/i.test(err.message))
  ) {
    return new Error("AI request timed out. Please try again.");
  }
  if (err instanceof Error) {
    return new Error(err.message || "AI request failed");
  }
  return new Error("AI request failed");
}

function extractFirstJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1]!.trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error("AI returned invalid JSON structure");
  }
}

export async function generateAiText(params: {
  system: string;
  prompt: string;
  model?: string;
  timeoutMs?: number;
}): Promise<string> {
  const modelId = getAiModelId(params.model);
  const controller = new AbortController();
  const timeout = params.timeoutMs ? setTimeout(() => controller.abort(), params.timeoutMs) : null;
  try {
    const result = await generateText({
      model: getAiLanguageModel(modelId, { supportsStructuredOutputs: false }),
      providerOptions: getDefaultProviderOptions(modelId),
      system: params.system,
      prompt: params.prompt,
      abortSignal: controller.signal,
    });
    return result.text;
  } catch (err) {
    throw mapAiError(err);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

export function streamAiMessages(params: {
  system: string;
  messages: ModelMessage[];
  model?: string;
  abortSignal?: AbortSignal;
}) {
  const modelId = getAiModelId(params.model);
  return streamText({
    model: getAiLanguageModel(modelId, { supportsStructuredOutputs: false }),
    providerOptions: getDefaultProviderOptions(modelId),
    system: params.system,
    messages: params.messages,
    abortSignal: params.abortSignal,
  });
}

export async function generateAiObject<TSchema extends z.ZodTypeAny>(params: {
  system: string;
  prompt: string;
  schema: TSchema;
  model?: string;
  timeoutMs?: number;
  maxOutputTokens?: number;
  temperature?: number;
}): Promise<z.infer<TSchema>> {
  const modelId = getAiModelId(params.model);
  const controller = new AbortController();
  const timeout = params.timeoutMs ? setTimeout(() => controller.abort(), params.timeoutMs) : null;
  try {
    const result = await generateText({
      model: getAiLanguageModel(modelId, { supportsStructuredOutputs: true }),
      providerOptions: getDefaultProviderOptions(modelId),
      system: params.system,
      prompt: params.prompt,
      maxOutputTokens: params.maxOutputTokens,
      temperature: params.temperature,
      maxRetries: 1,
      output: Output.object({ schema: params.schema }),
      abortSignal: controller.signal,
    });
    return result.output;
  } catch (err) {
    if (NoObjectGeneratedError.isInstance(err) && err.text && err.finishReason !== "length") {
      try {
        return params.schema.parse(extractFirstJsonObject(err.text));
      } catch {
        // Fall through to compact JSON retry with expanded token budget.
      }
    }

    const canRetryCompactJson =
      !controller.signal.aborted &&
      ((APICallError.isInstance(err) && err.statusCode === 400) ||
        NoObjectGeneratedError.isInstance(err));

    // Fallback to compact JSON prompt + Zod validation if json_schema is rejected or truncated
    if (canRetryCompactJson) {
      try {
        const retryTokens = Math.max(params.maxOutputTokens ?? 2400, 3600);
        const fallback = await generateText({
          model: getAiLanguageModel(modelId, { supportsStructuredOutputs: false }),
          providerOptions: getDefaultProviderOptions(modelId),
          system: `${params.system}\nRespond ONLY with compact single-line JSON (no markdown fences, indentation, or prose) matching the requested schema.`,
          prompt: params.prompt,
          maxOutputTokens: retryTokens,
          temperature: params.temperature,
          maxRetries: 1,
          abortSignal: controller.signal,
        });
        return params.schema.parse(extractFirstJsonObject(fallback.text));
      } catch (fallbackErr) {
        throw mapAiError(fallbackErr);
      }
    }
    throw mapAiError(err);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
