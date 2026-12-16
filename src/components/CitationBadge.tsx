"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FileText, ChevronDown } from "lucide-react";
import { RetrievedChunk } from "@/types/rag";

interface CitationBadgeProps {
  source: RetrievedChunk;
  index: number;
}

export function CitationBadge({ source, index }: CitationBadgeProps) {
  const [expanded, setExpanded] = useState(false);
  const matchPercent = Math.min(100, Math.max(1, Math.round(Number(source.similarity) * 100)));

  return (
    <div className="w-full sm:w-auto">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className={`inline-flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all sm:w-auto ${
          expanded
            ? "border-[#1B5E20] bg-[#1B5E20] text-[#E8F5E9] shadow-xs dark:border-[#66BB6A] dark:bg-[#66BB6A] dark:text-[#0A140C]"
            : "border-[#A5D6A7] bg-[#E8F5E9]/80 text-[#1B5E20] hover:border-[#66BB6A] hover:bg-[#A5D6A7]/40 dark:border-[#1B5E20] dark:bg-[#101E13] dark:text-[#A5D6A7] dark:hover:border-[#66BB6A] dark:hover:bg-[#162B1B]"
        }`}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded font-mono text-[10px] font-semibold ${
              expanded
                ? "bg-white/20 text-white dark:bg-[#0A140C]/20 dark:text-[#0A140C]"
                : "bg-[#66BB6A]/25 text-[#1B5E20] dark:bg-[#1B5E20] dark:text-[#A5D6A7]"
            }`}
          >
            {index + 1}
          </span>
          <FileText className="h-3 w-3 shrink-0 opacity-80" />
          <span className="max-w-[150px] truncate sm:max-w-[190px]">
            {source.document_title}
          </span>
          <span className="shrink-0 font-mono text-[11px] opacity-75">
            · p.{source.page_number}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-1.5">
          <span className="font-mono text-[10px] font-semibold opacity-85">
            {matchPercent}%
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-150 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: "auto", marginTop: 6 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-[#A5D6A7] bg-[#F4FBF5] p-3.5 text-xs leading-relaxed text-[#102A13] dark:border-[#1B5E20] dark:bg-[#08100A] dark:text-[#E8F5E9]">
              <div className="mb-1.5 flex items-center justify-between border-b border-[#A5D6A7]/60 pb-1.5 font-mono text-[10px] text-[#2E6B34] dark:border-[#1B5E20] dark:text-[#A5D6A7]">
                <span>SOURCE EXCERPT · PAGE {source.page_number}</span>
                <span className="font-semibold text-[#1B5E20] dark:text-[#66BB6A]">
                  MATCH {matchPercent}%
                </span>
              </div>
              <p className="font-serif text-[13.5px] italic leading-relaxed">
                &ldquo;{source.content}&rdquo;
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}