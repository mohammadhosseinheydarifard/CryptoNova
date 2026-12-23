import { NextRequest, NextResponse } from "next/server";
import { answerQuestion } from "@/lib/tinyAssistant";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON." }, { status: 400 });
  }

  const question = typeof (body as { question?: unknown })?.question === "string"
    ? (body as { question: string }).question
    : "";

  const result = answerQuestion(question);

  return NextResponse.json({
    success: true,
    answer: result.answer,
    matched: result.matched,
    score: result.score,
    mode: "tiny-keyword-faq", // NOT an LLM. No model weights. No external provider.
  });
}

export async function GET() {
  return NextResponse.json({
    success: true,
    mode: "tiny-keyword-faq",
    note: "Ultra-light assistant; not an LLM. POST { question }.",
  });
}
