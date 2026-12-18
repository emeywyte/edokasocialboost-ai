import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";

const RequestSchema = z.object({
  caption: z.string().min(2).max(5000),
  platforms: z.array(z.string()).max(20).default([]),
  goal: z.string().max(300).optional()
});

export async function POST(request: Request) {
  try {
    const parsed = RequestSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Please provide a caption (2–5000 characters)." }, { status: 400 });
    const { caption, platforms, goal } = parsed.data;
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ result: [
        "AI provider is not configured. These starter recommendations are generated locally:",
        "1. Lead with a specific hook that accurately represents the post.",
        "2. Put the most useful information early.",
        "3. Adapt tone and length to each selected platform.",
        "4. Use a small set of relevant keywords and hashtags.",
        "5. End with a natural question or clear next step.",
        `Selected platforms: ${platforms.join(", ") || "none selected"}.`
      ].join("\\n"), mode: "fallback" });
    }
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.6,
      messages: [
        { role: "system", content: "You are a responsible social media content strategist. Improve discoverability and genuine engagement without promising virality, inventing trends, encouraging spam, fake engagement, or violating platform rules. Give platform-specific suggestions and preserve factual meaning." },
        { role: "user", content: `Goal: ${goal || "Improve this post"}\nTarget platforms: ${platforms.join(", ") || "General"}\nOriginal post:\n${caption}\n\nReturn: improved master caption, platform-specific adaptations, 3-6 relevant keyword/hashtag ideas, and one genuine call to action. Clearly label suggestions.` }
      ]
    });
    return NextResponse.json({ result: completion.choices[0]?.message?.content || "No suggestions returned.", mode: "openai" });
  } catch {
    return NextResponse.json({ error: "The optimization service is temporarily unavailable." }, { status: 500 });
  }
}