import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";

const RequestSchema = z.object({
  caption: z.string().min(2).max(5000),
  platforms: z.array(z.string()).max(20).default([]),
  goal: z.string().max(300).optional()
});

function localOptimize(caption: string, platforms: string[]) {
  const clean = caption.trim().replace(/\s+/g, " ");
  const words = clean.toLowerCase().match(/[a-z0-9]+/g) || [];

  const stopWords = new Set([
    "the", "and", "for", "you", "your", "are", "with",
    "this", "that", "from", "have", "has", "was", "were",
    "our", "but", "not", "into", "about", "will", "just"
  ]);

  const counts = new Map<string, number>();

  for (const word of words) {
    if (word.length > 3 && !stopWords.has(word)) {
      counts.set(word, (counts.get(word) || 0) + 1);
    }
  }

  const keywords = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);

  const hashtags = keywords.length
    ? keywords.map(word => "#" + word.replace(/[^a-z0-9]/g, ""))
    : ["#ContentCreator", "#Creativity", "#Inspiration"];

  const results = [
    "SOCIALBOOST AI - LOCAL CONTENT OPTIMIZER",
    "",
    "1. IMPROVED MASTER CAPTION",
    clean,
    "",
    "2. PLATFORM-SPECIFIC ADAPTATIONS"
  ];

  for (const platform of platforms) {
    let adapted = clean;

    if (platform === "YouTube") {
      adapted = clean + "\n\nSubscribe for more videos and updates!";
    } else if (platform === "TikTok") {
      adapted = clean + "\n\nFollow for more!";
    } else if (platform === "Instagram") {
      adapted = clean + "\n\nSave this post and share it with someone who needs it.";
    } else if (platform === "Facebook") {
      adapted = clean + "\n\nWhat do you think? Share your thoughts below.";
    } else if (platform === "LinkedIn") {
      adapted = clean + "\n\nWhat lessons or insights would you add?";
    } else if (platform === "X") {
      adapted = clean + "\n\nWhat is your take?";
    } else if (platform === "Pinterest") {
      adapted = clean + "\n\nSave this idea for later.";
    } else if (platform === "Threads") {
      adapted = clean + "\n\nLet's talk about it.";
    }

    results.push(`\n${platform}:\n${adapted}`);
  }

  results.push(
    "",
    "3. KEYWORDS AND HASHTAGS",
    keywords.join(", ") || "Creativity, Inspiration, Content Creation",
    hashtags.join(" "),
    "",
    "4. CALL TO ACTION",
    "Invite your audience to comment, share their experience or follow for more useful content.",
    "",
    "5. CONTENT IMPROVEMENT TIPS",
    "- Start with an attention-grabbing but truthful opening.",
    "- Keep the main message clear and useful.",
    "- Use relevant keywords naturally.",
    "- Use only hashtags related to your content.",
    "- Review each platform version before publishing.",
    "",
    "Generated using SocialBoost AI local mode. Suggestions are not based on live trend data."
  );

  return results.join("\n");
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

    if (process.env.OPENAI_API_KEY) {
      try {
        const client = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY
        });

        const completion = await client.chat.completions.create({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0.6,
          messages: [
            {
              role: "system",
              content: "You are a responsible social media content strategist. Improve discoverability and genuine engagement without promising virality, inventing trends, encouraging spam, fake engagement, or violating platform rules. Preserve factual meaning."
            },
            {
              role: "user",
              content: `Goal: ${goal || "Improve this post"}
Target platforms: ${platforms.join(", ") || "General"}
Original post:
${caption}

Return an improved master caption, platform-specific adaptations, 3-6 relevant keywords and hashtags, and one genuine call to action.`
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
        console.error("OpenAI unavailable; switching to local mode:", error);
      }
    }

    return NextResponse.json({
      result: localOptimize(caption, platforms),
      mode: "local"
    });

  } catch (error) {
    console.error("Optimization request failed:", error);

    return NextResponse.json(
      { error: "Unable to process this request. Please try again." },
      { status: 500 }
    );
  }
}