import { createFileRoute } from "@tanstack/react-router";
import { createSupabaseUserClient } from "@bluechip/supabase/server";
import { getCopilot } from "@bluechip/shared/copilots";
import {
  MEMBERSHIP_ERROR_CODES,
  parseMembershipLockReason,
} from "@bluechip/shared/membership";
import {
  AiConfigurationError,
  AiRateLimitError,
  mapAiError,
  streamAiMessages,
} from "@/lib/ai-provider.server";
import { assertActiveMemberAccess } from "@/lib/membership-guard.server";

export const Route = createFileRoute("/api/ai/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authHeader = request.headers.get("authorization");
        if (!authHeader?.startsWith("Bearer ")) {
          return new Response("Unauthorized", { status: 401 });
        }
        const token = authHeader.slice(7);

        const supabase = createSupabaseUserClient(token);

        const { data: claimsData, error: claimsErr } = await supabase.auth.getClaims(token);
        if (claimsErr || !claimsData?.claims?.sub) {
          return new Response("Unauthorized", { status: 401 });
        }
        const userId = claimsData.claims.sub;
        const emailHint =
          typeof claimsData.claims.email === "string" ? claimsData.claims.email : undefined;

        try {
          await assertActiveMemberAccess({
            userId,
            emailHint,
          });
        } catch (err) {
          const reason = parseMembershipLockReason(err);
          if (reason) {
            const code =
              reason === "expired"
                ? MEMBERSHIP_ERROR_CODES.EXPIRED
                : MEMBERSHIP_ERROR_CODES.PAUSED;
            return new Response(JSON.stringify({ error: code, reason }), {
              status: 403,
              headers: { "Content-Type": "application/json" },
            });
          }
          throw err;
        }

        let body: { copilotSlug?: string; conversationId?: string; message?: string };
        try {
          body = await request.json();
        } catch {
          return new Response("Bad request", { status: 400 });
        }

        const copilotSlug = String(body.copilotSlug || "");
        const message = String(body.message || "").trim();
        if (!message || message.length > 8000) return new Response("Invalid message", { status: 400 });

        const copilot = getCopilot(copilotSlug);
        if (!copilot) return new Response("Unknown copilot", { status: 404 });

        // Get or create conversation
        let conversationId = body.conversationId;
        if (!conversationId) {
          const { data: conv, error: convErr } = await supabase
            .from("ai_conversations")
            .insert({ user_id: userId, copilot_slug: copilotSlug, title: message.slice(0, 60) })
            .select("id")
            .single();
          if (convErr || !conv) return new Response("Failed to create conversation", { status: 500 });
          conversationId = conv.id;
        }

        // Load prior messages
        const { data: prior } = await supabase
          .from("ai_messages")
          .select("role, content")
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: true })
          .limit(40);

        // Save user message
        await supabase.from("ai_messages").insert({
          conversation_id: conversationId,
          user_id: userId,
          role: "user",
          content: message,
        });

        const conversationMessages = [
          ...(prior || []).map((m) => ({
            role: (m.role === "assistant" ? "assistant" : "user") as "user" | "assistant",
            content: m.content,
          })),
          { role: "user" as const, content: message },
        ];

        let aiStream: ReturnType<typeof streamAiMessages>;
        try {
          aiStream = streamAiMessages({
            system: copilot.systemPrompt,
            messages: conversationMessages,
          });
        } catch (err) {
          const mapped = mapAiError(err);
          if (mapped instanceof AiRateLimitError) {
            return new Response(mapped.message, { status: 429 });
          }
          if (mapped instanceof AiConfigurationError) {
            return new Response(mapped.message, { status: 500 });
          }
          return new Response(mapped.message, { status: 500 });
        }

        // Pipe SSE through, accumulate assistant text, save on close
        const encoder = new TextEncoder();
        let assistantText = "";

        const stream = new ReadableStream({
          async start(controller) {
            // First, send the conversation id as a meta event
            controller.enqueue(
              encoder.encode(`event: meta\ndata: ${JSON.stringify({ conversationId })}\n\n`),
            );

            try {
              for await (const delta of aiStream.textStream) {
                if (delta) {
                  assistantText += delta;
                  controller.enqueue(encoder.encode(`data: ${JSON.stringify({ delta })}\n\n`));
                }
              }
              // persist final assistant message
              if (assistantText) {
                await supabase.from("ai_messages").insert({
                  conversation_id: conversationId,
                  user_id: userId,
                  role: "assistant",
                  content: assistantText,
                });
                await supabase
                  .from("ai_conversations")
                  .update({ updated_at: new Date().toISOString() })
                  .eq("id", conversationId);
              }
              controller.enqueue(encoder.encode(`event: done\ndata: {}\n\n`));
            } catch (e) {
              const mapped = mapAiError(e);
              controller.enqueue(
                encoder.encode(
                  `event: error\ndata: ${JSON.stringify({ message: mapped.message })}\n\n`,
                ),
              );
            } finally {
              controller.close();
            }
          },
        });

        return new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
          },
        });
      },
    },
  },
});
