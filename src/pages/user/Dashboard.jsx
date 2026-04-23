import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { fetchMyProjects, fetchChatRoom } from "../../apis/Clientapi";
import {useClientSocket} from "../../hooks/Useclientsocket";

/* ── Design Tokens ────────────────────────────────────────────────────────── */
const T = {
  navy:"#0C1824", navyMid:"#112233", navyLt:"#1A2E40", navyCard:"#0E1C2C",
  red:"#9B1C1C", redBrt:"#C0392B", redGlow:"#E74C3C",
  linen:"#F5EDD6", linenLt:"#FBF6EC",
  gold:"#C49A28", goldLt:"#D4AA40",
  muted:"#8A9BAA",
  green:"#27AE60", greenLt:"#2ECC71",
  blueLt:"#3498DB", orange:"#D35400", orangeLt:"#E67E22",
};

const GLOBAL = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=Cinzel:wght@400;600;700&family=JetBrains+Mono:wght@400;500;700&family=Crimson+Pro:ital,wght@0,400;0,500;0,600;1,400&display=swap');
  *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
  html { scroll-behavior:smooth; }
  body { background:${T.navy}; }
  ::-webkit-scrollbar { width:4px; }
  ::-webkit-scrollbar-track { background:${T.navy}; }
  ::-webkit-scrollbar-thumb { background:${T.red}; border-radius:2px; }
  @keyframes fadeUp  { from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn  { from{opacity:0}to{opacity:1} }
  @keyframes slideIn { from{transform:translateX(100%)}to{transform:translateX(0)} }
  @keyframes shimmer { 0%{background-position:200% 0}100%{background-position:-200% 0} }

  .project-card { background:${T.navyCard}; border:1px solid rgba(245,237,214,.07); border-radius:10px; overflow:hidden; transition:all .25s; cursor:pointer; }
  .project-card:hover { border-color:rgba(155,28,28,.35); transform:translateY(-3px); box-shadow:0 12px 40px rgba(0,0,0,.4); }

  .pill-tab { background:none; border:1px solid transparent; border-radius:20px; padding:7px 18px; font-family:'Cinzel',serif; font-size:10px; letter-spacing:2px; text-transform:uppercase; cursor:pointer; transition:all .2s; color:${T.muted}; }
  .pill-tab.active { background:rgba(155,28,28,.15); border-color:rgba(155,28,28,.4); color:${T.linen}; }
  .pill-tab:not(.active):hover { border-color:rgba(245,237,214,.15); color:${T.linen}; }

  .cta-btn { display:inline-flex; align-items:center; gap:8px; background:linear-gradient(135deg,${T.red},${T.redBrt}); border:none; border-radius:5px; padding:12px 28px; color:${T.linen}; font-family:'Cinzel',serif; font-size:11px; font-weight:600; letter-spacing:2px; cursor:pointer; transition:all .25s; text-decoration:none; box-shadow:0 4px 18px rgba(155,28,28,.3); }
  .cta-btn:hover { box-shadow:0 6px 24px rgba(192,57,43,.45); transform:translateY(-2px); }

  .ghost-btn { display:inline-flex; align-items:center; gap:8px; background:transparent; border:1px solid rgba(245,237,214,.15); border-radius:5px; padding:11px 22px; color:${T.muted}; font-family:'Cinzel',serif; font-size:10px; letter-spacing:2px; cursor:pointer; transition:all .2s; text-decoration:none; }
  .ghost-btn:hover { border-color:${T.gold}; color:${T.goldLt}; }

  .msg-me  { background:linear-gradient(135deg,rgba(155,28,28,.22),rgba(155,28,28,.1)); border:1px solid rgba(155,28,28,.3); border-radius:12px 12px 3px 12px; padding:10px 14px; max-width:75%; align-self:flex-end; }
  .msg-dev { background:${T.navyMid}; border:1px solid rgba(245,237,214,.08); border-radius:12px 12px 12px 3px; padding:10px 14px; max-width:75%; align-self:flex-start; }

  input.field, textarea.field { background:rgba(245,237,214,.04); border:1px solid rgba(245,237,214,.1); border-radius:5px; padding:10px 14px; color:${T.linen}; font-family:'JetBrains Mono',monospace; font-size:12px; outline:none; width:100%; transition:border-color .2s; resize:none; }
  input.field:focus, textarea.field:focus { border-color:rgba(155,28,28,.5); }
  input.field::placeholder, textarea.field::placeholder { color:${T.muted}; }

  .skeleton { background:linear-gradient(90deg,rgba(245,237,214,.04) 25%,rgba(245,237,214,.09) 50%,rgba(245,237,214,.04) 75%); background-size:200% 100%; animation:shimmer 1.5s infinite; border-radius:10px; }
`;

/* ── Helpers ──────────────────────────────────────────────────────────────── */
const statusMeta = s => ({
  "Completed":   { col:T.greenLt,  bg:"rgba(39,174,96,.12)",  border:"rgba(39,174,96,.3)"  },
  "In Progress": { col:T.blueLt,   bg:"rgba(52,152,219,.12)", border:"rgba(52,152,219,.3)" },
  "Pending":     { col:T.orangeLt, bg:"rgba(211,84,0,.12)",   border:"rgba(211,84,0,.3)"   },
  "Accepted":    { col:T.greenLt,  bg:"rgba(39,174,96,.1)",   border:"rgba(39,174,96,.25)" },
  "Rejected":    { col:T.redGlow,  bg:"rgba(192,57,43,.12)",  border:"rgba(192,57,43,.3)"  },
}[s] || { col:T.muted, bg:"rgba(255,255,255,.05)", border:"rgba(255,255,255,.1)" });

function Badge({ label }) {
  const m = statusMeta(label);
  return (
    <span style={{ background:m.bg, border:`1px solid ${m.border}`, borderRadius:4, padding:"3px 10px", fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:m.col, letterSpacing:1, whiteSpace:"nowrap" }}>
      {label.toUpperCase()}
    </span>
  );
}

function OrnamentDivider({ opacity=.12 }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
      <div style={{ flex:1, height:"0.5px", background:`linear-gradient(90deg,transparent,${T.gold})`, opacity }}/>
      <svg width="10" height="10" viewBox="0 0 10 10" style={{ opacity, flexShrink:0 }}>
        <path d="M5 1 L6 4 L9 4 L6.5 6 L7.5 9 L5 7 L2.5 9 L3.5 6 L1 4 L4 4 Z" fill={T.gold}/>
      </svg>
      <div style={{ flex:1, height:"0.5px", background:`linear-gradient(90deg,${T.gold},transparent)`, opacity }}/>
    </div>
  );
}

function ProgressRing({ pct, size=54, stroke=3 }) {
  const r = (size-stroke)/2, circ = 2*Math.PI*r, offset = circ-(pct/100)*circ;
  const col = pct===100 ? T.greenLt : pct>0 ? T.blueLt : T.muted;
  return (
    <svg width={size} height={size} style={{ flexShrink:0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(245,237,214,.07)" strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={col} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`} style={{ transition:"stroke-dashoffset 1s ease" }}/>
      <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle"
        style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, fill:col, fontWeight:700 }}>
        {pct}%
      </text>
    </svg>
  );
}

