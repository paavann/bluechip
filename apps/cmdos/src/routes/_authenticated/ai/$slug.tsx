import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  ArrowLeft,
  PaperPlaneTilt as Send,
  Sparkle as Sparkles,
  Plus,
  Trash as Trash2,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { handlePossibleLockoutError } from "@/lib/membership-lockout";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@bluechip/supabase";
import { getCopilot, COPILOTS } from "@bluechip/shared/copilots";
import { listConversations, getConversation, deleteConversation } from "@/lib/ai.functions";

export const Route = createFileRoute("/_authenticated/ai/$slug")({
  beforeLoad: ({ params }) => {
    if (params.slug === "resume-reviewer") {
      throw redirect({ to: "/resume-studio" });
    }
    if (params.slug === "moonlight-coach") {
      throw redirect({ to: "/moonlight", search: { tab: "chat" } });
    }
  },
  head: ({ params }) => {
    const c = getCopilot(params.slug);
    return { meta: [{ title: `${c?.name ?? "AI Copilot"} — Bluechip CareerOS™` }] };
  },
  component: CopilotChat,
});

type Msg = { id: string; role: string; content: string };

function CopilotChat() {
  const { slug } = Route.useParams();
  const copilot = getCopilot(slug);
  if (!copilot) throw notFound();
  const qc = useQueryClient();
  const listFn = useServerFn(listConversations);
  const getFn = useServerFn(getConversation);
  const delFn = useServerFn(deleteConversation);

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamBuf, setStreamBuf] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const convQuery = useQuery({
    queryKey: ["ai-conversations", slug],
    queryFn: () => listFn({ data: { copilotSlug: slug } }),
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

  const send = async () => {
    const text = input.trim();
    if (!text || streaming) return;
    setInput("");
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
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ copilotSlug: slug, conversationId, message: text }),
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
            } else if (eventName === "message" || eventName === "data") {
              if (json.delta) {
                assistantText += json.delta;
                setStreamBuf(assistantText);
              }
            }
          } catch {
            // skip
          }
        }
      }

      if (newConvId && !conversationId) setConversationId(newConvId);
      setMessages((m) => [
        ...m,
        { id: `a-${Date.now()}`, role: "assistant", content: assistantText },
      ]);
      setStreamBuf("");
      qc.invalidateQueries({ queryKey: ["ai-conversations", slug] });
    } catch (e: any) {
      if (handlePossibleLockoutError(e, qc)) return;
      toast.error(e?.message || "Chat failed");
      setMessages((m) => m.slice(0, -1));
    } finally {
      setStreaming(false);
    }
  };

  const newChat = () => {
    setConversationId(null);
    setMessages([]);
    setStreamBuf("");
  };

  const removeConv = async (id: string) => {
    await delFn({ data: { conversationId: id } });
    if (id === conversationId) newChat();
    qc.invalidateQueries({ queryKey: ["ai-conversations", slug] });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 flex gap-6 h-[calc(100vh-5rem)]">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-72 flex-col gap-3 shrink-0">
        <Link
          to="/ai"
          className="bc-eyebrow text-muted-foreground hover:text-foreground inline-flex items-center gap-2"
        >
          <ArrowLeft className="size-3" /> AI Hub
        </Link>
        <button
          type="button"
          onClick={newChat}
          className="bc-btn-motion bc-btn-gold rounded-lg py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="size-4" /> New conversation
        </button>
        <div className="bc-eyebrow text-muted-foreground mt-2">History</div>
        <div className="flex-1 overflow-y-auto space-y-1 pr-1">
          {(convQuery.data ?? []).map((c: any) => (
            <div
              key={c.id}
              className={`group flex items-center gap-2 rounded-lg px-3 py-2 text-sm cursor-pointer border ${c.id === conversationId ? "bg-royal/15 border-royal/40 text-foreground" : "border-transparent hover:bg-surface-elevated text-muted-foreground"}`}
              onClick={() => setConversationId(c.id)}
            >
              <span className="flex-1 truncate">{c.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeConv(c.id);
                }}
                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-3" />
              </button>
            </div>
          ))}
          {(convQuery.data ?? []).length === 0 && (
            <div className="text-xs text-muted-foreground italic px-3 py-2">
              No conversations yet.
            </div>
          )}
        </div>
      </aside>

      {/* Chat */}
      <section className="flex-1 flex flex-col bc-card rounded-xl overflow-hidden">
        <header className="px-6 py-4 border-b border-border flex items-center gap-3">
          <div className="size-10 rounded-lg bg-gold/15 border border-gold/40 grid place-items-center">
            <Sparkles className="size-5 text-gold" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg">{copilot.name}</h1>
            <p className="text-xs text-muted-foreground">{copilot.tagline}</p>
          </div>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 && !streamBuf && (
            <div className="text-center text-muted-foreground mt-20">
              <p className="text-sm">
                Start the conversation. {copilot.name} is calibrated and ready.
              </p>
            </div>
          )}
          {messages.map((m) => (
            <MessageBubble key={m.id} role={m.role} content={m.content} />
          ))}
          {streamBuf && <MessageBubble role="assistant" content={streamBuf} streaming />}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="border-t border-border p-4 flex gap-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={streaming}
            placeholder={`Message ${copilot.name}…`}
            className="bc-input flex-1 rounded-lg px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            className="bc-btn-motion bc-btn-gold rounded-lg px-5 font-semibold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Send className="size-4" /> Send
          </button>
        </form>
      </section>
    </div>
  );
}

function MessageBubble({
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
        className={`max-w-[80%] rounded-xl px-5 py-3 ${isUser ? "bg-surface-elevated border border-gold/45 text-foreground" : "bg-surface border border-border text-foreground"}`}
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

export { COPILOTS };
