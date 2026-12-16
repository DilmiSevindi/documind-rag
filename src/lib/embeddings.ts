const GEMINI_EMBED_MODEL = "gemini-embedding-001";
const GEMINI_BATCH_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_EMBED_MODEL}:batchEmbedContents`;

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY environment variable");
  }

  const requests = texts.map((text) => ({
    model: `models/${GEMINI_EMBED_MODEL}`,
    content: {
      parts: [{ text: text.replace(/\s+/g, " ").trim() }],
    },
    outputDimensionality: 768,
  }));

  const res = await fetch(`${GEMINI_BATCH_ENDPOINT}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ requests }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      `Gemini embedding error (${res.status}): ${errText.slice(0, 150)}`
    );
  }

  const data = (await res.json()) as {
    embeddings?: { values: number[] }[];
  };

  const vectors = data.embeddings?.map((item) => item.values) ?? [];

  if (vectors.length !== texts.length || vectors[0]?.length !== 768) {
    throw new Error(
      `Expected ${texts.length} vectors of 768 dims, received ${vectors.length} vectors of ${vectors[0]?.length ?? 0} dims`
    );
  }

  return vectors;
}

export async function generateSingleEmbedding(text: string): Promise<number[]> {
  const [embedding] = await generateEmbeddings([text]);
  return embedding;
}