function formatTime(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString("en-GB", { hour:"2-digit", minute:"2-digit" });
}

/* ── Project Drawer with real socket chat ─────────────────────────────────── */
function ProjectDrawer({ project: p, onClose, socket, currentUser }) {
  const [messages,    setMessages]    = useState([]);
  const [input,       setInput]       = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [typingUser,  setTypingUser]  = useState(null);
  const [sending,     setSending]     = useState(false);
  const bottomRef  = useRef(null);
  const typingTimer = useRef(null);

  const canChat = ["Accepted","In Progress","Completed"].includes(p.status);
  const chatId  = typeof p.chatRoom === "string" ? p.chatRoom : p.chatRoom?._id;

  useEffect(() => {
    if (!canChat || !chatId) return;
    setChatLoading(true);
    fetchChatRoom(chatId)
      .then(({ data }) => {
        setMessages(data.messages || []);
        socket.joinRoom(chatId);
        socket.markRead(chatId);
      })
      .catch(() => {})
      .finally(() => setChatLoading(false));
    return () => { socket.leaveRoom(chatId); };
  }, [p._id, canChat, chatId]);

  useEffect(() => {
    socket.on("newMessage",        (msg)          => { setMessages(prev => [...prev, msg]); setTypingUser(null); });
    socket.on("userTyping",        ({ userName }) => setTypingUser(userName));
    socket.on("userStoppedTyping", ()             => setTypingUser(null));
    return () => { socket.off("newMessage"); socket.off("userTyping"); socket.off("userStoppedTyping"); };
  }, [socket]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, typingUser]);

  const send = () => {
    if (!input.trim() || !chatId || sending) return;
    setSending(true);
    socket.sendMsg(chatId, input.trim());
    setInput("");
    socket.stopTyping(chatId);
    clearTimeout(typingTimer.current);
    setTimeout(() => setSending(false), 400);
  };

  const handleTyping = (e) => {
    setInput(e.target.value);
    if (!chatId) return;
    socket.startTyping(chatId);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.stopTyping(chatId), 1500);
  };

  const doneMilestones  = (p.milestones||[]).filter(m => m.status === "Completed").length;
  const totalMilestones = (p.milestones||[]).length;

  return (
    <div style={{ position:"fixed", inset:0, zIndex:300, background:"rgba(0,0,0,.8)", backdropFilter:"blur(10px)", display:"flex", justifyContent:"flex-end", animation:"fadeIn .2s ease-out" }} onClick={onClose}>
      <div style={{ width:"100%", maxWidth:540, background:T.navyMid, borderLeft:`1px solid rgba(196,154,40,.2)`, height:"100vh", overflowY:"auto", display:"flex", flexDirection:"column", animation:"slideIn .25s ease-out" }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ padding:"22px 24px 16px", borderBottom:`1px solid rgba(245,237,214,.07)`, background:T.navyCard, flexShrink:0 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
            <div>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.gold, fontSize:9, letterSpacing:3, marginBottom:5, opacity:.7 }}>// PROJECT_DETAIL</div>
              <h2 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:19, fontWeight:700 }}>{p.title}</h2>
            </div>
            <button onClick={onClose} style={{ background:"none", border:`1px solid rgba(245,237,214,.1)`, borderRadius:5, color:T.muted, padding:"5px 12px", cursor:"pointer", fontFamily:"'JetBrains Mono',monospace", fontSize:10, transition:"all .2s" }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=T.red;e.currentTarget.style.color=T.redGlow;}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(245,237,214,.1)";e.currentTarget.style.color=T.muted;}}>
              ✕ CLOSE
            </button>
          </div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:10 }}>
            <Badge label={p.status}/>
          </div>
          <p style={{ fontFamily:"'Crimson Pro',serif", color:`${T.linen}88`, fontSize:14, lineHeight:1.7, fontStyle:"italic" }}>{p.description}</p>
        </div>

        <div style={{ flex:1, overflowY:"auto", padding:"20px 24px", display:"flex", flexDirection:"column", gap:22 }}>

          {/* Budget */}
          <div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginBottom:12 }}>// BUDGET</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              {[
                { l:"Total Budget", v:`$${Number(p.totalBudget||0).toLocaleString()}`, col:T.linen },
                { l:"Submitted",    v:new Date(p.createdAt).toLocaleDateString("en-GB"), col:T.muted },
              ].map(s => (
                <div key={s.l} style={{ background:"rgba(245,237,214,.04)", borderRadius:6, padding:"10px 12px" }}>
                  <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:8, letterSpacing:1, marginBottom:4 }}>{s.l}</div>
                  <div style={{ fontFamily:"'Cinzel',serif", color:s.col, fontSize:14, fontWeight:700 }}>{s.v}</div>
                </div>
              ))}
            </div>
          </div>

          <OrnamentDivider/>

          {/* Milestones */}
          {p.milestones?.length > 0 && (
            <div>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginBottom:14 }}>
                // MILESTONES ({doneMilestones}/{totalMilestones} complete)
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {p.milestones.map((m, i) => {
                  const done = m.status === "Completed";
                  return (
                    <div key={m._id || i} style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
                      <div style={{ width:10, height:10, borderRadius:"50%", flexShrink:0, marginTop:4, background:done?T.greenLt:"transparent", border:`2px solid ${done?T.greenLt:"rgba(245,237,214,.2)"}`, boxShadow:done?`0 0 8px ${T.green}55`:"none" }}/>
                      <div style={{ flex:1 }}>
                        <div style={{ fontFamily:"'Crimson Pro',serif", color:done?T.linenLt:T.muted, fontSize:15 }}>{m.title}</div>
                        <div style={{ display:"flex", gap:12 }}>
                          <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:8, marginTop:2 }}>${Number(m.budget||0).toLocaleString()}</div>
                          {m.dueDate && <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:8, marginTop:2 }}>Due {new Date(m.dueDate).toLocaleDateString("en-GB")}</div>}
                        </div>
                      </div>
                      <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:8, color:done?T.greenLt:T.muted, flexShrink:0 }}>
                        {done ? "✓ DONE" : m.status?.toUpperCase() || "UPCOMING"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <OrnamentDivider/>

          {/* Chat */}
          <div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginBottom:14 }}>// MESSAGES</div>

            {!canChat ? (
              <div style={{ background:"rgba(211,84,0,.08)", border:"1px solid rgba(211,84,0,.2)", borderRadius:8, padding:"16px 20px", textAlign:"center" }}>
                <div style={{ fontFamily:"'Cinzel',serif", color:T.orangeLt, fontSize:11, letterSpacing:2, marginBottom:6 }}>PENDING REVIEW</div>
                <p style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:14, fontStyle:"italic" }}>
                  Chat will unlock once Soul_Nani accepts your project request.
                </p>
              </div>
            ) : chatLoading ? (
              <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:11, textAlign:"center", padding:"20px 0" }}>Loading chat…</div>
            ) : (
              <>
                <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:14, maxHeight:300, overflowY:"auto" }}>
                  {messages.length === 0 && (
                    <div style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:14, fontStyle:"italic", textAlign:"center", padding:"20px 0" }}>
                      No messages yet. Say hello!
                    </div>
                  )}
                  {messages.map((m, i) => {
                    const isMine = m.sender === currentUser?._id || m.sender?._id === currentUser?._id;
                    return (
                      <div key={m._id || i} className={isMine ? "msg-me" : "msg-dev"}>
                        <div style={{ fontFamily:"'Crimson Pro',serif", color:T.linen, fontSize:14, lineHeight:1.5 }}>{m.text}</div>
                        <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:8, marginTop:4, textAlign:isMine?"right":"left" }}>
                          {isMine ? "You" : "Soul_Nani"} · {formatTime(m.createdAt)}
                        </div>
                      </div>
                    );
                  })}
                  {typingUser && (
                    <div className="msg-dev">
                      <div style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:13, fontStyle:"italic" }}>Soul_Nani is typing…</div>
                    </div>
                  )}
                  <div ref={bottomRef}/>
                </div>

                <div style={{ display:"flex", gap:8 }}>
                  <input className="field" placeholder="Type a message…" value={input}
                    onChange={handleTyping} onKeyDown={e => { if (e.key === "Enter") send(); }}
                    style={{ flex:1 }}/>
                  <button onClick={send} disabled={!input.trim() || sending} style={{
                    background:`linear-gradient(135deg,${T.red},${T.redBrt})`,
                    border:"none", borderRadius:5, padding:"0 18px",
                    color:T.linen, fontFamily:"'Cinzel',serif", fontSize:10,
                    cursor:"pointer", letterSpacing:1, flexShrink:0,
                    opacity:(!input.trim() || sending) ? 0.5 : 1,
                  }}>SEND</button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Project Card ─────────────────────────────────────────────────────────── */
