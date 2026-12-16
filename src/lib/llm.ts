import OpenAI from "openai";
import { RetrievedChunk } from "@/types/rag";

if (!process.env.GROQ_API_KEY) {
  throw new Error("Missing GROQ_API_KEY environment variable");
}

export const groqClient = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const NON_CHAT_KEYWORDS = [
  "whisper",
  "guard",
  "tts",
  "playai",
  "orpheus",
  "distil-whisper",
];

async function getCandidateModels(): Promise<string[]> {
  const list = await groqClient.models.list();
  const chatModels = list.data
    .map((m) => m.id)
    .filter(
      (id) => !NON_CHAT_KEYWORDS.some((bad) => id.toLowerCase().includes(bad))
    );

  // Sort Meta / Llama models first, then any other active Groq chat models
  const metaFirst = chatModels.filter(
    (id) => id.toLowerCase().includes("llama") || id.toLowerCase().includes("meta")
  );
  const others = chatModels.filter((id) => !metaFirst.includes(id));

  return [...metaFirst, ...others];
}

export async function generateGroundedAnswer(
  question: string,
  chunks: RetrievedChunk[]
): Promise<string> {
  if (chunks.length === 0) {
    return "No relevant passages were found in your uploaded documents.";
  }

  const contextBlock = chunks
    .map(
      (c, idx) =>
        `[Source ${idx + 1} | ${c.document_title} | Page ${c.page_number}]:\n${c.content}`
    )
    .join("\n\n---\n\n");

  const systemPrompt = [
    "You are DocuMind, a strict document-grounded study assistant.",
    "Answer the user's question using ONLY the provided source excerpts.",
    "After every factual claim, cite the exact page number in brackets like [Page 3].",
    "Do NOT use outside knowledge or guess.",
    'If the answer is not explicitly supported by the context, respond with: "Not found in the uploaded documents."',
  ].join(" ");

  const candidateModels = await getCandidateModels();
  if (candidateModels.length === 0) {
    throw new Error(
      "Your Groq account returned 0 chat models. Check Groq Console -> Settings -> Limits."
    );
  }

  let lastError: unknown;

  for (const model of candidateModels) {
    try {
      const completion = await groqClient.chat.completions.create({
        model,
        temperature: 0.2,
        max_tokens: 1024,
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Context:\n${contextBlock}\n\nQuestion: ${question}`,
          },
        ],
      });

      return (
        completion.choices[0]?.message?.content?.trim() ??
        "Unable to generate a response."
      );
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      console.warn(`Groq model "${model}" failed (${status}):`, err);
      if (status === 404 || status === 400) continue;
      throw err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("All candidate Groq models failed.");
}