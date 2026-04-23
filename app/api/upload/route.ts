import { NextRequest, NextResponse } from "next/server";
import { extractTextFromPdf } from "@/lib/pdf";
import { splitIntoChunks } from "@/lib/splitter";
import { embedBatch } from "@/lib/embeddings";
import { addDocuments } from "@/lib/chroma";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const allowedTypes = ["application/pdf", "text/plain", "text/markdown"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only PDF, TXT, and MD files are supported" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let text = "";

    if (file.type === "application/pdf") {
      text = await extractTextFromPdf(buffer);
    } else {
      text = buffer.toString("utf-8");
    }

    if (!text.trim()) {
      return NextResponse.json(
        { error: "Could not extract text from file" },
        { status: 422 }
      );
    }

    const chunks = splitIntoChunks(text, 1000, 200);

    // Embed in batches of 20 to avoid rate limits
    const BATCH_SIZE = 20;
    const allEmbeddings: number[][] = [];
    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batch = chunks.slice(i, i + BATCH_SIZE).map((c) => c.text);
      const embeddings = await embedBatch(batch);
      allEmbeddings.push(...embeddings);
    }

    const ids = chunks.map(() => randomUUID());
    const documents = chunks.map((c) => c.text);
    const metadatas = chunks.map((c) => ({
      filename: file.name,
      chunkIndex: c.index.toString(),
      uploadedAt: new Date().toISOString(),
    }));

    await addDocuments(ids, allEmbeddings, documents, metadatas);

    return NextResponse.json({
      success: true,
      filename: file.name,
      chunks: chunks.length,
    });
  } catch (err) {
    console.error("[upload]", err);
    return NextResponse.json(
      { error: "Failed to process document" },
      { status: 500 }
    );
  }
}
