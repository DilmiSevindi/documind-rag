import { TextChunk } from "@/types/rag";

export interface PageText {
  pageNumber: number;
  text: string;
}

export function chunkPages(
  pages: PageText[],
  chunkSize = 500,
  overlap = 100
): TextChunk[] {
  const chunks: TextChunk[] = [];
  let globalIndex = 0;

  for (const page of pages) {
    const normalized = page.text.replace(/\s+/g, " ").trim();
    if (!normalized) continue;

    let start = 0;
    while (start < normalized.length) {
      let end = Math.min(start + chunkSize, normalized.length);

      // Snap backward to the nearest space so we don't cut words in half
      if (end < normalized.length) {
        const lastSpace = normalized.lastIndexOf(" ", end);
        if (lastSpace > start + chunkSize * 0.5) {
          end = lastSpace;
        }
      }

      const slice = normalized.slice(start, end).trim();
      if (slice.length > 20) {
        chunks.push({
          pageNumber: page.pageNumber,
          chunkIndex: globalIndex++,
          content: slice,
        });
      }

      if (end >= normalized.length) break;
      start = Math.max(end - overlap, start + 1);
    }
  }

  return chunks;
}

// Splits extracted PDF pages into overlapping 500-character chunks with 100-character overlap while preserving exact page numbers and breaking cleanly on sentence/word boundaries