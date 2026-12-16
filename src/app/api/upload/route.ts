import { NextRequest, NextResponse } from "next/server";
import { PDFParse } from "pdf-parse";
import { pool } from "@/lib/db";
import { chunkPages, PageText } from "@/lib/chunker";
import { generateEmbeddings } from "@/lib/embeddings";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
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
      return NextResponse.json({ error: "File exceeds 10 MB limit" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const parser = new PDFParse({ data: buffer });
    const textResult = await parser.getText();
    await parser.destroy();

    const extractedPages: PageText[] = textResult.pages.map((p) => ({
      pageNumber: p.num,
      text: p.text.replace(/\s+/g, " ").trim(),
    }));

    const chunks = chunkPages(extractedPages, 500, 100);
    if (chunks.length === 0) {
      return NextResponse.json(
        { error: "No readable text found in this PDF (scanned image PDFs are not supported)." },
        { status: 422 }
      );
    }

    // Generate 768-dim embeddings in batches
    const allEmbeddings: number[][] = [];
    for (let i = 0; i < chunks.length; i += EMBED_BATCH_SIZE) {
      const batchTexts = chunks.slice(i, i + EMBED_BATCH_SIZE).map((c) => c.content);
      const batchVectors = await generateEmbeddings(batchTexts);
      allEmbeddings.push(...batchVectors);
    }

    // Store document + chunks atomically
    await client.query("BEGIN");

    const docInsert = await client.query<{ id: string }>(
      `INSERT INTO documents (title, file_size_bytes, page_count)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [file.name, file.size, textResult.total || extractedPages.length]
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
      pageCount: textResult.total || extractedPages.length,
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