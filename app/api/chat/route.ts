import { NextRequest, NextResponse } from "next/server";
import { streamRagAnswer } from "@/lib/rag";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { question, history = [] } = await req.json();

    if (!question?.trim()) {
      return NextResponse.json({ error: "No question provided" }, { status: 400 });
    }

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of streamRagAnswer(question, history)) {
            if (event.type === "delta") {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ type: "delta", text: event.text })}\n\n`)
              );
            } else if (event.type === "sources") {
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ type: "sources", sources: event.sources })}\n\n`
                )
              );
            }
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (err) {
          console.error("[chat stream]", err);
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "error", message: "Stream failed" })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    console.error("[chat]", err);
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}
