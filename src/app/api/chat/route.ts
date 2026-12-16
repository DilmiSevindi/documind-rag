import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { generateSingleEmbedding } from "@/lib/embeddings";
import { generateGroundedAnswer } from "@/lib/llm";
import { RetrievedChunk } from "@/types/rag";


export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { question, documentId } = (await req.json()) as {
      question?: string;
      documentId?: string | null;
    };

    if (!question || !question.trim()) {
      return NextResponse.json({ error: "Question is required" }, { status: 400 });
    }

    const queryVector = await generateSingleEmbedding(question.trim());
    const vectorLiteral = `[${queryVector.join(",")}]`;

    // Cosine similarity search via HNSW index (<=>)
    const { rows: chunks } = await pool.query<RetrievedChunk>(
      `SELECT
         dc.id,
         dc.document_id,
         d.title AS document_title,
         dc.page_number,
         dc.content,
         1 - (dc.embedding <=> $1::vector) AS similarity
       FROM document_chunks dc
       JOIN documents d ON d.id = dc.document_id
       WHERE ($2::uuid IS NULL OR dc.document_id = $2::uuid)
       ORDER BY dc.embedding <=> $1::vector ASC
       LIMIT 5`,
      [vectorLiteral, documentId || null]
    );

    // Filter out unrelated noise (similarity threshold 0.35)
    const relevantChunks = chunks.filter((c) => Number(c.similarity) >= 0.35);

    const answer = await generateGroundedAnswer(question.trim(), relevantChunks);

    return NextResponse.json({
      answer,
      sources: relevantChunks,
    });
  } catch (error) {
    console.error("POST /api/chat error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to answer question" },
      { status: 500 }
    );
  }
}