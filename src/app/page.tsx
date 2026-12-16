"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookMarked, Sun, Moon, X } from "lucide-react";
import { DocumentRecord } from "@/types/rag";
import { PdfDropzone } from "@/components/PdfDropzone";
import { DocumentList } from "@/components/DocumentList";
import { ChatPanel } from "@/components/ChatPanel";

export default function HomePage() {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("documind-theme", nextDark ? "dark" : "light");
  }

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
    <main className="flex h-[100dvh] flex-col overflow-hidden bg-[#E8F5E9] text-[#102A13] dark:bg-[#0A140C] dark:text-[#E8F5E9]">
      {/* Top Bar */}
      <header className="flex shrink-0 items-center justify-between border-b border-[#A5D6A7]/70 bg-[#E8F5E9] px-4 py-3 sm:px-6 dark:border-[#1B5E20]/70 dark:bg-[#0A140C]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B5E20] text-[#E8F5E9] dark:bg-[#66BB6A] dark:text-[#0A140C]">
            <BookMarked className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-[#1B5E20] dark:text-[#E8F5E9]">
              DocuMind
            </h1>
            <p className="hidden text-[11px] text-[#2E6B34] sm:block dark:text-[#A5D6A7]">
              Document-grounded research & citation studio
            </p>
          </div>
        </div>

        {/* Light / Dark Mode Switch */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="inline-flex items-center gap-2 rounded-lg border border-[#66BB6A] bg-white px-3 py-1.5 text-xs font-medium text-[#1B5E20] transition-colors hover:bg-[#A5D6A7]/40 dark:border-[#1B5E20] dark:bg-[#101E13] dark:text-[#A5D6A7] dark:hover:bg-[#162B1B]"
        >
          {isDark ? (
            <>
              <Sun className="h-3.5 w-3.5 text-[#66BB6A]" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-[#1B5E20]" />
              <span>Dark</span>
            </>
          )}
        </button>
      </header>

      {/* Split Workspace */}
      <div className="flex min-h-0 flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden w-72 shrink-0 flex-col border-r border-[#A5D6A7]/70 bg-[#E8F5E9] p-4 lg:flex xl:w-80 dark:border-[#1B5E20]/70 dark:bg-[#0A140C]">
          <PdfDropzone onUploadSuccess={fetchDocuments} />

          <div className="mt-5 flex min-h-0 flex-1 flex-col">
            <p className="mb-2 px-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#2E6B34] dark:text-[#A5D6A7]">
              Library
            </p>
            <DocumentList
              documents={documents}
              selectedId={selectedDocId}
              onSelect={setSelectedDocId}
              onDelete={handleDeleteDocument}
            />
          </div>
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileDrawerOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileDrawerOpen(false)}
                className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 320 }}
                className="fixed inset-y-0 left-0 z-50 flex w-[82%] max-w-xs flex-col border-r border-[#A5D6A7] bg-[#E8F5E9] p-4 shadow-xl lg:hidden dark:border-[#1B5E20] dark:bg-[#0A140C]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1B5E20] dark:text-[#E8F5E9]">
                    Document Library
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="rounded-lg p-1.5 text-[#1B5E20] hover:bg-[#A5D6A7]/40 dark:text-[#A5D6A7] dark:hover:bg-[#162B1B]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <PdfDropzone onUploadSuccess={fetchDocuments} />

                <div className="mt-5 flex min-h-0 flex-1 flex-col">
                  <DocumentList
                    documents={documents}
                    selectedId={selectedDocId}
                    onSelect={(id) => {
                      setSelectedDocId(id);
                      setMobileDrawerOpen(false);
                    }}
                    onDelete={handleDeleteDocument}
                  />
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Chat Area */}
        <section className="min-w-0 flex-1">
          <ChatPanel
            selectedDocumentId={selectedDocId}
            selectedDocumentTitle={selectedDoc?.title}
            hasDocuments={documents.length > 0}
            onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
          />
        </section>
      </div>
    </main>
  );
}