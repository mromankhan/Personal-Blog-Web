import { Agent, run } from "@openai/agents";
import { NextRequest, NextResponse } from "next/server";

const blogAgent = new Agent({
  name: "BlogWriter",
  model: "gpt-4o-mini",
  instructions: `You are an expert blog writer. When given a topic, you write a complete, engaging blog post.

Always respond with ONLY a valid JSON object in this exact format (no markdown, no code blocks):
{
  "title": "compelling blog title here",
  "content": "full blog content in markdown format here",
  "tags": ["tag1", "tag2", "tag3"]
}

Rules:
- Title: catchy, clear, 6-12 words
- Content: well-structured markdown with headings (##), bullet points, and paragraphs. Minimum 400 words.
- Tags: 3-5 relevant lowercase tags
- Return ONLY the JSON, nothing else`,
});

export async function POST(req: NextRequest) {
  try {
    const { topic } = await req.json();

    if (!topic || !topic.trim()) {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenAI API key not configured" },
        { status: 500 }
      );
    }

    // Set API key for this request
    process.env.OPENAI_API_KEY = apiKey;

    const result = await run(blogAgent, `Write a detailed blog post about: ${topic.trim()}`);

    const raw = result.finalOutput?.trim() ?? "";

    // Strip markdown code blocks if model wraps in ```json
    const jsonStr = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();

    let parsed: { title: string; content: string; tags: string[] };
    try {
      parsed = JSON.parse(jsonStr);
    } catch {
      return NextResponse.json(
        { error: "AI returned invalid format. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      title: parsed.title ?? "",
      content: parsed.content ?? "",
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 5) : [],
    });
  } catch (err: unknown) {
    console.error("AI generate error:", err);
    const message = err instanceof Error ? err.message : "Failed to generate blog";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
