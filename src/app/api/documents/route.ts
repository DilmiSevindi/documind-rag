//Lists all uploaded PDFs and deletes a PDF along with its cascading vector chunks.

import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { DocumentRecord } from "@/types/rag";

export async function GET() {
  try {
    const { rows } = await pool.query<DocumentRecord>(
      `SELECT id, title, file_size_bytes, page_count, created_at
       FROM documents
       ORDER BY created_at DESC`
    );
    return NextResponse.json({ documents: rows });
  } catch (error) {
    console.error("GET /api/documents error:", error);
    return NextResponse.json(
      { error: "Failed to fetch documents" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing document id" }, { status: 400 });
    }

    await pool.query("DELETE FROM documents WHERE id = $1", [id]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/documents error:", error);
    return NextResponse.json(
      { error: "Failed to delete document" },
      { status: 500 }
    );
  }
}