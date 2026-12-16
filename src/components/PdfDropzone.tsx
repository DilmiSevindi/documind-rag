"use client";

import { useState, useRef } from "react";
import { motion } from "motion/react";
import { UploadCloud, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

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

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setStatus({
        type: "success",
        message: `Indexed ${data.chunksIndexed} chunks across ${data.pageCount} pages.`,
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
    <div className="space-y-3">
      <motion.div
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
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
        className={`group relative cursor-pointer rounded-3xl border border-dashed p-5 text-center transition-all ${
          dragging
            ? "border-indigo-400 bg-indigo-500/10"
            : "border-zinc-700/80 bg-zinc-900/60 hover:border-indigo-400/60 hover:bg-zinc-900"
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

        <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400 transition-transform group-hover:scale-105">
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <UploadCloud className="h-5 w-5" />
          )}
        </div>

        <p className="text-sm font-medium text-zinc-100">
          {uploading ? "Chunking & Embedding PDF..." : "Drop PDF or click to upload"}
        </p>
        <p className="mt-1 text-xs text-zinc-400">
          Max 10 MB · Generates 768-dim vectors in pgvector
        </p>
      </motion.div>

      {status && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-xs ${
            status.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-300"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          )}
          <span>{status.message}</span>
        </motion.div>
      )}
    </div>
  );
}