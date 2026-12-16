"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { Database, Cpu, ShieldCheck } from "lucide-react";
import { DocumentRecord } from "@/types/rag";
import { PdfDropzone } from "@/components/PdfDropzone";
import { DocumentList } from "@/components/DocumentList";
import { ChatPanel } from "@/components/ChatPanel";

export default function HomePage() {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await fetch("/api/documents");
      const data = await res.json();
      if (res.ok) {
        setDocuments(data.documents ?? []);
      }
    } catch (err) {
      console.error("Failed to load documents:", err);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  async function handleDeleteDocument(id: string) {
    try {
      await fetch(`/api/documents?id=${id}`, { method: "DELETE" });
      if (selectedDocId === id) setSelectedDocId(null);
      fetchDocuments();
    } catch (err) {
      console.error("Failed to delete document:", err);
    }
  }

  const selectedDoc = documents.find((d) => d.id === selectedDocId);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-indigo-500/30">
      {/* Subtle top ambient gradient */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-gradient-to-b from-indigo-500/10 via-transparent to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Bento Header Card */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-6 flex flex-col justify-between gap-4 rounded-3xl border border-zinc-800/90 bg-zinc-900/50 p-6 backdrop-blur-xl md:flex-row md:items-center"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
              <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
                DocuMind RAG Engine
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Document-Grounded Study & Interview Assistant
            </h1>
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-zinc-300">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950/80 px-3.5 py-1.5">
              <Database className="h-3.5 w-3.5 text-indigo-400" />
              pgvector HNSW (768d)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950/80 px-3.5 py-1.5">
              <Cpu className="h-3.5 w-3.5 text-indigo-400" />
              Meta Llama 3.3
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950/80 px-3.5 py-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Page-Cited Grounding
            </span>
          </div>
        </motion.header>

        {/* Main Bento Split Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Bento Card: Knowledge Base */}
          <motion.section
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="space-y-5 rounded-3xl border border-zinc-800/90 bg-zinc-900/50 p-6 backdrop-blur-xl lg:col-span-4"
          >
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">
                Knowledge Base
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Upload lecture notes, architecture docs, or CVs
              </p>
            </div>

            <PdfDropzone onUploadSuccess={fetchDocuments} />

            <div className="border-t border-zinc-800/80 pt-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Indexed Documents
              </h3>
              <DocumentList
                documents={documents}
                selectedId={selectedDocId}
                onSelect={setSelectedDocId}
                onDelete={handleDeleteDocument}
              />
            </div>
          </motion.section>

          {/* Right Bento Card: Cited Q&A */}
          <motion.section
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.14 }}
            className="lg:col-span-8"
          >
            <ChatPanel
              selectedDocumentId={selectedDocId}
              selectedDocumentTitle={selectedDoc?.title}
              hasDocuments={documents.length > 0}
            />
          </motion.section>
        </div>
      </div>
    </main>
  );
}