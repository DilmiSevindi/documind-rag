"use client";

import { motion, AnimatePresence } from "motion/react";
import { FileText, Trash2, Folder } from "lucide-react";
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
    <div className="flex flex-1 flex-col space-y-1.5 overflow-hidden">
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
          selectedId === null
            ? "bg-[#1B5E20] text-[#E8F5E9] dark:bg-[#66BB6A] dark:text-[#0A140C] dark:font-semibold"
            : "text-[#1B5E20] hover:bg-[#A5D6A7]/40 dark:text-[#A5D6A7] dark:hover:bg-[#162B1B]"
        }`}
      >
        <span className="flex items-center gap-2">
          <Folder className="h-3.5 w-3.5" />
          All Documents
        </span>
        <span
          className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
            selectedId === null
              ? "bg-white/20 text-[#E8F5E9] dark:bg-[#0A140C]/20 dark:text-[#0A140C]"
              : "bg-[#A5D6A7]/60 text-[#1B5E20] dark:bg-[#1B5E20] dark:text-[#E8F5E9]"
          }`}
        >
          {documents.length}
        </span>
      </button>

      <div className="flex-1 space-y-1 overflow-y-auto pt-1 pr-0.5">
        <AnimatePresence initial={false}>
          {documents.map((doc) => {
            const active = selectedId === doc.id;
            const sizeKb = Math.max(1, Math.round(doc.file_size_bytes / 1024));

            return (
              <motion.div
                key={doc.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                onClick={() => onSelect(doc.id)}
                className={`group flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 transition-colors ${
                  active
                    ? "bg-[#1B5E20] text-[#E8F5E9] dark:bg-[#66BB6A] dark:text-[#0A140C]"
                    : "text-[#102A13] hover:bg-[#A5D6A7]/40 dark:text-[#E8F5E9] dark:hover:bg-[#162B1B]"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-2.5 pr-2">
                  <FileText
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      active
                        ? "text-[#A5D6A7] dark:text-[#0A140C]/80"
                        : "text-[#66BB6A]"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{doc.title}</p>
                    <p
                      className={`mt-0.5 font-mono text-[10px] ${
                        active
                          ? "text-[#A5D6A7] dark:text-[#0A140C]/75"
                          : "text-[#2E6B34] dark:text-[#A5D6A7]"
                      }`}
                    >
                      {doc.page_count} {doc.page_count === 1 ? "pg" : "pgs"} · {sizeKb} KB
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  title="Remove PDF"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(doc.id);
                  }}
                  className={`rounded p-1 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 ${
                    active
                      ? "text-[#E8F5E9]/80 hover:bg-white/15 hover:text-white dark:text-[#0A140C]/75 dark:hover:bg-[#0A140C]/15 dark:hover:text-[#0A140C]"
                      : "text-[#2E6B34] hover:bg-rose-500/15 hover:text-rose-700 dark:text-[#A5D6A7] dark:hover:text-rose-400"
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {documents.length === 0 && (
          <div className="px-3 py-8 text-center">
            <p className="text-xs text-[#2E6B34] dark:text-[#A5D6A7]">
              No PDFs in library yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}