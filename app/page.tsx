 "use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, BarChart3, CalendarDays, Check, ChevronDown, Cloud, CloudOff,
  Compass, FileText, Hash, Home, ImagePlus, Instagram, Link2, Menu,
  MessageCircle, Plus, RefreshCw, Send, Settings, ShieldCheck, Sparkles,
  UploadCloud, Video, WandSparkles, Youtube, Zap
} from "lucide-react";

type Platform = "YouTube" | "TikTok" | "Facebook" | "Instagram" | "LinkedIn" | "X" | "Pinterest" | "Threads";
type Draft = { id: string; title: string; caption: string; platforms: Platform[]; updatedAt: string; status: "Draft" | "Queued" };
const platforms: { name: Platform; mark: string; note: string }[] = [
  { name: "YouTube", mark: "▶", note: "Videos and Shorts" }, { name: "TikTok", mark: "♪", note: "Short-form video" },
  { name: "Facebook", mark: "f", note: "Pages and Reels" }, { name: "Instagram", mark: "◎", note: "Reels and posts" },
  { name: "LinkedIn", mark: "in", note: "Professional content" }, { name: "X", mark: "𝕏", note: "Posts and threads" },
  { name: "Pinterest", mark: "P", note: "Pins and boards" }, { name: "Threads", mark: "@", note: "Text and media" }
];
const starterDrafts: Draft[] = [
  { id: "1", title: "Creator introduction", caption: "A new week, a fresh idea. What are you creating today?", platforms: ["YouTube", "Instagram"], updatedAt: "Saved locally", status: "Draft" },
  { id: "2", title: "Behind the scenes", caption: "A look at the process behind the final result.", platforms: ["TikTok", "Facebook"], updatedAt: "Saved locally", status: "Queued" }
];

