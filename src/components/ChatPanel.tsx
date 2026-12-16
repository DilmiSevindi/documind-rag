"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowUp,
  RotateCcw,
  PanelLeft,
  ArrowUpRight,
  BookOpenText,
} from "lucide-react";
import { ChatMessage, RetrievedChunk } from "@/types/rag";
import { CitationBadge } from "./CitationBadge";

interface ChatPanelProps {
  selectedDocumentId: string | null;
  selectedDocumentTitle?: string;
  hasDocuments: boolean;
  onOpenMobileDrawer: () => void;
}

const STARTER_PROMPTS = [
  "Summarize the main points with page numbers",
  "List the key terms and definitions",
  "Create 3 interview questions from this document",
  "What are the most important conclusions?",
];

function renderFormattedText(text: string) {
  const parts = text.split(/(\[Page\s*\d+\])/gi);
  return parts.map((part, idx) => {
    if (/^\[Page\s*\d+\]$/i.test(part)) {
      return (
        <span
          key={idx}
          className="mx-0.5 inline-flex items-center rounded border border-[#66BB6A]/60 bg-[#E8F5E9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#1B5E20] dark:border-[#66BB6A]/40 dark:bg-[#1B5E20]/50 dark:text-[#A5D6A7]"
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function ChatPanel({
  selectedDocumentId,
  selectedDocumentTitle,
  hasDocuments,
  onOpenMobileDrawer,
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

      const rawText = await res.text();
      let data: {
        error?: string;
        answer?: string;
        sources?: RetrievedChunk[];
      };

      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(
          res.status === 504
            ? "Request timed out while initializing the embedding model. Please try again."
            : `Server error (${res.status}): ${rawText.slice(0, 120)}`
        );
      }

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate answer");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.answer ?? "No response returned.",
          sources: data.sources ?? [],
        },
      ]);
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
    <div className="flex h-full flex-col bg-[#F7FCF8] dark:bg-[#0E1A11]">
      {/* Sub-header Bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#A5D6A7]/70 bg-white/70 px-4 py-2.5 sm:px-6 dark:border-[#1B5E20]/70 dark:bg-[#101E13]/80">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileDrawer}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#A5D6A7] bg-[#E8F5E9] px-2.5 py-1.5 text-xs font-medium text-[#1B5E20] hover:bg-[#A5D6A7]/50 lg:hidden dark:border-[#1B5E20] dark:bg-[#101E13] dark:text-[#A5D6A7] dark:hover:bg-[#162B1B]"
          >
            <PanelLeft className="h-3.5 w-3.5" />
            <span>Documents</span>
          </button>

          <p className="truncate text-xs text-[#2E6B34] dark:text-[#A5D6A7]">
            Scope:{" "}
            <span className="font-semibold text-[#1B5E20] dark:text-[#66BB6A]">
              {selectedDocumentTitle ?? "All Documents"}
            </span>
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => setMessages([])}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[#2E6B34] transition-colors hover:bg-[#E8F5E9] hover:text-[#1B5E20] dark:text-[#A5D6A7] dark:hover:bg-[#162B1B] dark:hover:text-[#E8F5E9]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>New session</span>
          </button>
        )}
      </div>

      {/* Centered Reading Stream */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-3xl">
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex min-h-[55vh] flex-col items-center justify-center text-center"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#A5D6A7] bg-[#E8F5E9] text-[#1B5E20] dark:border-[#1B5E20] dark:bg-[#101E13] dark:text-[#66BB6A]">
                <BookOpenText className="h-5 w-5" />
              </div>

              <h2 className="font-serif text-2xl font-medium tracking-tight text-[#1B5E20] sm:text-3xl dark:text-[#E8F5E9]">
                Ask anything from your library
              </h2>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-[#2E6B34] sm:text-sm dark:text-[#A5D6A7]">
                Every response is retrieved strictly from your uploaded PDFs and
                backed by verifiable page citations.
              </p>

              {hasDocuments ? (
                <div className="mt-7 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendQuestion(prompt)}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-[#A5D6A7] bg-white p-3.5 text-left text-xs font-medium text-[#102A13] transition-all hover:border-[#1B5E20] hover:bg-[#E8F5E9] dark:border-[#1B5E20] dark:bg-[#101E13] dark:text-[#E8F5E9] dark:hover:border-[#66BB6A] dark:hover:bg-[#162B1B]"
                    >
                      <span className="leading-relaxed">{prompt}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#66BB6A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1B5E20] dark:group-hover:text-[#A5D6A7]" />
                    </button>
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onOpenMobileDrawer}
                  className="mt-6 rounded-xl bg-[#1B5E20] px-4 py-2.5 text-xs font-semibold text-[#E8F5E9] hover:bg-[#144718] lg:hidden dark:bg-[#66BB6A] dark:text-[#0A140C] dark:hover:bg-[#A5D6A7]"
                >
                  Upload a PDF to begin
                </button>
              )}
            </motion.div>
          ) : (
            <div className="space-y-6">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={
                      msg.role === "user"
                        ? "flex justify-end"
                        : "flex justify-start"
                    }
                  >
                    {msg.role === "user" ? (
                      <div className="max-w-[85%] rounded-2xl bg-[#1B5E20] px-4 py-3 text-sm leading-relaxed text-[#E8F5E9] sm:max-w-[75%] dark:bg-[#66BB6A] dark:text-[#0A140C] dark:font-medium">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="w-full space-y-3 border-b border-[#A5D6A7]/60 pb-6 dark:border-[#1B5E20]/70">
                        <div className="whitespace-pre-wrap font-serif text-[16px] leading-7 text-[#102A13] dark:text-[#E8F5E9]">
                          {renderFormattedText(msg.content)}
                        </div>

                        {msg.sources && msg.sources.length > 0 && (
                          <div className="pt-2">
                            <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#2E6B34] dark:text-[#A5D6A7]">
                              Cited Passages
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {msg.sources.map((src, idx) => (
                                <CitationBadge
                                  key={src.id}
                                  source={src}
                                  index={idx}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>

              {loading && (
                <div className="flex items-center gap-2 text-xs text-[#2E6B34] dark:text-[#A5D6A7]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#66BB6A]" />
                  <span>Searching passages and verifying page citations...</span>
                </div>
              )}
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Bottom Input Composer */}
      <div className="shrink-0 border-t border-[#A5D6A7]/70 bg-[#E8F5E9] px-4 py-3.5 sm:px-8 dark:border-[#1B5E20]/70 dark:bg-[#0A140C]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="mx-auto flex max-w-3xl items-center gap-2 rounded-2xl border border-[#66BB6A] bg-white p-1.5 pl-4 transition-colors focus-within:border-[#1B5E20] dark:border-[#1B5E20] dark:bg-[#101E13] dark:focus-within:border-[#66BB6A]"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={!hasDocuments || loading}
            placeholder={
              hasDocuments
                ? "Ask a question from your indexed PDFs..."
                : "Upload a PDF in the sidebar to start..."
            }
            className="min-w-0 flex-1 bg-transparent text-sm text-[#102A13] placeholder-[#4B7F52] focus:outline-none disabled:cursor-not-allowed dark:text-[#E8F5E9] dark:placeholder-[#5D8A64]"
          />
          <button
            type="submit"
            disabled={!hasDocuments || !input.trim() || loading}
            aria-label="Send question"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1B5E20] text-[#E8F5E9] transition-colors hover:bg-[#144718] disabled:cursor-not-allowed disabled:bg-[#A5D6A7]/50 disabled:text-[#4B7F52] dark:bg-[#66BB6A] dark:text-[#0A140C] dark:hover:bg-[#A5D6A7] dark:disabled:bg-[#162B1B] dark:disabled:text-[#4B7F52]"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}