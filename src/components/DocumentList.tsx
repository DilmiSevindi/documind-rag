"use client";

import { motion, AnimatePresence } from "motion/react";
import { FileText, Trash2, Layers } from "lucide-react";
import { DocumentRecord } from "@/types/rag";

interface DocumentListProps {
  documents: DocumentRecord[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onDelete: (id: string) => void;
}

export function DocumentList({
  documents,
  selectedId,
  onSelect,
  onDelete,
}: DocumentListProps) {
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-xs font-medium transition-all ${
          selectedId === null
            ? "border-indigo-400/50 bg-indigo-500/15 text-indigo-200"
            : "border-zinc-800/80 bg-zinc-900/40 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
        }`}
      >
        <span className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-indigo-400" />
          Search All Documents
        </span>
        <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">
          {documents.length}
        </span>
      </button>

      <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {documents.map((doc) => {
            const active = selectedId === doc.id;
            const sizeKb = Math.max(1, Math.round(doc.file_size_bytes / 1024));

            return (
              <motion.div
                key={doc.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                onClick={() => onSelect(doc.id)}
                className={`group flex cursor-pointer items-center justify-between rounded-2xl border p-3 transition-all ${
                  active
                    ? "border-indigo-400/50 bg-indigo-500/15"
                    : "border-zinc-800/80 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/80"
                }`}
              >
                <div className="min-w-0 flex-1 pr-2">
                  <div className="flex items-center gap-2">
                    <FileText
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-indigo-400" : "text-zinc-500"
                      }`}
                    />
                    <p className="truncate text-xs font-medium text-zinc-100">
                      {doc.title}
                    </p>
                  </div>
                  <p className="mt-1 pl-6 text-[11px] text-zinc-400">
                    {doc.page_count} {doc.page_count === 1 ? "page" : "pages"} · {sizeKb} KB
                  </p>
                </div>

                <button
                  type="button"
                  title="Delete document"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(doc.id);
                  }}
                  className="rounded-xl p-1.5 text-zinc-500 opacity-0 transition-all hover:bg-rose-500/15 hover:text-rose-400 group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {documents.length === 0 && (
          <p className="py-6 text-center text-xs text-zinc-500">
            No PDFs indexed yet. Upload a study guide or technical doc above.
          </p>
        )}
      </div>
    </div>
  );
}