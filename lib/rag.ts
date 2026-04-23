import Anthropic from "@anthropic-ai/sdk";
import { embedText } from "./embeddings";
import { queryDocuments } from "./chroma";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface Source {
  filename: string;
  chunkIndex: number;
  excerpt: string;
}

export async function retrieveContext(question: string, nResults = 5) {
  const embedding = await embedText(question);
  const results = await queryDocuments(embedding, nResults);

  const chunks = (results.documents?.[0] ?? []) as string[];
  const metadatas = (results.metadatas?.[0] ?? []) as Record<string, string>[];

  const sources: Source[] = chunks.map((chunk, i) => ({
    filename: metadatas[i]?.filename ?? "unknown",
    chunkIndex: parseInt(metadatas[i]?.chunkIndex ?? "0"),
    excerpt: chunk.slice(0, 200),
  }));

  return { chunks, sources };
}

export async function* streamRagAnswer(
  question: string,
  history: { role: "user" | "assistant"; content: string }[]
) {
  const { chunks, sources } = await retrieveContext(question);

  const context = chunks
    .map((c, i) => `[Source ${i + 1}]\n${c}`)
    .join("\n\n---\n\n");

  const systemPrompt = `You are a helpful assistant that answers questions based on the provided document context.

CONTEXT FROM DOCUMENTS:
${context}

INSTRUCTIONS:
- Answer based on the context above. If the context doesn't contain enough information, say so clearly.
- Be concise and accurate.
- When citing information, reference the source number (e.g. [Source 1]).
- If the question is unrelated to the documents, politely redirect.`;

  const messages = [
    ...history,
    { role: "user" as const, content: question },
  ];

  const stream = await anthropic.messages.stream({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: systemPrompt,
    messages,
  });

  yield* streamWithSources(stream, sources);
}

async function* streamWithSources(
  stream: ReturnType<typeof anthropic.messages.stream>,
  sources: Source[]
) {
  for await (const chunk of stream) {
    if (
      chunk.type === "content_block_delta" &&
      chunk.delta.type === "text_delta"
    ) {
      yield { type: "delta" as const, text: chunk.delta.text };
    }
    if (chunk.type === "message_stop") {
      yield { type: "sources" as const, sources };
    }
  }
}
