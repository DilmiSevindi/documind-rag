# 🧠 DocuMind RAG — Document-Grounded Research & Citation Studio

<div align="center">

<img
    src="./public/documing.gif"
    width="100%"
    alt="DocuMind RAG Animated Banner"
  />

### Your Documents. Your Knowledge. AI-Powered Answers.

A full-stack Retrieval-Augmented Generation (RAG) application that transforms PDF documents into an intelligent knowledge base, allowing users to ask questions and receive context-aware answers with verifiable page citations.

<br/>

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Visit_DocuMind-7C3AED?style=for-the-badge)](https://documind-rag-rho.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pgvector-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Deployment-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/)

</div>

---

## ✨ Overview

**DocuMind RAG** is an intelligent document research workspace built using Retrieval-Augmented Generation (RAG).

Instead of relying entirely on an AI model's general knowledge, DocuMind retrieves relevant information directly from uploaded PDF documents and uses that context to generate grounded answers.

Every answer includes **verifiable page-level citations**, allowing users to trace generated information back to its original document.

### 🎯 Why DocuMind?

- 📄 Upload and process PDF documents.
- 🧩 Extract and organize document content into overlapping chunks.
- 🧠 Generate semantic embeddings using Google's Gemini API.
- 🔍 Retrieve relevant information through vector similarity search.
- 🤖 Generate context-aware answers using Meta Llama via Groq.
- 📌 Display inline page citations and expandable source excerpts.
- 📚 Search across the entire document library or a selected PDF.

---

## 🚀 Key Features

### 📄 Intelligent PDF Processing
- Server-side PDF extraction using `unpdf`.
- Page-level content extraction with metadata preservation.
- Overlapping text chunking for improved retrieval context.
- Automatic document and chunk storage.

### 🧠 Semantic Vector Search
- Google Gemini `gemini-embedding-001` integration.
- 768-dimensional embedding generation.
- PostgreSQL vector storage using `pgvector`.
- Cosine similarity search with HNSW indexing.

### 🤖 AI-Powered Question Answering
- Meta Llama inference through the Groq API.
- Context-grounded answer generation.
- Retrieval-Augmented Generation architecture.
- Responses based on retrieved document content.

### 📌 Verifiable Citations
- Inline `[Page X]` citations.
- Expandable source excerpts.
- Traceable answers linked to original PDF pages.

### 📚 Document Management
- Centralized document library.
- Search across all uploaded documents.
- Document-specific question answering.
- Cascading deletion of associated document chunks.

### 🎨 Modern User Experience
- Responsive application interface.
- Light and Dark theme support.
- Smooth animations using Framer Motion.
- Modern typography and clean document workspace.

---

## 🏗️ System Architecture

DocuMind follows a two-stage RAG architecture: document ingestion and question answering.

### 1. PDF Ingestion Pipeline

This pipeline converts uploaded PDF documents into searchable semantic vectors.

```mermaid
flowchart TD
    A([PDF Upload]) --> B[PDF Processing]
    B --> C[unpdf Page Extraction]
    C --> D[Text Cleaning]
    D --> E[Overlapping Text Chunking]
    E --> F[Gemini Embedding API]
    F --> G[768-Dimensional Vectors]
    G --> H[(Supabase PostgreSQL)]
    H --> I[pgvector Storage]
    I --> J[HNSW Vector Index]

    style A fill:#7C3AED,color:#fff
    style F fill:#2563EB,color:#fff
    style H fill:#16A34A,color:#fff
    style J fill:#0F766E,color:#fff
```

### 2. Retrieval-Augmented Generation Pipeline

When a user submits a question, the system retrieves relevant document chunks and passes them to the language model.

```mermaid
flowchart TD
    A([User Question]) --> B[Generate Query Embedding]
    B --> C[Gemini Embedding API]
    C --> D[768-Dimensional Query Vector]
    D --> E[Cosine Similarity Search]
    F[(Supabase pgvector)] --> E
    E --> G[Retrieve Top-K Relevant Chunks]
    G --> H[Extract Page Metadata]
    H --> I[Build Grounded Context]
    I --> J[Groq API - Meta Llama]
    J --> K[Generate Contextual Answer]
    K --> L[Attach Page Citations]
    L --> M([Display Answer and Sources])

    style A fill:#7C3AED,color:#fff
    style F fill:#16A34A,color:#fff
    style J fill:#2563EB,color:#fff
    style M fill:#0F766E,color:#fff
```

### 3. Complete Application Architecture

```mermaid
flowchart TB
    U([User])
    UI[Next.js Frontend]
    API[Next.js Server-Side API]
    PDF[unpdf Processing]
    EMB[Google Gemini Embeddings]
    DB[(Supabase PostgreSQL<br/>pgvector)]
    RET[Vector Retrieval]
    LLM[Groq API<br/>Meta Llama]
    ANS[Grounded Answer<br/>and Page Citations]

    U --> UI
    UI --> API
    API --> PDF
    PDF --> EMB
    EMB --> DB
    API --> RET
    DB --> RET
    RET --> LLM
    LLM --> ANS
    ANS --> UI

    style U fill:#7C3AED,color:#fff
    style DB fill:#16A34A,color:#fff
    style LLM fill:#2563EB,color:#fff
    style ANS fill:#0F766E,color:#fff
```

---

## 🗄️ Database Design

DocuMind uses Supabase PostgreSQL with the `pgvector` extension to store document information and semantic embeddings.

### Entity Relationship Diagram

```mermaid
erDiagram
    DOCUMENTS ||--o{ DOCUMENT_CHUNKS : contains

    DOCUMENTS {
        uuid id PK
        text title
        integer file_size_bytes
        integer page_count
        timestamptz created_at
    }

    DOCUMENT_CHUNKS {
        uuid id PK
        uuid document_id FK
        integer page_number
        integer chunk_index
        text content
        vector embedding
    }
```

### Database Schema

Run the following SQL in your Supabase SQL Editor:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    file_size_bytes INTEGER NOT NULL,
    page_count INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS document_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL
        REFERENCES documents(id) ON DELETE CASCADE,
    page_number INTEGER NOT NULL,
    chunk_index INTEGER NOT NULL,
    content TEXT NOT NULL,
    embedding VECTOR(768) NOT NULL
);

