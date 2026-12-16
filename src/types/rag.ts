// Shared TypeScript interfaces across your database queries, API routes, and UI components
export interface DocumentRecord {
  id: string;
  title: string;
  file_size_bytes: number;
  page_count: number;
  created_at: string;
}

export interface TextChunk {
  pageNumber: number;
  chunkIndex: number;
  content: string;
}

export interface RetrievedChunk {
  id: string;
  document_id: string;
  document_title: string;
  page_number: number;
  content: string;
  similarity: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: RetrievedChunk[];
}