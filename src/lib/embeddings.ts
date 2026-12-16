import { pipeline, env, FeatureExtractionPipeline } from "@huggingface/transformers";

env.cacheDir = "/tmp/transformers-cache";

const MODEL_ID = "Xenova/bge-base-en-v1.5";

declare global {
  var embedderPromise: Promise<FeatureExtractionPipeline> | undefined;
}

function getEmbedder(): Promise<FeatureExtractionPipeline> {
  if (!global.embedderPromise) {
    global.embedderPromise = pipeline("feature-extraction", MODEL_ID, {
      dtype: "q8",
    });
  }
  return global.embedderPromise;
}

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];

  const cleanedTexts = texts.map((t) => t.replace(/\s+/g, " ").trim());
  const embedder = await getEmbedder();

  const output = await embedder(cleanedTexts, {
    pooling: "cls",
    normalize: true,
  });

  const vectors = output.tolist() as number[][];

  if (!Array.isArray(vectors) || vectors[0]?.length !== 768) {
    throw new Error(
      `Expected 768-dim vectors from ${MODEL_ID}, received ${vectors?.[0]?.length ?? "invalid"}`
    );
  }

  return vectors;
}

export async function generateSingleEmbedding(text: string): Promise<number[]> {
  const [embedding] = await generateEmbeddings([text]);
  return embedding;
}