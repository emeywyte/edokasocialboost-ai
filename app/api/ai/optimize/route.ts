import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";

export const runtime = "nodejs";

const RequestSchema = z.object({
  caption: z.string().trim().min(2).max(5000),
  platforms: z.array(z.string()).max(20).default([]),
  goal: z.string().max(300).optional()
});

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from",
  "your", "you", "are", "was", "were", "have", "has",
  "will", "can", "our", "their", "they", "them", "about",
  "into", "through", "just", "more", "than", "then", "its",
  "but", "not", "are", "was", "were", "what", "when",
  "where", "which", "who", "how", "why", "all", "any"
]);

function getKeywords(caption: string): string[] {
  const words = caption.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
  const counts = new Map<string, number>();

  for (const word of words) {
    if (!STOP_WORDS.has(word)) {
      counts.set(word, (counts.get(word) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word]) => word);
}

function getHooks(caption: string, goal: string): string[] {
  const topic = getKeywords(caption)[0] || "your next idea";
  const objective = goal.toLowerCase();

  if (objective.includes("sales")) {
    return [
      `Ready to discover a better approach to ${topic}?`,
      `Could ${topic} be the solution you need?`,
      `Let's explore the value of ${topic}.`
    ];
  }

  if (objective.includes("awareness")) {
    return [
      `There's something important worth knowing about ${topic}.`,
      `Let's bring more attention to ${topic}.`,
      `Here's why ${topic} deserves a closer look.`
    ];
  }

  if (objective.includes("traffic")) {
    return [
      `Looking for useful insights about ${topic}?`,
      `Take a closer look at this idea about ${topic}.`,
      `Discover a fresh perspective on ${topic}.`
    ];
  }

  return [
    `Have you ever thought about ${topic}?`,
    `Here's an idea about ${topic} worth sharing.`,
    `Let's start a conversation about ${topic}.`
  ];
}

function improveCaption(caption: string): string {
  let text = caption.trim().replace(/\s+/g, " ");

  if (!/[.!?]$/.test(text)) {
    text += ".";
  }

  return text;
}

function localOptimize(
  caption: string,
  platforms: string[],
  goal?: string
): string {
  const clean = improveCaption(caption);
  const objective = goal || "Engagement";
  const keywords = getKeywords(clean);
  const hooks = getHooks(clean, objective);

  const hashtags = keywords
    .slice(0, 5)
    .map(word => `#${word.replace(/[^a-z0-9]/g, "")}`);

  const masterCaption = `${hooks[0]}\n\n${clean}`;

  const platformStyles: Record<string, string> = {
    youtube: `${masterCaption}\n\nSubscribe for more useful videos and updates.`,
    tiktok: `${masterCaption}\n\nFollow for more. What do you think?`,
    instagram: `${masterCaption}\n\nSave this post and share it with someone who may find it useful.`,
    facebook: `${masterCaption}\n\nWhat are your thoughts? Share your experience below.`,
    linkedin: `${masterCaption}\n\nI'd welcome your professional perspective and insights.`,
    x: `${masterCaption}\n\nWhat's your take?`,
    pinterest: `${masterCaption}\n\nSave this idea for later.`,
    threads: `${masterCaption}\n\nLet's discuss this.`
  };

  const selectedPlatforms = platforms.length
    ? platforms.map(platform => {
        const version =
          platformStyles[platform.toLowerCase()] || masterCaption;

        return `${platform}:\n${version}`;
      })
    : [`General:\n${masterCaption}`];

  return [
    "SOCIALBOOST AI - LOCAL CONTENT INTELLIGENCE",
    "",
    "CAMPAIGN OBJECTIVE",
    objective,
    "",
    "1. IMPROVED MASTER CAPTION",
    masterCaption,
    "",
    "2. ALTERNATIVE OPENING HOOKS",
    ...hooks.map((hook, index) => `${index + 1}. ${hook}`),
    "",
    "3. PLATFORM-SPECIFIC CONTENT",
    ...selectedPlatforms,
    "",
    "4. KEYWORDS",
    keywords.join(", ") || "Add relevant keywords.",
    "",
    "5. HASHTAG SUGGESTIONS",
    hashtags.join(" ") || "#ContentCreation #Creativity",
    "",
    "6. CALL TO ACTION",
    "Invite your audience to share an opinion, ask a question or take a relevant next step.",
    "",
    "7. CONTENT IMPROVEMENT TIPS",
    "- Start with a clear and relevant hook.",
    "- Keep the main message easy to understand.",
    "- Use keywords naturally.",
    "- Adapt the writing style to each platform.",
    "- Use hashtags that genuinely relate to the topic.",
    "- Check facts and rights before publishing.",
    "",
    "LOCAL MODE NOTICE",
    "These suggestions were generated locally. They are not live trend analysis or AI-provider-generated recommendations."
  ].join("\n");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid caption between 2 and 5000 characters." },
        { status: 400 }
      );
    }

    const { caption, platforms, goal } = parsed.data;
    const apiKey = process.env.OPENAI_API_KEY;

    if (apiKey) {
      try {
        const client = new OpenAI({
          apiKey,
          timeout: 20000,
          maxRetries: 0
        });

        const completion = await client.chat.completions.create({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0.7,
          messages: [
            {
              role: "system",
              content: `You are SocialBoost AI, a professional social media content strategist.

Your task is to genuinely rewrite and improve user captions.

Requirements:
- Preserve the original meaning and factual information.
- Improve clarity, grammar, readability and persuasive quality.
- Generate three alternative opening hooks.
- Adapt the caption separately for each selected platform.
- Recommend relevant keywords and hashtags.
- Create a natural call to action.
- Respect the campaign objective.
- Never invent facts, statistics, testimonials, trends or results.
- Never recommend bots, fake engagement, spam or policy violations.
- Do not claim to have checked live trends.
- Make your recommendations practical and ready for review before publishing.

Use clear headings and well-organized output.`
            },
            {
              role: "user",
              content: `Campaign objective: ${goal || "Engagement"}

Selected platforms: ${platforms.join(", ") || "General"}

Original caption:
${caption}

Prepare:
1. Improved master caption.
2. Three alternative opening hooks.
3. Platform-specific versions.
4. Relevant keywords.
5. Hashtag recommendations.
6. A natural call to action.
7. Practical content improvement tips.`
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
        console.error(
          "OpenAI unavailable. Switching to local optimizer:",
          error
        );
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