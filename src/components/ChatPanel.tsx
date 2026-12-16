"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { SendHorizontal, Sparkles, Bot, User, BookOpen } from "lucide-react";
import { ChatMessage } from "@/types/rag";
import { CitationBadge } from "./CitationBadge";

interface ChatPanelProps {
  selectedDocumentId: string | null;
  selectedDocumentTitle?: string;
  hasDocuments: boolean;
}

const STARTER_PROMPTS = [
  "Summarize the key concepts in this document",
  "List the most important definitions with page numbers",
  "Generate 3 interview questions based on these notes",
];

export function ChatPanel({
  selectedDocumentId,
  selectedDocumentTitle,
  hasDocuments,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendQuestion(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          documentId: selectedDocumentId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate answer");
      }

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.answer,
        sources: data.sources ?? [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            err instanceof Error
              ? `Error: ${err.message}`
              : "Something went wrong while querying your documents.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[680px] flex-col rounded-3xl border border-zinc-800/90 bg-zinc-900/50 backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800/80 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">
              Grounded RAG Assistant
            </h2>
            <p className="text-xs text-zinc-400">
              Scope:{" "}
              <span className="text-indigo-300">
                {selectedDocumentTitle ?? "All Indexed Documents"}
              </span>
            </p>
          </div>
        </div>

        <span className="rounded-full border border-zinc-700/80 bg-zinc-950/70 px-3 py-1 text-[11px] font-medium text-zinc-300">
          Llama 3.3 70B · pgvector HNSW
        </span>
      </div>

      {/* Messages Area */}
      <div className="flex-1 space-y-5 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex h-full flex-col items-center justify-center text-center"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-3xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-400">
              <BookOpen className="h-7 w-7" />
            </div>
            <h3 className="text-base font-semibold text-zinc-100">
              Ask anything from your PDFs
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-400">
              Every answer is retrieved via cosine similarity search and strictly
              grounded in your uploaded pages—zero hallucinations.
            </p>

            {hasDocuments && (
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <motion.button
                    key={prompt}
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => sendQuestion(prompt)}
                    className="rounded-full border border-zinc-800 bg-zinc-950/80 px-3.5 py-2 text-xs text-zinc-300 transition-colors hover:border-indigo-400/40 hover:text-indigo-200"
                  >
                    {prompt}
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex gap-3 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] space-y-3 rounded-3xl px-4 py-3.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "border border-zinc-800 bg-zinc-950/80 text-zinc-200"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="border-t border-zinc-800/80 pt-2.5">
                      <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                        Verified Sources (Click to inspect)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {msg.sources.map((src, idx) => (
                          <CitationBadge key={src.id} source={src} index={idx} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-300">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 text-xs text-zinc-400"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
              <Bot className="h-4 w-4 animate-pulse" />
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950/80 px-4 py-2.5">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400" />
              <span className="ml-1.5">Searching HNSW index & generating citations...</span>
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Pill Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="border-t border-zinc-800/80 p-4"
      >
        <div className="flex items-center gap-2 rounded-full border border-zinc-700/80 bg-zinc-950 px-4 py-2 focus-within:border-indigo-400/70">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={!hasDocuments || loading}
            placeholder={
              hasDocuments
                ? "Ask a question grounded in your uploaded PDFs..."
                : "Upload a PDF on the left to start asking questions..."
            }
            className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none disabled:cursor-not-allowed"
          />
          <motion.button
            type="submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={!hasDocuments || !input.trim() || loading}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
          >
            <SendHorizontal className="h-4 w-4" />
          </motion.button>
        </div>
      </form>
    </div>
  );
}