function ProjectCard({ project: p, onClick }) {
  const sm = statusMeta(p.status);
  const doneMilestones  = (p.milestones||[]).filter(m => m.status === "Completed").length;
  const totalMilestones = (p.milestones||[]).length;
  const progress        = totalMilestones > 0 ? Math.round((doneMilestones/totalMilestones)*100) : 0;

  return (
    <div className="project-card" onClick={onClick}>
      <div style={{ height:3, background:`linear-gradient(90deg,${sm.col}66,transparent)` }}/>
      <div style={{ padding:"18px 20px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
          <div style={{ flex:1, minWidth:0, marginRight:10 }}>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:8, letterSpacing:1, marginBottom:4 }}>
              #{p._id?.slice(-5).toUpperCase()}
            </div>
            <h3 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:16, fontWeight:700, lineHeight:1.25, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
              {p.title}
            </h3>
          </div>
          <ProgressRing pct={progress}/>
        </div>

        <p style={{ fontFamily:"'Crimson Pro',serif", color:`${T.linen}66`, fontSize:14, lineHeight:1.6, marginBottom:12, fontStyle:"italic", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>
          {p.description}
        </p>

        <OrnamentDivider opacity={.07}/>

        <div style={{ display:"flex", gap:7, flexWrap:"wrap", margin:"12px 0" }}>
          <Badge label={p.status}/>
          {p.chatRoom && p.status !== "Pending" && (
            <span style={{ background:"rgba(39,174,96,.08)", border:"1px solid rgba(39,174,96,.2)", borderRadius:4, padding:"3px 8px", fontFamily:"'JetBrains Mono',monospace", fontSize:8, color:T.greenLt }}>
              💬 CHAT ACTIVE
            </span>
          )}
        </div>

        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:8 }}>
          <div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:8, letterSpacing:1, marginBottom:2 }}>BUDGET</div>
            <div style={{ fontFamily:"'Cinzel',serif", color:T.linenLt, fontSize:17, fontWeight:700 }}>
              ${Number(p.totalBudget||0).toLocaleString()}
            </div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:8, letterSpacing:1, marginBottom:2 }}>MILESTONES</div>
            <div style={{ fontFamily:"'Cinzel',serif", fontSize:13, fontWeight:600, color:T.muted }}>
              {doneMilestones}/{totalMilestones}
            </div>
          </div>
        </div>

        <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:8 }}>
          SUBMITTED: {new Date(p.createdAt).toLocaleDateString("en-GB")}
        </div>
      </div>
      <div style={{ borderTop:`1px solid rgba(245,237,214,.06)`, padding:"10px 20px", display:"flex", justifyContent:"space-between", alignItems:"center", background:"rgba(245,237,214,.02)" }}>
        <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:8 }}>
          {doneMilestones}/{totalMilestones} milestones complete
        </div>
        <div style={{ fontFamily:"'Cinzel',serif", color:T.red, fontSize:9, letterSpacing:1 }}>VIEW DETAILS →</div>
      </div>
    </div>
  );
}