CREATE INDEX IF NOT EXISTS document_chunks_embedding_hnsw_idx
ON document_chunks
USING hnsw (embedding vector_cosine_ops);
```

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend Framework | Next.js 16 (App Router) |
| Programming Language | TypeScript 5 |
| UI Library | React |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion |
| Icons | Lucide Icons |
| PDF Processing | unpdf |
| Embedding Model | Google Gemini `gemini-embedding-001` |
| Embedding Dimensions | 768 |
| Database | PostgreSQL |
| Vector Database Extension | pgvector |
| Database Platform | Supabase |
| Vector Index | HNSW |
| Similarity Search | Cosine Similarity |
| LLM Provider | Groq |
| Language Model | Meta Llama |
| Deployment | Vercel |

---

## ⚙️ Installation & Setup

Follow these steps to run DocuMind locally.

### 1. Clone the Repository

```bash
git clone https://github.com/DilmiSevindi/documind-rag.git

cd documind-rag
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory.

```env
DATABASE_URL="your_supabase_postgresql_connection_string"

GEMINI_API_KEY="your_gemini_api_key"

GROQ_API_KEY="your_groq_api_key"
```

**Important:** Replace the placeholders with your actual credentials. Never commit API keys or environment files to GitHub.

### 4. Configure the Database

- Create a Supabase project.
- Enable the `pgvector` extension.
- Execute the database SQL schema provided above.
- Configure your PostgreSQL connection string.

### 5. Run the Development Server

```bash
npm run dev
```

Open your browser and navigate to:

```text
http://localhost:3000
```

---

## 🌐 Live Application

Experience DocuMind RAG:

<div align="center">

### 🚀 [Launch DocuMind RAG](https://documind-rag-rho.vercel.app)

**Document Intelligence. Semantic Search. Grounded AI.**

</div>

---

## 👩‍💻 Author

<div align="center">

### K.H. Dilmi Sevindi

**Software Engineering Undergraduate | Full-Stack Developer**

Building modern web applications, intelligent systems, and practical software solutions.

[![GitHub](https://img.shields.io/badge/GitHub-DilmiSevindi-181717?style=for-the-badge&logo=github)](https://github.com/DilmiSevindi)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Dilmi_Sevindi-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/dilmi-sevindi)
[![Portfolio](https://img.shields.io/badge/Portfolio-Visit_Website-7C3AED?style=for-the-badge&logo=vercel)](https://dilmi-portfolio.vercel.app)

</div>

---

<div align="center">

### ⭐ If you find this project interesting, consider giving it a star!

**Built with ❤️ by K.H. Dilmi Sevindi**

</div>
