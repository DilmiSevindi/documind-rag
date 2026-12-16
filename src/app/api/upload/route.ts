import { NextRequest, NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import { pool } from "@/lib/db";
import { chunkPages, PageText } from "@/lib/chunker";
import { generateEmbeddings } from "@/lib/embeddings";

export const maxDuration = 60;

const MAX_FILE_SIZE_BYTES = 4.5 * 1024 * 1024; // 4.5 MB Vercel limit
const EMBED_BATCH_SIZE = 16;

export async function POST(req: NextRequest) {
  const client = await pool.connect();

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No PDF file provided" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "Only PDF files are supported" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds Vercel's 4.5 MB limit" },
        { status: 400 }
      );
    }

    const uint8Array = new Uint8Array(await file.arrayBuffer());
    const pdf = await getDocumentProxy(uint8Array);
    const { totalPages, text } = await extractText(pdf, { mergePages: false });

    const extractedPages: PageText[] = (text as string[]).map((pageStr, idx) => ({
      pageNumber: idx + 1,
      text: pageStr.replace(/\s+/g, " ").trim(),
    }));

    const chunks = chunkPages(extractedPages, 500, 100);
    if (chunks.length === 0) {
      return NextResponse.json(
        { error: "No readable text found in this PDF (scanned image PDFs are not supported)." },
        { status: 422 }
      );
    }

    const allEmbeddings: number[][] = [];
    for (let i = 0; i < chunks.length; i += EMBED_BATCH_SIZE) {
      const batchTexts = chunks.slice(i, i + EMBED_BATCH_SIZE).map((c) => c.content);
      const batchVectors = await generateEmbeddings(batchTexts);
      allEmbeddings.push(...batchVectors);
    }

    await client.query("BEGIN");

    const docInsert = await client.query<{ id: string }>(
      `INSERT INTO documents (title, file_size_bytes, page_count)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [file.name, file.size, totalPages || extractedPages.length]
    );
    const documentId = docInsert.rows[0].id;

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const vectorLiteral = `[${allEmbeddings[i].join(",")}]`;

      await client.query(
        `INSERT INTO document_chunks (document_id, page_number, chunk_index, content, embedding)
         VALUES ($1, $2, $3, $4, $5::vector)`,
        [documentId, chunk.pageNumber, chunk.chunkIndex, chunk.content, vectorLiteral]
      );
    }

    await client.query("COMMIT");

    return NextResponse.json({
      ok: true,
      documentId,
      title: file.name,
      pageCount: totalPages || extractedPages.length,
      chunksIndexed: chunks.length,
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("POST /api/upload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to process PDF" },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}