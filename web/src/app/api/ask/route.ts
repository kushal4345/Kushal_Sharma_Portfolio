import { NextRequest } from "next/server";
import { answerFromStaticKB } from "@/lib/staticRagFallback";

export async function POST(req: NextRequest) {
  let question = "";
  try {
    const body = (await req.json()) as { question?: string };
    question = (body.question ?? "").trim();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (question.length < 2) {
    return new Response(JSON.stringify({ error: "Question is too short" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const ragApiUrl = process.env.RAG_API_URL || "http://127.0.0.1:8000";

  // Try FastAPI RAG service first; fall back cleanly to static grounded KB if offline
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const upstream = await fetch(`${ragApiUrl}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (upstream.ok && upstream.body) {
      return new Response(upstream.body, {
        status: 200,
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
        },
      });
    }
  } catch {
    // FastAPI service unreachable -> serve static fallback stream
  }

  const { answer, citations } = answerFromStaticKB(question);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const words = answer.split(" ");
      for (let i = 0; i < words.length; i++) {
        const chunk = i === words.length - 1 ? words[i] : words[i] + " ";
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "token", text: chunk })}\n\n`)
        );
        await new Promise((r) => setTimeout(r, 10));
      }
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({ type: "done", citations, mode: "static-fallback" })}\n\n`
        )
      );
      controller.close();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
    },
  });
}
