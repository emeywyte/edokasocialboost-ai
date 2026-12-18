import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
const platforms = ["Instagram","TikTok","YouTube","Facebook","LinkedIn","X"];
function fallback(topic:string, platform:string, goal:string) {
 const words=topic.toLowerCase().replace(/[^a-z0-9 ]/g,"").split(/\\s+/).filter(Boolean);
 const hashtags=[...new Set([...words.slice(0,4),"contentcreator","socialmediatips"])].slice(0,6).map(w=>"#"+w);
 return {
  hook:`Here's what you should know about ${topic} 👇`,
  caption:`Here's what you should know about ${topic}. Share one useful insight, give a real example and explain what your audience can try next. What has worked for you? Share your experience below. ${hashtags.slice(0,4).join(" ")}`,
  title:`${topic}: A practical guide you can use`,
  description:`Learn about ${topic} with clear, practical tips and examples. Follow for more useful content.`,
  hashtags, keywords:[...new Set([...words,`how to ${topic}`,`${topic} tips`,`${topic} guide`])].slice(0,8),
  ideas:[`3 mistakes people make with ${topic}`,`A beginner-friendly guide to ${topic}`,`What I wish I knew earlier about ${topic}`],
  score:Math.min(96,62+words.length*4),
  tip:`For ${platform}, use a clear opening, natural searchable language and a genuine invitation to engage.`,
  goal
 };
}
export async function POST(req:NextRequest) {
 try {
  const body=await req.json();
  const topic=String(body.topic||"").trim().slice(0,500);
  const platform=String(body.platform||"Instagram");
  const goal=String(body.goal||"Reach new audiences");
  const tone=String(body.tone||"Helpful and engaging");
  if(topic.length<3) return NextResponse.json({error:"Please enter a topic of at least 3 characters."},{status:400});
  if(!platforms.includes(platform)) return NextResponse.json({error:"Unsupported platform."},{status:400});
  const key=process.env.OPENAI_API_KEY;
  if(!key) return NextResponse.json({result:fallback(topic,platform,goal),aiPowered:false});
  const prompt=`You are a careful social media content strategist. Create an organic, ethical content package for ${platform}. Topic: ${topic}. Goal: ${goal}. Tone: ${tone}. Do not promise virality or guaranteed growth. Never suggest bots, fake engagement, purchased followers, spam or platform manipulation. Use natural search phrases and platform-appropriate advice. Return ONLY valid JSON with keys: hook (string), caption (string), title (string), description (string), hashtags (array of 4-8 strings including #), keywords (array of 5-8 strings), ideas (array of 3 strings), score (integer 1-100 representing draft completeness only), tip (string), goal (string).`;
  const response=await fetch("https://api.openai.com/v1/chat/completions",{
   method:"POST",headers:{"Authorization":`Bearer ${key}`,"Content-Type":"application/json"},
   body:JSON.stringify({model:process.env.OPENAI_MODEL||"gpt-4o-mini",temperature:0.7,response_format:{type:"json_object"},messages:[{role:"system",content:"You produce useful, truthful social content strategy. Output valid JSON only."},{role:"user",content:prompt}]})
  });
  if(!response.ok) {
   const fallbackData=fallback(topic,platform,goal);
   return NextResponse.json({result:fallbackData,aiPowered:false,warning:"AI provider unavailable; built-in suggestions returned."});
  }
  const data=await response.json();
  const content=data.choices?.[0]?.message?.content;
  const parsed=JSON.parse(content);
  return NextResponse.json({result:parsed,aiPowered:true});
 } catch {
  return NextResponse.json({error:"Unable to generate content right now. Please try again."},{status:500});
 }
}