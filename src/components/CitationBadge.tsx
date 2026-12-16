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
  const matchPercent = Math.round(Number(source.similarity) * 100);

  return (
    <div className="inline-block align-top">
      <motion.button
        type="button"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => setExpanded((prev) => !prev)}
        className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300 transition-colors hover:border-indigo-400/60 hover:bg-indigo-500/20"
      >
        <FileText className="h-3 w-3 text-indigo-400" />
        <span>
          [{index + 1}] {source.document_title} · Page {source.page_number}
        </span>
        <span className="rounded-full bg-indigo-500/20 px-1.5 py-0.5 text-[10px] text-indigo-200">
          {matchPercent}%
        </span>
        <ChevronDown
          className={`h-3 w-3 transition-transform duration-200 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </motion.button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: "auto", marginTop: 8 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="max-w-xl rounded-2xl border border-zinc-800 bg-zinc-950/90 p-3 text-xs leading-relaxed text-zinc-300 shadow-inner">
              <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-zinc-400">
                <span>Retrieved Excerpt · Page {source.page_number}</span>
                <span>Cosine Similarity: {matchPercent}%</span>
              </div>
              <p className="italic text-zinc-300">&ldquo;{source.content}&rdquo;</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}