export default function HomePage() {
  const [section, setSection] = useState("Overview");
  const [online, setOnline] = useState(true);
  const [drafts, setDrafts] = useState<Draft[]>(starterDrafts);
  const [caption, setCaption] = useState("");
  const [title, setTitle] = useState("");
  const [selected, setSelected] = useState<Platform[]>(["YouTube", "TikTok", "Instagram", "Facebook"]);
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [notice, setNotice] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update(); window.addEventListener("online", update); window.addEventListener("offline", update);
    try { const saved = localStorage.getItem("sbai-drafts"); if (saved) setDrafts(JSON.parse(saved)); } catch {}
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  useEffect(() => { try { localStorage.setItem("sbai-drafts", JSON.stringify(drafts)); } catch {} }, [drafts]);

  const stats = useMemo(() => [
    { label: "Connected accounts", value: "Ready to connect", icon: Link2 },
    { label: "Saved drafts", value: String(drafts.length), icon: FileText },
    { label: "Publishing queue", value: String(drafts.filter(d => d.status === "Queued").length), icon: CalendarDays },
    { label: "Workspace status", value: online ? "Online" : "Offline mode", icon: online ? Cloud : CloudOff }
  ], [drafts, online]);

  function togglePlatform(p: Platform) {
    setSelected(old => old.includes(p) ? old.filter(x => x !== p) : [...old, p]);
  }
  function saveDraft(status: "Draft" | "Queued" = "Draft") {
    if (!caption.trim() && !fileName) { setNotice("Add a caption or choose a media file first."); return; }
    const item: Draft = { id: crypto.randomUUID(), title: title.trim() || fileName || "Untitled post", caption, platforms: selected, updatedAt: new Date().toLocaleString(), status };
    setDrafts(old => [item, ...old]); setNotice(status === "Queued" ? "Saved to your local publishing queue. Connect platform APIs to enable automatic publishing." : "Draft saved on this device.");
    setTitle(""); setCaption(""); setFileName("");
  }
  async function optimize() {
    if (!caption.trim()) { setNotice("Write a caption first so the AI can optimize it."); return; }
    setBusy(true); setResult(""); setNotice("");
    try {
      if (!navigator.onLine) throw new Error("You are offline. Use the built-in offline checklist or reconnect for AI optimization.");
      const response = await fetch("/api/ai/optimize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ caption, platforms: selected, goal: "Improve clarity, discoverability and genuine engagement" }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Optimization failed.");
      setResult(data.result);
    } catch (e) {
      setResult("Offline / fallback suggestions:\n• Start with a clear, specific hook.\n• Give viewers one useful idea.\n• Use a natural question or call to action.\n• Use only relevant keywords and hashtags.\n• Adapt the length and tone to each selected platform.");
      setNotice(e instanceof Error ? e.message : "Using fallback suggestions.");
    } finally { setBusy(false); }
  }

  const nav = [
    ["Overview", Home], ["Create & publish", UploadCloud], ["Connected accounts", Link2],
    ["Content calendar", CalendarDays], ["AI trend radar", Compass], ["Analytics", BarChart3],
    ["Community inbox", MessageCircle], ["Settings", Settings]
  ] as const;

  return <main className="shell">
    <aside className={`sidebar ${mobileMenu ? "show" : ""}`}>
      <div className="brand"><div className="brandIcon"><Sparkles size={21}/></div><div><b>SocialBoost <span>AI</span></b><small>CREATOR COMMAND CENTRE</small></div></div>
      <div className="workspace"><div className="avatar">EO</div><div><b>Creator workspace</b><small>Personal account</small></div><ChevronDown size={15}/></div>
      <div className="navLabel">WORKSPACE</div>
      {nav.map(([label, Icon]) => <button key={label} className={`navItem ${section === label ? "active" : ""}`} onClick={() => { setSection(label); setMobileMenu(false); }}><Icon size={18}/><span>{label}</span>{label === "Connected accounts" && <i className="navDot"/>}</button>)}
      <div className="sideBottom"><div className="upgrade"><Zap size={18}/><b>Unlock Pro growth</b><p>More AI tools, insights and team features.</p><button onClick={() => setNotice("Subscription billing will be enabled in the commercial release.")}>Explore plans</button></div><small>SocialBoost AI · Advanced Edition</small></div>
    </aside>

    <section className="main">
      <header className="topbar">
        <button className="mobileToggle iconBtn" onClick={() => setMobileMenu(!mobileMenu)}><Menu/></button>
        <div className="crumb">Workspace <span>/</span> {section}</div>
        <div className="topActions"><div className={`connection ${online ? "isOnline" : "isOffline"}`}><i/>{online ? "Online" : "Offline mode"}</div><button className="iconBtn" title="Refresh status" onClick={() => setOnline(navigator.onLine)}><RefreshCw size={17}/></button><div className="avatar smallAvatar">EO</div></div>
      </header>

      <div className="content">
        <div className="welcomeRow"><div><div className="eyebrow">YOUR SOCIAL MEDIA HQ</div><h1>{section === "Overview" ? "Good to see you." : section}</h1><p>Plan, prepare and manage your social presence from one place.</p></div><button className="primaryBtn" onClick={() => setSection("Create & publish")}><Plus size={17}/> Create a post</button></div>

        <div className="statusBanner"><div className="statusIcon"><ShieldCheck size={19}/></div><div><b>{online ? "Your workspace is connected to the internet" : "Offline workspace is active"}</b><p>{online ? "AI tools are available when configured. Drafts are saved on this device." : "You can edit and save drafts. Live AI, trend data and publishing need an internet connection."}</p></div><span className="statusPill">{online ? "SYNC READY" : "LOCAL MODE"}</span></div>

        <div className="statsGrid">{stats.map(({label,value,icon:Icon}) => <div className="statCard" key={label}><div className="statTop"><span>{label}</span><Icon size={18}/></div><b>{value}</b><small>{label === "Connected accounts" ? "Connect through official authorization" : label === "Saved drafts" ? "Stored on this device" : label === "Publishing queue" ? "Queued locally; not yet published" : "Network detected automatically"}</small></div>)}</div>

        {section === "Connected accounts" ? <div className="panel"><div className="panelHead"><div><h2>Connect your social accounts</h2><p>Authorize each network securely. Platform developer credentials and approval are required.</p></div><span className="tag">ACCOUNT HUB</span></div><div className="platformGrid">{platforms.map(p => <div className="platformCard" key={p.name}><div className="platformMark">{p.mark}</div><div className="platformInfo"><b>{p.name}</b><small>{p.note}</small></div><button className="outlineBtn" onClick={() => setNotice(`${p.name} OAuth connection is a configured integration step. Add approved developer credentials to enable it.`)}>Connect</button></div>)}</div><div className="infoNote"><ShieldCheck size={17}/> SocialBoost AI will use official OAuth permissions. It will never ask you to type your social media password into this dashboard.</div></div>
        : section === "Create & publish" ? <div className="composerGrid"><div className="panel composer"><div className="panelHead"><div><h2>Universal post composer</h2><p>Prepare one post for several selected networks.</p></div><span className="tag purple">MULTI-CHANNEL</span></div><label>Post title / internal name</label><input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. December creator update"/><label>Media file</label><label className="uploadBox"><ImagePlus size={24}/><b>{fileName || "Choose a photo or video"}</b><small>File selection is local in this starter. Cloud media upload will be added with storage credentials.</small><input type="file" accept="image/*,video/*" onChange={e => setFileName(e.target.files?.[0]?.name || "")}/></label><label>Caption / post text</label><textarea rows={5} value={caption} onChange={e => setCaption(e.target.value)} placeholder="Write your post here. You can also ask AI to optimize it..."/><label>Choose destination platforms</label><div className="platformChecks">{platforms.map(p => <button type="button" className={`platformCheck ${selected.includes(p.name) ? "checked" : ""}`} key={p.name} onClick={() => togglePlatform(p.name)}><span>{p.mark}</span>{p.name}{selected.includes(p.name) && <Check size={14}/>}</button>)}</div><div className="composerActions"><button className="outlineBtn" onClick={() => saveDraft("Draft")}>Save draft</button><button className="outlineBtn" onClick={() => saveDraft("Queued")}>Add to queue</button><button className="primaryBtn" onClick={() => setNotice("Publishing is not active until the selected platform's official API integration is configured and approved.")}><Send size={16}/> Publish</button></div>{notice && <div className="notice">{notice}</div>}</div><div className="panel aiPanel"><div className="aiOrb"><WandSparkles size={25}/></div><h2>AI Post Optimizer</h2><p>Improve hooks, clarity, keywords and calls to action for the selected platforms.</p><button className="primaryBtn full" onClick={optimize} disabled={busy}>{busy ? "Optimizing..." : <><Sparkles size={16}/> Optimize with AI</>}</button>{result && <div className="aiResult"><b>Optimization suggestions</b><pre>{result}</pre></div>}<div className="aiChecklist"><b>Before publishing</b><span><Check size={14}/> Platform-specific format check</span><span><Check size={14}/> Clear call to action</span><span><Check size={14}/> Relevant hashtags only</span><span><Check size={14}/> Review rights and disclosures</span></div></div></div>
        : section === "Content calendar" ? <div className="panel"><div className="panelHead"><div><h2>Content planner</h2><p>Your local drafts and queued ideas.</p></div><CalendarDays/></div>{drafts.length ? drafts.map(d => <div className="draftRow" key={d.id}><div className="draftIcon"><FileText/></div><div className="draftDetails"><b>{d.title}</b><p>{d.caption || "Media-only post"} </p><small>{d.platforms.join(" · ") || "No platform selected"} · {d.updatedAt}</small></div><span className={`draftStatus ${d.status === "Queued" ? "queued" : ""}`}>{d.status}</span></div>) : <p className="muted">No saved drafts yet. Create your first post.</p>}</div>
        : section === "AI trend radar" ? <div className="panel"><div className="panelHead"><div><h2>Adaptive Trend Intelligence</h2><p>Trend monitoring framework, ready for approved data-source connections.</p></div><Compass/></div><div className="trendGrid">{[["Trend discovery","Monitor permitted trend and search sources."],["Platform updates","Track official API, policy and product announcements."],["Audience signals","Learn from connected account analytics."],["Strategy refresh","Refresh recommendations and content templates."]].map(x => <div className="trendCard" key={x[0]}><Activity/><b>{x[0]}</b><p>{x[1]}</p><span>Integration required</span></div>)}</div><div className="infoNote">Trend data is not fabricated. Live monitoring activates after sources and scheduled jobs are configured.</div></div>
        : section === "Analytics" ? <div className="panel"><div className="panelHead"><div><h2>Performance analytics</h2><p>Cross-platform reporting will populate after accounts are connected.</p></div><BarChart3/></div><div className="emptyAnalytics"><BarChart3 size={42}/><b>Your performance overview will appear here</b><p>Connect accounts with analytics permissions to compare reach, views, watch time, saves, shares and engagement.</p></div></div>
        : section === "Community inbox" ? <div className="panel"><div className="panelHead"><div><h2>Unified community inbox</h2><p>Bring supported comments and messages into one review queue.</p></div><MessageCircle/></div><div className="emptyAnalytics"><MessageCircle size={42}/><b>Your conversations will appear here</b><p>Messaging and comment APIs vary by platform and account permissions.</p></div></div>
        : section === "Settings" ? <div className="panel"><h2>Workspace settings</h2><div className="settingsRow"><div><b>Offline draft storage</b><p>Keep drafts in this browser on this device.</p></div><span className="tag green">Enabled</span></div><div className="settingsRow"><div><b>Automatic service worker caching</b><p>Cache the app shell for repeat visits and offline opening.</p></div><span className="tag green">Enabled</span></div><div className="settingsRow"><div><b>Automatic publishing</b><p>Requires OAuth setup and approval for each platform.</p></div><span className="tag">Not configured</span></div><div className="settingsRow"><div><b>AI provider</b><p>OpenAI API key configured on server.</p></div><span className="tag">Optional</span></div></div>
        : <><div className="quickGrid"><button className="quickCard" onClick={() => setSection("Create & publish")}><UploadCloud/><b>Universal publisher</b><span>Prepare one post for many platforms.</span></button><button className="quickCard" onClick={() => setSection("Connected accounts")}><Link2/><b>Connect accounts</b><span>Manage authorized social profiles.</span></button><button className="quickCard" onClick={() => setSection("AI trend radar")}><Compass/><b>Trend intelligence</b><span>Adapt your content strategy.</span></button></div><div className="panel"><div className="panelHead"><div><h2>Recent content</h2><p>Drafts stored locally in this browser.</p></div><button className="textBtn" onClick={() => setSection("Content calendar")}>View all</button></div>{drafts.slice(0,4).map(d => <div className="draftRow" key={d.id}><div className="draftIcon"><FileText/></div><div className="draftDetails"><b>{d.title}</b><p>{d.caption || "Media-only post"}</p><small>{d.platforms.join(" · ")}</small></div><span className={`draftStatus ${d.status === "Queued" ? "queued" : ""}`}>{d.status}</span></div>)}</div></>}
        <footer>© 2026 SocialBoost AI · Built for genuine creator growth <span>Secure by design · Online + offline workspace</span></footer>
      </div>
    </section>
    {notice && section !== "Create & publish" && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")}>×</button></div>}
  </main>;
}