/* ── Main Dashboard ───────────────────────────────────────────────────────── */
export default function Dashboard() {
  const [projects,   setProjects]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");
  const [tab,        setTab]        = useState("All");
  const [activeProj, setActiveProj] = useState(null);
  const navigate = useNavigate();

  const currentUser = (() => { try { return JSON.parse(localStorage.getItem("clientUser")); } catch { return null; } })();
  const token = localStorage.getItem("clientToken");
  const socket = useClientSocket(token);

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchMyProjects()
      .then(r => setProjects(r.data || []))
      .catch(() => setError("Failed to load projects. Please refresh."))
      .finally(() => setLoading(false));
  }, []);

  const TABS     = ["All", "Pending", "Accepted", "In Progress", "Completed", "Rejected"];
  const filtered = tab === "All" ? projects : projects.filter(p => p.status === tab);

  const totalBudget   = projects.reduce((a, p) => a + Number(p.totalBudget||0), 0);
  const activeCount   = projects.filter(p => p.status === "In Progress").length;
  const pendingCount  = projects.filter(p => p.status === "Pending").length;
  const acceptedCount = projects.filter(p => p.status === "Accepted").length;
  const counts        = TABS.reduce((acc, t) => ({ ...acc, [t]: t==="All" ? projects.length : projects.filter(p=>p.status===t).length }), {});

  return (
    <div style={{ background:T.navy, minHeight:"100vh", color:"#fff", overflowX:"hidden" }}>
      <style>{GLOBAL}</style>
      <Navbar/>

      {activeProj && (
        <ProjectDrawer
          project={activeProj}
          onClose={() => setActiveProj(null)}
          socket={socket}
          currentUser={currentUser}
        />
      )}

      <div style={{ maxWidth:1200, margin:"0 auto", padding:"88px 24px 60px" }}>

        {/* Welcome header */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:20, marginBottom:36, animation:"fadeUp .5s ease-out" }}>
          <div style={{ display:"flex", gap:16, alignItems:"center" }}>
            <div style={{ width:54, height:54, borderRadius:"50%", background:`linear-gradient(135deg,${T.red}33,${T.gold}22)`, border:`2px solid rgba(196,154,40,.35)`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Cinzel',serif", fontSize:16, color:T.gold, fontWeight:700, flexShrink:0 }}>
              {currentUser?.name?.slice(0,2).toUpperCase() || "CL"}
            </div>
            <div>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.gold, fontSize:9, letterSpacing:3, marginBottom:5, opacity:.8 }}>// CLIENT_PORTAL</div>
              <h1 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:"clamp(20px,3vw,32px)", fontWeight:900, marginBottom:3 }}>
                Welcome back, {currentUser?.name?.split(" ")[0] || "Client"}
              </h1>
              <p style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:15, fontStyle:"italic" }}>{currentUser?.email}</p>
            </div>
          </div>
          <button className="cta-btn" onClick={() => navigate("/create-project")}>✦ Request New Project</button>
        </div>

        {error && (
          <div style={{ background:"rgba(192,57,43,.1)", border:`1px solid rgba(192,57,43,.3)`, borderRadius:8, padding:"12px 16px", marginBottom:24, fontFamily:"'Crimson Pro',serif", color:T.redGlow, fontSize:14, fontStyle:"italic" }}>
            {error}
          </div>
        )}

        {/* Stat cards */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(190px,1fr))", gap:14, marginBottom:28, animation:"fadeUp .5s ease-out .1s both" }}>
          {[
            { label:"Total Projects",  value:loading?"…":projects.length,                          sub:"All time",          col:T.linen,   icon:"◇" },
            { label:"In Progress",     value:loading?"…":activeCount,                              sub:"Being built now",   col:T.blueLt,  icon:"◈" },
            { label:"Awaiting Start",  value:loading?"…":pendingCount+acceptedCount,               sub:"Pending / Accepted",col:T.orangeLt,icon:"✦" },
            { label:"Total Budget",    value:loading?"…":`$${totalBudget.toLocaleString()}`,       sub:"Across all projects",col:T.greenLt,icon:"◆" },
          ].map((s, i) => (
            <div key={i} style={{ background:T.navyCard, border:`1px solid rgba(245,237,214,.07)`, borderRadius:8, padding:"20px 22px", position:"relative", overflow:"hidden", transition:"border-color .25s" }}
              onMouseEnter={e=>e.currentTarget.style.borderColor=`${s.col}33`}
              onMouseLeave={e=>e.currentTarget.style.borderColor="rgba(245,237,214,.07)"}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2 }}>{s.label.toUpperCase()}</div>
                <span style={{ color:s.col, fontSize:13, opacity:.6 }}>{s.icon}</span>
              </div>
              <div style={{ fontFamily:"'Cinzel',serif", color:s.col, fontSize:26, fontWeight:700, marginBottom:3 }}>{s.value}</div>
              <div style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:13, fontStyle:"italic" }}>{s.sub}</div>
              <div style={{ position:"absolute", bottom:0, left:0, right:0, height:2, background:`linear-gradient(90deg,${s.col}33,transparent)` }}/>
            </div>
          ))}
        </div>

        {/* Projects */}
        <div style={{ animation:"fadeUp .5s ease-out .2s both" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:14, marginBottom:20 }}>
            <div>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.gold, fontSize:9, letterSpacing:3, marginBottom:5, opacity:.8 }}>// MY_PROJECTS</div>
              <h2 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:22, fontWeight:700 }}>Your Projects</h2>
            </div>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              {TABS.map(t => (
                <button key={t} className={`pill-tab ${tab===t?"active":""}`} onClick={() => setTab(t)}>
                  {t} <span style={{ marginLeft:4, fontFamily:"'JetBrains Mono',monospace", fontSize:8, background:"rgba(245,237,214,.08)", borderRadius:10, padding:"1px 5px" }}>{counts[t]}</span>
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))", gap:16 }}>
              {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height:280 }}/>)}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign:"center", padding:"60px 20px", background:T.navyCard, border:`1px solid rgba(245,237,214,.06)`, borderRadius:10 }}>
              <div style={{ fontFamily:"'Cinzel',serif", color:T.muted, fontSize:36, opacity:.2, marginBottom:12 }}>◇</div>
              <div style={{ fontFamily:"'Playfair Display',serif", color:T.muted, fontSize:18, fontStyle:"italic", marginBottom:16 }}>No projects here yet.</div>
              <button className="cta-btn" onClick={() => navigate("/create-project")}>✦ Start Your First Project</button>
            </div>
          ) : (
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))", gap:16 }}>
              {filtered.map(p => <ProjectCard key={p._id} project={p} onClick={() => setActiveProj(p)}/>)}
            </div>
          )}
        </div>

        {/* Bottom banner */}
        <div style={{ marginTop:32, background:`linear-gradient(135deg,rgba(155,28,28,.07),rgba(196,154,40,.05))`, border:`1px solid rgba(155,28,28,.2)`, borderRadius:10, padding:"28px 32px", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:20, animation:"fadeUp .5s ease-out .3s both" }}>
          <div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.gold, fontSize:9, letterSpacing:3, marginBottom:6, opacity:.8 }}>// NEED_SOMETHING_BUILT</div>
            <h3 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:19, fontWeight:700, marginBottom:5 }}>Ready to Build Something New?</h3>
            <p style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:15, fontStyle:"italic" }}>Smart contracts, DeFi protocols, NFT platforms, full-stack dApps — I'm available.</p>
          </div>
          <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
            <button className="cta-btn" onClick={() => navigate("/create-project")}>✦ New Project</button>
            <Link to="/" className="ghost-btn">View Services</Link>
          </div>
        </div>

      </div>
    </div>
  );
}