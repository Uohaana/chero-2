import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { X, Send } from "lucide-react";
import { ChatMessageSkeleton } from "@/components/site/Skeletons";
import { CherosLoader } from "./CherosLoader";

export function CherosAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/chat" }), []);
  const { messages, sendMessage, status, error, regenerate } = useChat({ transport });

  const isLoading = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, status]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const submit = () => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput("");
    sendMessage({ text });
  };

  return (
    <>
      {/* Floating trigger */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close Cheros assistant" : "Open Cheros assistant"}
        className="fixed bottom-5 right-5 z-50 flex h-16 w-16 items-center justify-center rounded-full transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[color:var(--gold)]"
      >
        <CherosLoader size={64} />
      </button>

      {open && (
        <div className="fixed bottom-24 right-5 z-50 flex h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-[color:var(--gold)]/40 bg-[color:var(--navy-deep)] text-[color:var(--ivory)] shadow-[0_20px_60px_-10px_rgba(0,0,0,0.6)]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[color:var(--gold)]/20 px-4 py-3">
            <div className="flex items-center gap-3">
              <CherosLoader size={28} />
              <div>
                <p className="text-sm font-semibold tracking-wide">Cheros</p>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[color:var(--gold-soft)]/70">Style concierge</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded-full p-1 text-[color:var(--ivory)]/70 hover:bg-white/5 hover:text-[color:var(--ivory)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-sm">
            {messages.length === 0 && (
              <div className="mt-6 text-center opacity-70">
                <p className="text-sm">Hi — I'm Cheros.</p>
                <p className="mt-1 text-xs">Ask me about our sneakers, sizing, or delivery in Sohag.</p>
              </div>
            )}
            {messages.map((m) => {
              const text = m.parts
                .map((p) => (p.type === "text" ? p.text : ""))
                .join("");
              const isUser = m.role === "user";
              return (
                <div key={m.id} className={isUser ? "flex justify-end" : ""}>
                  {isUser ? (
                    <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-[color:var(--gold)] px-3 py-2 text-[color:var(--navy-deep)]">
                      {text}
                    </div>
                  ) : (
                    <div className="prose prose-sm prose-invert max-w-none leading-relaxed text-[color:var(--ivory)]/90 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                      <ReactMarkdown>{text}</ReactMarkdown>
                    </div>
                  )}
                </div>
              );
            })}
            {status === "submitted" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-[color:var(--gold-soft)]/70">
                  <CherosLoader size={20} />
                  <span className="animate-pulse">Thinking…</span>
                </div>
                <ChatMessageSkeleton />
              </div>
            )}
            {error && (
              <div className="space-y-2">
                <p className="text-xs text-red-400">
                  {error.message && !/fetch|network/i.test(error.message)
                    ? error.message
                    : "Cheros is having trouble reaching the AI service. Please try again in a moment."}
                </p>
                <button
                  onClick={() => regenerate()}
                  className="rounded-full border border-[color:var(--gold)]/50 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[color:var(--gold-soft)] hover:bg-[color:var(--gold)]/10"
                >
                  Try again
                </button>
              </div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => { e.preventDefault(); submit(); }}
            className="border-t border-[color:var(--gold)]/20 p-3"
          >
            <div className="flex items-end gap-2 rounded-xl border border-[color:var(--gold)]/30 bg-black/20 px-3 py-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
                }}
                placeholder="Ask Cheros…"
                rows={1}
                className="flex-1 resize-none bg-transparent text-sm placeholder:text-[color:var(--ivory)]/40 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send"
                className="rounded-full bg-[color:var(--gold)] p-2 text-[color:var(--navy-deep)] transition-opacity disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}