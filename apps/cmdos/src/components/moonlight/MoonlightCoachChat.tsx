import { useEffect, useId, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import ReactMarkdown from "react-markdown";
import {
  PaperPlaneTilt as Send,
  Plus,
  Sparkle as Sparkles,
  Trash as Trash2,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import type { MoonlightOpportunity } from "@bluechip/shared/moonlight";
import { supabase } from "@bluechip/supabase";
import { Label } from "@/components/ui/label";
import { deleteConversation, getConversation, listConversations } from "@/lib/ai.functions";
import { handlePossibleLockoutError } from "@/lib/membership-lockout";

type Props = {
  hasResume: boolean;
  opportunities: MoonlightOpportunity[];
  selectedOpportunityId: string | null;
  onSelectOpportunity: (id: string | null) => void;
};

type Msg = { id: string; role: string; content: string };

const MOONLIGHT_COPILOT_SLUG = "moonlight-coach";

const STARTER_PROMPTS = [
  "Which of my top pathways gets me to my first side-income client in 14 days?",
  "How should I price and scope a starter pilot without hurting my day job?",
  "Draft a warm message to an ex-colleague or founder in my network.",
];

export function MoonlightCoachChat({
  hasResume,
  opportunities,
  selectedOpportunityId,
  onSelectOpportunity,
}: Props) {
  const qc = useQueryClient();
  const listFn = useServerFn(listConversations);
  const getFn = useServerFn(getConversation);
  const delFn = useServerFn(deleteConversation);

  const oppSelectId = useId();
  const messageInputId = useId();

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamBuf, setStreamBuf] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const convQuery = useQuery({
    queryKey: ["ai-conversations", MOONLIGHT_COPILOT_SLUG],
    queryFn: () => listFn({ data: { copilotSlug: MOONLIGHT_COPILOT_SLUG } }),
  });

  useEffect(() => {
    if (conversationId) {
      getFn({ data: { conversationId } }).then((m) => setMessages(m as Msg[]));
    } else {
      setMessages([]);
    }
  }, [conversationId, getFn]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streamBuf]);

  async function sendMessage(overrideText?: string) {
    const text = (overrideText ?? input).trim();
    if (!text || streaming) return;
    if (!overrideText) setInput("");
    setStreaming(true);
    setStreamBuf("");
    const userMsg: Msg = { id: `u-${Date.now()}`, role: "user", content: text };
    setMessages((m) => [...m, userMsg]);

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Not signed in");

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          copilotSlug: MOONLIGHT_COPILOT_SLUG,
          conversationId,
          message: text,
          moonlightOpportunityId: selectedOpportunityId ?? undefined,
        }),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text().catch(() => "");
        throw new Error(errText || `Error ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let assistantText = "";
      let newConvId: string | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const events = buf.split("\n\n");
        buf = events.pop() || "";
        for (const evt of events) {
          const lines = evt.split("\n");
          let eventName = "message";
          let dataStr = "";
          for (const ln of lines) {
            if (ln.startsWith("event: ")) eventName = ln.slice(7).trim();
            else if (ln.startsWith("data: ")) dataStr += ln.slice(6);
          }
          if (!dataStr) continue;
          try {
            const json = JSON.parse(dataStr);
            if (eventName === "meta" && json.conversationId) {
              newConvId = json.conversationId;
            } else if (eventName === "error" && json.message) {
              throw new Error(json.message);
            } else if (eventName === "message" || eventName === "data") {
              if (json.delta) {
                assistantText += json.delta;
                setStreamBuf(assistantText);
              }
            }
          } catch (err) {
            if (eventName === "error") throw err;
          }
        }
      }

      if (newConvId && !conversationId) setConversationId(newConvId);
      setMessages((m) => [
        ...m,
        { id: `a-${Date.now()}`, role: "assistant", content: assistantText },
      ]);
      setStreamBuf("");
      await qc.invalidateQueries({ queryKey: ["ai-conversations", MOONLIGHT_COPILOT_SLUG] });
    } catch (e: unknown) {
      if (handlePossibleLockoutError(e, qc)) return;
      toast.error(e instanceof Error ? e.message : "Chat failed");
      setMessages((m) => m.slice(0, -1));
    } finally {
      setStreaming(false);
    }
  }

  function newChat() {
    setConversationId(null);
    setMessages([]);
    setStreamBuf("");
  }

  async function removeConv(id: string) {
    await delFn({ data: { conversationId: id } });
    if (id === conversationId) newChat();
    await qc.invalidateQueries({ queryKey: ["ai-conversations", MOONLIGHT_COPILOT_SLUG] });
  }

  const activeOpp = opportunities.find((o) => o.id === selectedOpportunityId) ?? null;

  return (
    <div className="flex flex-col lg:flex-row gap-5 min-h-[34rem] lg:h-[calc(100vh-18rem)]">
      {/* History Sidebar */}
      <aside className="lg:w-72 flex flex-col gap-3 shrink-0 bc-card rounded-xl p-4">
        <button
          type="button"
          onClick={newChat}
          className="bc-btn-motion bc-btn-gold rounded-lg py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="size-4" aria-hidden="true" />
          New Moonlight Chat
        </button>

        <div className="space-y-1.5 pt-2">
          <Label htmlFor={oppSelectId} className="text-xs text-muted-foreground">
            Active Opportunity Context
          </Label>
          <select
            id={oppSelectId}
            value={selectedOpportunityId ?? ""}
            onChange={(e) => onSelectOpportunity(e.target.value || null)}
            className="w-full min-h-9 rounded-lg border border-border-control bg-input px-2.5 py-1.5 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-gold"
          >
            <option value="">All Moonlight Pathways</option>
            {opportunities.map((opp) => (
              <option key={opp.id} value={opp.id}>
                {opp.title}
                {opp.isSaved ? " ★" : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="bc-eyebrow text-muted-foreground mt-2">Saved Threads</div>
        <div className="flex-1 overflow-y-auto space-y-1 pr-1 max-h-48 lg:max-h-none">
          {(convQuery.data ?? []).map((c: { id: string; title: string }) => (
            <div
              key={c.id}
              className={`group flex items-center gap-2 rounded-lg px-3 py-2 text-xs border ${
                c.id === conversationId
                  ? "bg-royal/15 border-royal/40 text-foreground"
                  : "border-transparent hover:bg-surface-elevated text-muted-foreground"
              }`}
            >
              <button
                type="button"
                onClick={() => setConversationId(c.id)}
                className="flex-1 text-left truncate cursor-pointer"
              >
                {c.title}
              </button>
              <button
                type="button"
                aria-label={`Delete conversation ${c.title}`}
                onClick={() => void removeConv(c.id)}
                className="opacity-60 group-hover:opacity-100 text-muted-foreground hover:text-destructive cursor-pointer"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
          {(convQuery.data ?? []).length === 0 && (
            <div className="text-xs text-muted-foreground italic px-2 py-2">
              No Moonlight chats yet.
            </div>
          )}
        </div>
      </aside>

      {/* Main Chat Panel */}
      <section className="flex-1 flex flex-col bc-card rounded-xl overflow-hidden min-h-[28rem]">
        <header className="px-5 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-lg bg-gold/15 border border-gold/40 grid place-items-center">
              <Sparkles className="size-4 text-gold" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base">Moonlight Coach</h2>
              <p className="text-xs text-muted-foreground">
                Pre-loaded with {hasResume ? "your Profile Resume, " : ""}CPI, Career Proofs,
                Calibration
                {activeOpp ? `, and "${activeOpp.title}"` : ""}
              </p>
            </div>
          </div>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.length === 0 && !streamBuf && (
            <div className="max-w-lg mx-auto text-center mt-8 space-y-4">
              <p className="text-sm text-muted-foreground">
                Ask anything about positioning, rates, day-job boundaries, or getting your first
                client.
              </p>
              <div className="flex flex-col gap-2">
                {STARTER_PROMPTS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => void sendMessage(starter)}
                    className="text-left text-xs px-4 py-2.5 rounded-xl border border-border bg-surface-elevated/70 hover:border-gold/50 text-foreground transition-colors cursor-pointer"
                  >
                    “{starter}”
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <ChatBubble key={m.id} role={m.role} content={m.content} />
          ))}
          {streamBuf && <ChatBubble role="assistant" content={streamBuf} streaming />}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="border-t border-border p-4 flex gap-3"
        >
          <label htmlFor={messageInputId} className="sr-only">
            Message Moonlight Coach
          </label>
          <input
            id={messageInputId}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={streaming}
            placeholder="Ask Moonlight Coach about your offers, pricing, outreach, or next move…"
            className="bc-input flex-1 rounded-lg px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            className="bc-btn-motion bc-btn-gold rounded-lg px-5 font-semibold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Send className="size-4" aria-hidden="true" />
            Send
          </button>
        </form>
      </section>
    </div>
  );
}

function ChatBubble({
  role,
  content,
  streaming,
}: {
  role: string;
  content: string;
  streaming?: boolean;
}) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-xl px-4 py-3 ${
          isUser
            ? "bg-surface-elevated border border-gold/45 text-foreground"
            : "bg-surface border border-border text-foreground"
        }`}
      >
        {isUser ? (
          <p className="text-sm whitespace-pre-wrap">{content}</p>
        ) : (
          <div className="prose prose-sm prose-invert max-w-none prose-p:my-2 prose-headings:font-display">
            <ReactMarkdown>{content}</ReactMarkdown>
            {streaming && <span className="inline-block size-2 rounded-full bg-gold ml-1" />}
          </div>
        )}
      </div>
    </div>
  );
}
