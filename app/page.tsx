 "use client";
import { useMemo, useState } from "react";

type Platform = "Instagram"|"TikTok"|"YouTube"|"Facebook"|"LinkedIn"|"X";
const platforms: Platform[] = ["Instagram","TikTok","YouTube","Facebook","LinkedIn","X"];
const platformTips: Record<Platform,string> = {
 Instagram:"Lead with a clear visual hook, use a few precise keywords and invite saves or shares.",
 TikTok:"Show the result or strongest moment immediately, add searchable spoken/on-screen keywords and keep pacing tight.",
 YouTube:"Put the main search phrase early in the title, make the first two description lines useful and deliver on the thumbnail promise.",
 Facebook:"Write for conversation and sharing. Use a clear opening and a question that invites genuine responses.",
 LinkedIn:"Start with a specific professional insight, use short paragraphs and offer a practical takeaway.",
 X:"Make one clear point, use specific language and add context or a useful question."
};
function makeLocalResult(topic:string, platform:Platform, goal:string) {
 const clean=topic.trim() || "your topic";
 const words=clean.toLowerCase().replace(/[^a-z0-9 ]/g,"").split(/\s+/).filter(Boolean);
 const tags=[...new Set([...words.slice(0,4), "contentcreator","socialmediatips","learnontiktok"])].slice(0,6).map(w=>"#"+w.replace(/\s/g,""));
 const hook=`Here's what you should know about ${clean} 👇`;
 const caption=`${hook}\n\nShare one useful insight about ${clean}, show a real example, and explain what your audience can try next.\n\nWhat has worked for you? Share your experience below.\n\n${tags.slice(0,4).join(" ")}`;
 const title=`${clean}: A practical guide you can use`;
 const description=`Learn about ${clean} with clear, practical tips. In this ${platform} post, we'll cover the key ideas, useful examples and next steps. Follow for more helpful content.`;
 const keywords=[...new Set([...words,"how to "+clean,clean+" tips",clean+" guide"])].slice(0,8);
 const ideas=[`3 mistakes people make with ${clean}`,`A beginner-friendly guide to ${clean}`,`What I wish I knew earlier about ${clean}`];
 return {hook,caption,title,description,hashtags:tags,keywords,ideas,score:Math.min(96,62+words.length*4),tip:platformTips[platform],goal};
}
export default function Home(){
 const [platform,setPlatform]=useState<Platform>("Instagram");
 const [topic,setTopic]=useState("");
 const [goal,setGoal]=useState("Reach new audiences");
 const [tone,setTone]=useState("Helpful and engaging");
 const [result,setResult]=useState<ReturnType<typeof makeLocalResult>|null>(null);
 const [loading,setLoading]=useState(false);
 const [notice,setNotice]=useState("");
 const [planner,setPlanner]=useState(["Publish one useful tip","Reply thoughtfully to relevant comments","Review analytics and note one learning"]);
 const [checked,setChecked]=useState<boolean[]>([false,false,false]);
 const [mode,setMode]=useState<"generator"|"planner"|"guide">("generator");
 const score=result?.score ?? 0;
 async function generate(){
  if(!topic.trim()){setNotice("Enter a topic or describe your post first.");return;}
  setLoading(true);setNotice("");
  try{
   const res=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({topic,platform,goal,tone})});
   const data=await res.json();
   if(!res.ok) throw new Error(data.error||"Generation failed");
   setResult(data.result);
   setNotice(data.aiPowered?"AI suggestions generated. Review and personalise before publishing.":"Suggestions generated using the built-in mode. Add an API key to enable AI generation.");
  }catch(e:any){
   setResult(makeLocalResult(topic,platform,goal));
   setNotice("Using built-in suggestions: "+(e.message||"AI service unavailable")+".");
  }finally{setLoading(false);}
 }
 async function copy(value:string){try{await navigator.clipboard.writeText(value);setNotice("Copied to clipboard.");}catch{setNotice("Copy was blocked by your browser. Select and copy the text manually.");}}
 const progress=useMemo(()=>checked.filter(Boolean).length,[checked]);
 return <main className="shell">
  <header className="topbar"><a className="brand" href="#"><span className="brandmark">S</span><span>SocialBoost <b>AI</b></span></a><span className="status"><i/> Organic growth workspace</span></header>
  <section className="hero"><div className="eyebrow">YOUR CONTENT. YOUR AUDIENCE. REAL GROWTH.</div><h1>Grow with <span>purpose.</span><br/>Get discovered organically.</h1><p>Create better social content, improve search visibility and build an audience through consistent, authentic engagement.</p><div className="hero-actions"><button className="primary" onClick={()=>{setMode("generator");document.getElementById("workspace")?.scrollIntoView({behavior:"smooth"})}}>Create content <span>↗</span></button><span className="fine">No bots. No fake likes. No purchased followers.</span></div></section>
  <section className="stats"><div><span className="stat-icon">✦</span><strong>AI-assisted</strong><small>Content ideas</small></div><div><span className="stat-icon">⌕</span><strong>SEO-ready</strong><small>Keywords & hashtags</small></div><div><span className="stat-icon">♡</span><strong>Authentic</strong><small>Audience growth</small></div><div><span className="stat-icon">↗</span><strong>Actionable</strong><small>Growth planning</small></div></section>
  <section className="workspace" id="workspace"><aside className="sidebar"><div className="side-label">WORKSPACE</div><button className={mode==="generator"?"nav active":"nav"} onClick={()=>setMode("generator")}>✧ <span>Content & SEO studio</span></button><button className={mode==="planner"?"nav active":"nav"} onClick={()=>setMode("planner")}>▦ <span>Growth planner</span></button><button className={mode==="guide"?"nav active":"nav"} onClick={()=>setMode("guide")}>ⓘ <span>Organic growth guide</span></button><div className="side-card"><div className="side-spark">✦</div><b>Small steps compound.</b><p>Consistency and audience value are more sustainable than engagement shortcuts.</p></div></aside>
  <div className="content">
  {mode==="generator"&&<><div className="section-head"><div><div className="eyebrow green">CONTENT INTELLIGENCE</div><h2>Content & SEO studio</h2><p>Turn a topic into a platform-ready content draft.</p></div><span className="pill">✦ AI assisted</span></div>
  <div className="panel"><label>1. Choose your platform</label><div className="platforms">{platforms.map(p=><button key={p} onClick={()=>setPlatform(p)} className={platform===p?"platform selected":"platform"}>{p}</button>)}</div>
  <div className="field-grid"><div className="field"><label htmlFor="topic">2. What is your content about?</label><textarea id="topic" value={topic} onChange={e=>setTopic(e.target.value)} placeholder="e.g. Beginner volleyball training, healthy meal prep, small business marketing..." rows={4}/></div><div className="field"><label htmlFor="goal">3. Main growth goal</label><select id="goal" value={goal} onChange={e=>setGoal(e.target.value)}><option>Reach new audiences</option><option>Increase meaningful comments</option><option>Earn more saves and shares</option><option>Grow subscribers or followers</option><option>Improve video watch time</option><option>Drive website visits</option></select><label htmlFor="tone" className="second-label">Writing style</label><select id="tone" value={tone} onChange={e=>setTone(e.target.value)}><option>Helpful and engaging</option><option>Professional and authoritative</option><option>Friendly and conversational</option><option>Energetic and entertaining</option><option>Educational and simple</option></select></div></div>
  <button className="primary generate" onClick={generate} disabled={loading}>{loading?"Creating suggestions…":"Generate my content & SEO plan"} <span>✦</span></button>
  {notice&&<p className="notice" role="status">{notice}</p>}</div>
  {result&&<div className="results"><div className="result-head"><div><div className="eyebrow green">YOUR OPTIMISATION DRAFT</div><h3>Ready to refine</h3></div><div className="score"><b>{score}</b><small>Draft score*</small></div></div><p className="disclaimer">*Heuristic content completeness indicator, not a prediction of reach or virality.</p>
  <div className="result-block"><div className="result-title">Opening hook <button onClick={()=>copy(result.hook)}>Copy</button></div><p>{result.hook}</p></div>
  <div className="result-block"><div className="result-title">Caption / post <button onClick={()=>copy(result.caption)}>Copy</button></div><pre>{result.caption}</pre></div>
  <div className="result-block"><div className="result-title">Suggested title <button onClick={()=>copy(result.title)}>Copy</button></div><p>{result.title}</p></div>
  <div className="result-block"><div className="result-title">SEO description <button onClick={()=>copy(result.description)}>Copy</button></div><p>{result.description}</p></div>
  <div className="result-block"><div className="result-title">Keywords</div><div className="chips">{result.keywords.map(x=><span key={x}>{x}</span>)}</div></div>
  <div className="result-block"><div className="result-title">Hashtag ideas <button onClick={()=>copy(result.hashtags.join(" "))}>Copy all</button></div><div className="chips tags">{result.hashtags.map(x=><span key={x}>{x}</span>)}</div></div>
  <div className="result-block"><div className="result-title">Next content ideas</div><ol>{result.ideas.map(x=><li key={x}>{x}</li>)}</ol></div>
  <div className="tip"><b>Platform tip · {platform}</b><p>{result.tip}</p></div></div>}
  </>}
  {mode==="planner"&&<><div className="section-head"><div><div className="eyebrow green">BUILD A REPEATABLE HABIT</div><h2>Your daily growth planner</h2><p>Track meaningful actions you can control.</p></div></div><div className="panel"><div className="plan-progress"><b>Today's progress</b><strong>{progress}/{planner.length}</strong></div><div className="progressbar"><span style={{width:(progress/planner.length*100)+"%"}}/></div>{planner.map((item,i)=><label className="task" key={i}><input type="checkbox" checked={!!checked[i]} onChange={e=>setChecked(old=>old.map((v,j)=>j===i?e.target.checked:v))}/><span>{item}</span></label>)}<button className="secondary" onClick={()=>{setChecked([false,false,false]);setNotice("Planner reset for a fresh day.")}}>Reset checklist</button>{notice&&<p className="notice">{notice}</p>}</div><div className="tip"><b>Weekly review</b><p>Look at reach, average watch time, saves, shares, comments and profile visits. Compare posts with similar formats and topics; repeat what your own data supports.</p></div></>}
  {mode==="guide"&&<><div className="section-head"><div><div className="eyebrow green">SUSTAINABLE STRATEGY</div><h2>Organic growth playbook</h2><p>Build discovery and trust without artificial engagement.</p></div></div><div className="guide-grid">{[["01","Create for a clear audience","Choose one audience need per post. Solve a real problem, entertain or teach something useful."],["02","Use natural search language","Include the phrases people actually search for in your title, opening lines, spoken words and description."],["03","Earn attention quickly","Open with a useful promise, demonstrate value early and remove unnecessary filler."],["04","Invite real interaction","Ask a specific question, reply thoughtfully and participate in relevant communities without spam."],["05","Publish consistently","Choose a schedule you can sustain. Reuse ideas in fresh formats rather than reposting duplicates."],["06","Measure what matters","Review retention, saves, shares, meaningful comments, profile visits and conversions—not likes alone."]].map(([n,t,d])=><article className="guide-card" key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div></>}
  <footer>SocialBoost AI <span>·</span> Independent content tool. Not affiliated with or endorsed by any social platform.</footer>
  </div></section>
 </main>
}