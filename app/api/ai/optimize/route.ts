import { NextResponse } from "next/server";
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
  "but", "not", "what", "when", "where", "which", "who",
  "how", "why", "all", "any", "his", "her", "she", "him",
  "too", "very", "also", "been", "being", "because", "while"
]);

function getKeywords(text: string): string[] {
  const words = text.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
  const counts = new Map<string, number>();

  for (const word of words) {
    if (!STOP_WORDS.has(word)) {
      counts.set(word, (counts.get(word) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word]) => word);
}

function getTopic(keywords: string[]): string {
  if (keywords.length >= 2) {
    return `${keywords[0]} and ${keywords[1]}`;
  }

  return keywords[0] || "your ideas";
}

function getHooks(topic: string, goal: string): string[] {
  const objective = goal.toLowerCase();

  if (objective.includes("sales")) {
    return [
      `Looking for a smarter way to explore ${topic}?`,
      `Ready to take the next step with ${topic}?`,
      `Discover what makes ${topic} worth considering.`
    ];
  }

  if (objective.includes("awareness")) {
    return [
      `Let's bring more attention to ${topic}.`,
      `Here's something worth knowing about ${topic}.`,
      `Why should we pay more attention to ${topic}?`
    ];
  }

  if (objective.includes("traffic")) {
    return [
      `Want to learn more about ${topic}?`,
      `Take a closer look at this idea about ${topic}.`,
      `Discover another perspective on ${topic}.`
    ];
  }

  if (objective.includes("education") || objective.includes("learning")) {
    return [
      `Here's something useful to learn about ${topic}.`,
      `Let's make understanding ${topic} easier.`,
      `One idea about ${topic} worth exploring.`
    ];
  }

  return [
    `Have you ever thought about ${topic}?`,
    `Here's an idea about ${topic} worth sharing.`,
    `Let's start a conversation about ${topic}.`
  ];
}

function getContentAngles(topic: string): string[] {
  return [
    `A beginner's guide to ${topic}`,
    `Common mistakes people make about ${topic}`,
    `Practical tips for understanding ${topic}`,
    `Questions your audience may have about ${topic}`,
    `Lessons and personal experiences involving ${topic}`
  ];
}

function getHashtags(keywords: string[]): string[] {
  return keywords
    .filter(word => word.length >= 3)
    .slice(0, 6)
    .map(word => `#${word.replace(/[^a-z0-9]/g, "")}`);
}

function createPlatformVersion(
  platform: string,
  hook: string,
  caption: string
): string {
  const name = platform.toLowerCase();
  const content = `${hook}\n\n${caption}`;

  const endings: Record<string, string> = {
    youtube: "Subscribe for more useful videos and updates.",
    tiktok: "Follow for more. What do you think?",
    instagram: "Save this post and share it with someone who may find it useful.",
    facebook: "What are your thoughts? Share your experience below.",
    linkedin: "I'd welcome your professional perspective and insights.",
    x: "What's your take on this?",
    pinterest: "Save this idea for later.",
    threads: "Let's discuss this. What is your perspective?"
  };

  const ending = endings[name] || "Share your thoughts in the comments.";

  return `${content}\n\n${ending}`;
}

function generateIdeas(topic: string): string[] {
  return [
    `Create a short video explaining ${topic}.`,
    `Share three practical tips about ${topic}.`,
    `Ask your audience a question about ${topic}.`,
    `Tell a personal story connected to ${topic}.`,
    `Create a step-by-step guide to ${topic}.`
  ];
}

function localOptimize(
  caption: string,
  platforms: string[],
  goal?: string
): string {
  const cleanCaption = caption.trim().replace(/\s+/g, " ");
  const objective = goal?.trim() || "Engagement";
  const keywords = getKeywords(cleanCaption);
  const topic = getTopic(keywords);
  const hooks = getHooks(topic, objective);
  const hashtags = getHashtags(keywords);
  const angles = getContentAngles(topic);
  const ideas = generateIdeas(topic);

  const selectedPlatforms = platforms.length
    ? platforms
    : ["General"];

  const platformVersions = selectedPlatforms.map(platform => {
    return `${platform.toUpperCase()}:\n${createPlatformVersion(
      platform,
      hooks[0],
      cleanCaption
    )}`;
  });

  return [
    "SOCIALBOOST AI - ZERO-COST CONTENT INTELLIGENCE",
    "",
    "CAMPAIGN OBJECTIVE",
    objective,
    "",
    "1. IMPROVED MASTER CAPTION",
    `${hooks[0]}\n\n${cleanCaption}`,
    "",
    "2. ALTERNATIVE OPENING HOOKS",
    ...hooks.map((hook, index) => `${index + 1}. ${hook}`),
    "",
    "3. PLATFORM-SPECIFIC CONTENT",
    ...platformVersions,
    "",
    "4. KEYWORD RESEARCH",
    keywords.join(", ") || "Add topic-specific keywords.",
    "",
    "5. HASHTAG SUGGESTIONS",
    hashtags.join(" ") || "#ContentCreation #Creativity",
    "",
    "6. CONTENT ANGLES",
    ...angles.map((angle, index) => `${index + 1}. ${angle}`),
    "",
    "7. NEW CONTENT IDEAS",
    ...ideas.map((idea, index) => `${index + 1}. ${idea}`),
    "",
    "8. CALL TO ACTION",
    "Invite your audience to comment, share an experience, save the post or take a relevant next step.",
    "",
    "9. CONTENT IMPROVEMENT TIPS",
    "- Start with a hook relevant to your audience.",
    "- Keep your central message clear.",
    "- Use keywords naturally.",
    "- Adapt your content to each platform.",
    "- Avoid irrelevant or excessive hashtags.",
    "- Review facts and copyright before publishing.",
    "",
    "GENERATION MODE",
    "Free local rules-based engine. No paid AI API required.",
    "Suggestions are based on the supplied caption and selected objective.",
    "This tool does not access live trends or guarantee engagement."
  ].join("\n");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a caption between 2 and 5000 characters." },
        { status: 400 }
      );
    }

    const { caption, platforms, goal } = parsed.data;

    return NextResponse.json({
      result: localOptimize(caption, platforms, goal),
      mode: "local",
      provider: "SocialBoost AI Local Engine"
    });
  } catch (error) {
    console.error("Content optimization error:", error);

    return NextResponse.json(
      { error: "The content optimizer is temporarily unavailable." },
      { status: 500 }
    );
  }
}