export interface Chunk {
  text: string;
  index: number;
}

/**
 * Splits text into overlapping chunks for better retrieval across boundaries.
 */
export function splitIntoChunks(
  text: string,
  chunkSize = 1000,
  overlap = 200
): Chunk[] {
  const chunks: Chunk[] = [];
  let start = 0;
  let index = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push({ text: text.slice(start, end).trim(), index });
    if (end === text.length) break;
    start += chunkSize - overlap;
    index++;
  }

  return chunks.filter((c) => c.text.length > 50);
}
