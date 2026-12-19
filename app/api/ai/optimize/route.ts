import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";

const RequestSchema = z.object({
  caption: z.string().min(2).max(5000),
  platforms: z.array(z.string()).max(20).default([]),
  goal: z.string().max(300).optional()
});

function getKeywords(caption: string) {
  const stopWords = new Set([
    "the", "and", "for", "with", "that", "this", "from",
    "your", "you", "are", "was", "were", "have", "has",
    "will", "can", "our", "their", "they", "them", "about",
    "into", "through", "just", "more", "than", "then", "its"
  ]);

  const words = caption.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
  const counts = new Map<string, number>();

  for (const word of words) {
    if (!stopWords.has(word)) {
      counts.set(word, (counts.get(word) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);
}

function createHook(caption: string, goal: string) {
  const topic = getKeywords(caption)[0] || "your next idea";
  const normalizedGoal = goal?.trim().toLowerCase() || "";

  if (normalizedGoal.includes("sales")) {
    return `Looking for a better way to approach ${topic}?`;
  }

  if (normalizedGoal.includes("awareness")) {
    return `Let's talk about something important: ${topic}.`;
  }

  if (normalizedGoal.includes("engagement")) {
    return `Here's something worth discussing: ${topic}.`;
  }

  return `Have you thought about how ${topic} can make a difference?`;
}

function rewriteCaption(caption: string, goal?: string) {
  const cleanCaption = caption.trim().replace(/\s+/g, " ");
  const hook = createHook(cleanCaption, goal || "");

  const improved = `${hook}\n\n${cleanCaption}`;

  return {
    hook,
    improved
  };
}

function localOptimize(
  caption: string,
  platforms: string[],
  goal?: string
) {
  const { hook, improved } = rewriteCaption(caption, goal);
  const keywords = getKeywords(caption);
  const hashtags = keywords.map(word => `#${word}`).join(" ");

  const platformVersions: Record<string, string> = {
    youtube: `${improved}\n\nSubscribe for more useful content and updates.`,
    tiktok: `${improved}\n\nFollow for more. What do you think?`,
    instagram: `${improved}\n\nSave this post and share it with someone who may find it useful.`,
    facebook: `${improved}\n\nWhat are your thoughts? Share your experience below.`,
    linkedin: `${improved}\n\nI'd welcome your professional perspective and insights.`,
    x: `${improved}\n\nWhat is your take?`,
    pinterest: `${improved}\n\nSave this idea for later.`,
    threads: `${improved}\n\nLet's discuss this.`
  };

  const selectedVersions = platforms.length
    ? platforms.map(platform => {
        const key = platform.toLowerCase();
        return `${platform}:\n${platformVersions[key] || improved}`;
      })
    : [`General:\n${improved}`];

  return [
    "SOCIALBOOST AI - INTELLIGENT LOCAL OPTIMIZER",
    "",
    "1. IMPROVED MASTER CAPTION",
    improved,
    "",
    "2. OPENING HOOK",
    hook,
    "",
    "3. PLATFORM-SPECIFIC ADAPTATIONS",
    ...selectedVersions,
    "",
    "4. KEYWORDS AND HASHTAGS",
    keywords.join(", ") || "Add relevant keywords to your caption.",
    hashtags || "Add relevant hashtags.",
    "",
    "5. CALL TO ACTION",
    "Invite your audience to comment, share their experience or follow for more useful content.",
    "",
    "6. CONTENT IMPROVEMENT TIPS",
    "- Lead with a relevant and attention-grabbing hook.",
    "- Keep your message clear and easy to understand.",
    "- Use keywords naturally.",
    "- Adapt the tone and length for each platform.",
    "- Use relevant hashtags rather than excessive hashtags.",
    "- Check all facts before publishing.",
    "",
    "Generated using SocialBoost AI local mode.",
    "Suggestions are not based on live trend data."
  ].join("\n");
}

export async function POST(request: Request) {
  try {
    const parsed = RequestSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a caption (2–5000 characters)." },
        { status: 400 }
      );
    }

    const { caption, platforms, goal } = parsed.data;
    const apiKey = process.env.OPENAI_API_KEY;

    if (apiKey) {
      try {
        const client = new OpenAI({ apiKey });

        const completion = await client.chat.completions.create({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0.7,
          messages: [
            {
              role: "system",
              content:
                "You are SocialBoost AI, an expert social media content strategist. Rewrite captions intelligently. Create powerful but truthful hooks, improve sentence structure, clarity and readability, preserve the original facts and meaning, and adapt content to each selected platform. Never invent facts, trends or results. Avoid spam and fake engagement."
            },
            {
              role: "user",
              content: `Goal: ${goal || "Improve this post"}
Platforms: ${platforms.join(", ") || "General"}
Original caption:
${caption}

Create:
1. A genuinely rewritten master caption.
2. A strong opening hook.
3. Separate platform-specific adaptations.
4. Relevant keywords and hashtags.
5. A natural call to action.
6. Brief improvement tips.`
            }
          ]
        });

        const result = completion.choices[0]?.message?.content;

        if (result) {
          return NextResponse.json({
            result,
            mode: "openai"
          });
        }
      } catch (error) {
        console.error("OpenAI unavailable; using local optimizer.", error);
      }
    }

    return NextResponse.json({
      result: localOptimize(caption, platforms, goal),
      mode: "local"
    });
  } catch (error) {
    console.error("Optimization error:", error);

    return NextResponse.json(
      { error: "The optimization service is temporarily unavailable." },
      { status: 500 }
    );
  }
}