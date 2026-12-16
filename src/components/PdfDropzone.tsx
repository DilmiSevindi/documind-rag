"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

interface PdfDropzoneProps {
  onUploadSuccess: () => void;
}

export function PdfDropzone({ onUploadSuccess }: PdfDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    if (file.type !== "application/pdf") {
      setStatus({ type: "error", message: "Please select a valid PDF file." });
      return;
    }

    setUploading(true);
    setStatus(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const rawText = await res.text();
      let data: {
        error?: string;
        pageCount?: number;
        chunksIndexed?: number;
      };

      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(
          res.status === 413
            ? "PDF exceeds Vercel's 4.5 MB upload limit. Try a smaller file."
            : `Server error (${res.status}): ${rawText.slice(0, 120)}`
        );
      }

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setStatus({
        type: "success",
        message: `Indexed ${data.pageCount} pages (${data.chunksIndexed} chunks)`,
      });
      onUploadSuccess();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to index PDF",
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <div
        onClick={() => !uploading && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        className={`group cursor-pointer rounded-xl border border-dashed p-3.5 transition-all ${
          dragging
            ? "border-[#1B5E20] bg-[#A5D6A7]/40 dark:border-[#66BB6A] dark:bg-[#1B5E20]/40"
            : "border-[#66BB6A] bg-white/80 hover:border-[#1B5E20] hover:bg-[#A5D6A7]/25 dark:border-[#1B5E20] dark:bg-[#101E13] dark:hover:border-[#66BB6A] dark:hover:bg-[#162B1B]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
        />

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1B5E20] text-[#E8F5E9] transition-transform group-hover:scale-105 dark:bg-[#66BB6A] dark:text-[#0A140C]">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#102A13] dark:text-[#E8F5E9]">
              {uploading ? "Indexing document..." : "Upload PDF"}
            </p>
            <p className="mt-0.5 text-[11px] text-[#2E6B34] dark:text-[#A5D6A7]">
              {uploading ? "Generating 768d vectors" : "Drop file or browse · 4.5 MB max"}
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {status && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-medium ${
              status.type === "success"
                ? "border-[#66BB6A] bg-[#A5D6A7]/35 text-[#1B5E20] dark:border-[#66BB6A]/40 dark:bg-[#1B5E20]/40 dark:text-[#A5D6A7]"
                : "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            }`}
          >
            {status.type === "success" ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="truncate">{status.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}