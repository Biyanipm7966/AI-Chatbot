import { ChromaClient, Collection, IncludeEnum } from "chromadb";

let client: ChromaClient | null = null;
let collection: Collection | null = null;

const COLLECTION_NAME = process.env.CHROMA_COLLECTION ?? "rag_documents";
const CHROMA_URL = process.env.CHROMA_URL ?? "http://localhost:8000";

export async function getCollection(): Promise<Collection> {
  if (collection) return collection;

  if (!client) {
    client = new ChromaClient({ path: CHROMA_URL });
  }

  collection = await client.getOrCreateCollection({
    name: COLLECTION_NAME,
    metadata: { "hnsw:space": "cosine" },
  });

  return collection;
}

export async function addDocuments(
  ids: string[],
  embeddings: number[][],
  documents: string[],
  metadatas: Record<string, string>[]
) {
  const col = await getCollection();
  await col.add({ ids, embeddings, documents, metadatas });
}

export async function queryDocuments(
  queryEmbedding: number[],
  nResults: number = 5
) {
  const col = await getCollection();
  return col.query({
    queryEmbeddings: [queryEmbedding],
    nResults,
    include: [IncludeEnum.Documents, IncludeEnum.Metadatas, IncludeEnum.Distances],
  });
}
