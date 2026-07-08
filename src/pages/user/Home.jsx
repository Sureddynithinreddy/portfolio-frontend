import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import SpaceCanvas from "../../components/SpaceCanvas";

/* ─────────────────────────────────────────────
   DESIGN TOKENS
───────────────────────────────────────────── */
const T = {
  navy:    "#050508",      // Space black background
  navyMid: "#0c0c10",   // Dark charcoal cards
  navyLt:  "#121217",    // Contrast sections
  navyCard: "#16161d",  // Inner cards
  red:     "#9945FF",       // Solana Purple accent
  redBrt:  "#14F195",    // Solana Cyan accent
  redGlow: "#80ecff",   // Bright glow
  linen:   "#ffffff",     // Primary white text
  linenLt: "#f3f4f6",   // Off-white headings
  linenDk: "#9ca3af",   // Mid-tone gray
  gold:    "#e5e7eb",      // Platinum gray
  goldLt:  "#ffffff",    // Accent white
  muted:   "#9ca3af",     // Muted gray
  dim:     "#2c2c35",
};

const GLOBAL = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Share+Tech+Mono&family=JetBrains+Mono:wght@400;500;700&family=Inter:wght@300;400;500;600;700&display=swap');

  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body { background: ${T.navy}; color: ${T.linen}; font-family: 'Inter', sans-serif; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: ${T.navy}; }
  ::-webkit-scrollbar-thumb { background: ${T.redBrt}; border-radius: 2px; }

  @keyframes fadeUp   { from { opacity:0; transform:translateY(28px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
  @keyframes floatY   { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-10px); } }
  @keyframes shimmer  { 0%,100% { opacity:.6; } 50% { opacity:1; } }
  @keyframes spinSlow { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
  @keyframes borderPulse {
    0%,100% { border-color: rgba(153,69,253,.25); box-shadow: 0 0 30px rgba(153,69,253,.08); }
    50%     { border-color: rgba(20,241,149,.35); box-shadow: 0 0 40px rgba(20,241,149,.12); }
  }
  @keyframes lineGrow { from { width:0; } to { width:100%; } }

  .btn-primary {
    background: linear-gradient(135deg, ${T.red}, ${T.redBrt});
    border: none; border-radius: 4px; padding: 14px 36px;
    color: #ffffff; font-family: 'Orbitron', sans-serif;
    font-size: 13px; font-weight: 700; letter-spacing: 2px;
    cursor: pointer; transition: all .25s;
    box-shadow: 0 4px 20px rgba(20,241,149,.15);
    text-decoration: none; display: inline-flex; align-items: center; gap: 8px;
  }
  .btn-primary:hover {
    background: linear-gradient(135deg, ${T.redBrt}, ${T.red});
    box-shadow: 0 6px 28px rgba(20,241,149,.35);
    transform: translateY(-2px);
  }

  .btn-ghost {
    background: transparent; border: 1px solid rgba(255,255,255,.15);
    border-radius: 4px; padding: 13px 30px;
    color: ${T.linen}; font-family: 'Orbitron', sans-serif;
    font-size: 12px; font-weight: 700; letter-spacing: 2px;
    cursor: pointer; transition: all .25s;
    text-decoration: none; display: inline-flex; align-items: center; gap: 8px;
  }
  .btn-ghost:hover { border-color: ${T.redBrt}; color: ${T.redBrt}; background: rgba(255,255,255,.03); }

  .service-card {
    background: ${T.navyMid}; border: 1px solid rgba(255,255,255,.08);
    border-radius: 6px; padding: 28px 24px;
    transition: all .3s; position: relative; overflow: hidden;
  }
  .service-card::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, transparent, ${T.redBrt}, transparent);
    opacity: 0; transition: opacity .3s;
  }
  .service-card:hover { border-color: rgba(20,241,149,.4); transform: translateY(-4px); }
  .service-card:hover::before { opacity: 1; }

  .proof-card {
    background: ${T.navyMid}; border: 1px solid rgba(255,255,255,.07);
    border-radius: 6px; padding: 22px; transition: border-color .25s;
  }
  .proof-card:hover { border-color: rgba(20,241,149,.3); }

  .proj-card {
    background: ${T.navyMid}; border: 1px solid rgba(255,255,255,.07);
    border-radius: 8px; padding: 22px 20px;
    transition: all .25s; cursor: default;
  }
  .proj-card:hover { border-color: rgba(20,241,149,.35); transform: translateY(-3px); box-shadow: 0 12px 40px rgba(0,0,0,.5); }

  .tag-pill {
    background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.08);
    border-radius: 3px; padding: 2px 8px;
    font-family: 'Share Tech Mono', monospace; font-size: 9px; color: ${T.muted};
  }
`;

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
function OrnamentDivider({ color = T.gold, opacity = 0.3 }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:14, margin:"0 auto", maxWidth:340 }}>
      <div style={{ flex:1, height:"0.5px", background:`linear-gradient(90deg,transparent,${color})`, opacity }}/>
      <svg width="20" height="20" viewBox="0 0 20 20" style={{ opacity, flexShrink:0 }}>
        <path d="M10 2 L12 8 L18 8 L13 12 L15 18 L10 14 L5 18 L7 12 L2 8 L8 8 Z" fill={color}/>
      </svg>
      <div style={{ flex:1, height:"0.5px", background:`linear-gradient(90deg,${color},transparent)`, opacity }}/>
    </div>
  );
}

function SectionLabel({ tag, title, subtitle }) {
  return (
    <div style={{ textAlign:"center", marginBottom:56 }}>
      <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:4, color:T.red, marginBottom:12, opacity:.8 }}>
        // {tag}
      </div>
      <h2 style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"clamp(22px,3.5vw,40px)", fontWeight:900, letterSpacing:3, color:T.linenLt, marginBottom:12 }}>
        {title}
      </h2>
      <OrnamentDivider/>
      {subtitle && (
        <p style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:15, lineHeight:1.6, marginTop:16, maxWidth:540, margin:"16px auto 0" }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────
   PARTICLE CANVAS
   ───────────────────────────────────────────── */
function HexCanvas() {
  return <SpaceCanvas />;
}

/* ─────────────────────────────────────────────
   NFT IDENTITY CARD
   ───────────────────────────────────────────── */
function NFTIdentityCard() {
  const [tilt, setTilt] = useState({ x:0, y:0 });
  const ref = useRef(null);
  const onMove = e => {
    const r = ref.current?.getBoundingClientRect(); if (!r) return;
    setTilt({ x:((e.clientY-r.top)/r.height-.5)*-16, y:((e.clientX-r.left)/r.width-.5)*16 });
  };

  const traits = [
    { k:"ROLE",       v:"Fullstack + Web3 Dev",     vc:T.linen   },
    { k:"CHAIN",      v:"SOLANA · ETH · POLYGON",   vc:T.redBrt  },
    { k:"RARITY",     v:"Epic space",               vc:T.redGlow },
    { k:"EXPERIENCE", v:"1+ Years",                  vc:T.linen   },
    { k:"STATUS",     v:"Open for Hire ✦",           vc:T.redBrt  },
  ];

  return (
    <div style={{ perspective:1100 }} onMouseMove={onMove} onMouseLeave={()=>setTilt({x:0,y:0})}>
      <div ref={ref} style={{
        width:280,
        background:`linear-gradient(160deg,${T.navyMid},${T.navy})`,
        border:`1px solid rgba(255,255,255,.08)`, borderRadius:12, overflow:"hidden",
        transform:`perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        boxShadow:`0 0 60px rgba(153,69,253,.1), 0 24px 60px rgba(0,0,0,.6)`,
        animation:"borderPulse 6s ease-in-out infinite",
        transition:"transform .08s ease-out",
      }}>
        <div style={{ height:3, background:`linear-gradient(90deg,${T.red},${T.redBrt},${T.red})` }}/>
        <div style={{ height:240, background:`linear-gradient(145deg,#0e0e13,#15151e,#0c0c10)`, position:"relative", display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden" }}>
          <div style={{ position:"absolute", inset:0, opacity:.05, backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cpolygon points='30,5 52,17 52,43 30,55 8,43 8,17' fill='none' stroke='%23ffffff' stroke-width='1'/%3E%3C/svg%3E")` }}/>
          <div style={{ position:"absolute", width:180, height:180, borderRadius:"50%", border:`1px solid rgba(255,255,255,.05)`, animation:"spinSlow 18s linear infinite" }}/>
          <div style={{ position:"absolute", width:140, height:140, borderRadius:"50%", border:`1px dashed rgba(255,255,255,.08)`, animation:"spinSlow 12s linear infinite reverse" }}/>
          <div style={{
            width:96, height:96, borderRadius:"50%", border:`2px solid ${T.redBrt}`,
            background:`linear-gradient(135deg,${T.red},${T.redBrt})`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontFamily:"'Orbitron',sans-serif", fontSize:28, color:"#ffffff", fontWeight:900,
            boxShadow:`0 0 20px rgba(20,241,149,.25)`,
            position:"relative", zIndex:1, animation:"floatY 4.5s ease-in-out infinite",
          }}>NS</div>
          <div style={{ position:"absolute", top:12, right:12, background:`linear-gradient(90deg,${T.red},${T.redBrt})`, borderRadius:3, padding:"3px 9px", fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:"#050508", fontWeight:900, letterSpacing:2, boxShadow:`0 0 10px rgba(20,241,149,.2)` }}>VALIDATOR</div>
          <div style={{ position:"absolute", top:12, left:12, background:"rgba(0,0,0,.6)", border:`1px solid rgba(255,255,255,.08)`, borderRadius:3, padding:"3px 9px", fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:T.linen }}>#SOL-01</div>
        </div>
        <div style={{ padding:"14px 16px 16px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:12, borderBottom:`0.5px solid rgba(255,255,255,.08)`, paddingBottom:10 }}>
            <span style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:13, fontWeight:900 }}>NITHIN SUREDDY</span>
            <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:8 }}>nithinsureddy.sol</span>
          </div>
          {traits.map(t => (
            <div key={t.k} style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
              <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:9, letterSpacing:1 }}>{t.k}</span>
              <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:t.vc }}>{t.v}</span>
            </div>
          ))}
          <div style={{ borderTop:`0.5px solid rgba(255,255,255,.08)`, marginTop:10, paddingTop:10, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:8, letterSpacing:1 }}>COLLECTION</span>
            <span style={{ fontFamily:"'Orbitron',sans-serif", color:T.redBrt, fontSize:9, fontWeight:900 }}>SOL-CADET V1</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   HERO
───────────────────────────────────────────── */
function Hero() {
  const [showCursor, setShowCursor] = useState(true);
  useEffect(() => {
    const iv = setInterval(() => setShowCursor(p=>!p), 600);
    return () => clearInterval(iv);
  }, []);

  const stats = [
    { v:"1+",  l:"Years Experience" },
    { v:"14+", l:"Projects Shipped"  },
    { v:"10+", l:"Smart Contracts"   },
    { v:"4",   l:"Chains Deployed"   },
  ];

  return (
    <section style={{ minHeight:"100vh", position:"relative", display:"flex", alignItems:"center", justifyContent:"center", padding:"100px 28px 80px", overflow:"hidden" }}>
      <HexCanvas/>
      <div style={{ position:"absolute", inset:0, zIndex:1, background:`radial-gradient(ellipse at center, transparent 40%, rgba(5,5,8,.65) 100%)`, pointerEvents:"none" }}/>

      <div style={{ maxWidth:1100, width:"100%", display:"flex", gap:80, alignItems:"center", justifyContent:"center", flexWrap:"wrap", position:"relative", zIndex:2 }}>
        <div style={{ flex:"1 1 420px", maxWidth:560 }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:`rgba(20,241,149,.08)`, border:`1px solid rgba(20,241,149,.25)`, borderRadius:20, padding:"5px 14px", marginBottom:28, animation:"fadeIn .8s ease-out" }}>
            <div style={{ width:7, height:7, borderRadius:"50%", background:"#14F195", boxShadow:"0 0 6px #14F195" }}/>
            <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.linen, fontSize:10, letterSpacing:2 }}>AVAILABLE FOR HIRE</span>
          </div>

          <div style={{ animation:"fadeUp .9s ease-out both" }}>
            <h1 style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"clamp(32px,5.5vw,66px)", fontWeight:900, lineHeight:1.08, color:T.linenLt, letterSpacing:1, marginBottom:6 }}>The Developer</h1>
            <h1 style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"clamp(32px,5.5vw,66px)", fontWeight:900, lineHeight:1.08, color:T.redBrt, letterSpacing:1, marginBottom:6 }}>You've Been</h1>
            <h1 style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"clamp(32px,5.5vw,66px)", fontWeight:900, lineHeight:1.08, color:T.linenLt, letterSpacing:1, marginBottom:22 }}>Searching For.</h1>
          </div>

          <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:13, color:T.redBrt, letterSpacing:2, marginBottom:24, overflow:"hidden", whiteSpace:"nowrap", animation:"fadeIn 1.2s ease-out both" }}>
            FULLSTACK · BLOCKCHAIN · WEB3 ENGINEER
            <span style={{ color:T.redBrt, opacity: showCursor ? 1 : 0 }}>█</span>
          </div>

          <p style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:15, lineHeight:1.8, color:T.linenDk, marginBottom:36, animation:"fadeUp 1s ease-out .2s both" }}>
            Hi, I'm <em style={{ color:T.red, fontStyle:"normal", fontWeight:700 }}>Nithin Sureddy</em> — a fullstack and blockchain developer
            building decentralized applications, DeFi protocols, and village-tech platforms
            that solve real-world problems.
            <em style={{ color:T.redBrt, fontStyle:"normal" }}> Not just code — impact.</em>
          </p>

          <div style={{ display:"flex", gap:14, flexWrap:"wrap", animation:"fadeUp 1s ease-out .35s both" }}>
            <Link to="/create-project" className="btn-primary">✦ Start a Project</Link>
            <a href="#projects" className="btn-ghost" onClick={e=>{ e.preventDefault(); document.getElementById("projects")?.scrollIntoView({behavior:"smooth"}); }}>
              View Projects
            </a>
          </div>

          <div style={{ display:"flex", gap:32, marginTop:44, flexWrap:"wrap", borderTop:`0.5px solid rgba(255,255,255,.08)`, paddingTop:28, animation:"fadeUp 1s ease-out .5s both" }}>
            {stats.map(s => (
              <div key={s.l}>
                <div style={{ fontFamily:"'Orbitron',sans-serif", color:T.redBrt, fontSize:26, fontWeight:900, lineHeight:1 }}>{s.v}</div>
                <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginTop:4 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ animation:"fadeIn 1.2s ease-out .4s both" }}>
          <NFTIdentityCard/>
          <div style={{ marginTop:16, textAlign:"center" }}>
            <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:T.muted, letterSpacing:2 }}>SOLANA MAINNET · EPOCH #582</div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   STACK TICKER
───────────────────────────────────────────── */
function StackTicker() {
  const items = [
    "Solidity","Rust","React.js","Next.js","Node.js","Ethers.js","web3.js",
    "Anchor","Solana","JavaScript","IPFS","GraphQL","PostgreSQL",
    "Docker","Chainlink","Wagmi","Hardhat","Foundry","MongoDB","LiteSVM",
  ];
  const doubled = [...items, ...items];
  return (
    <div style={{ background:T.navy, borderTop:`1px solid rgba(255,255,255,.08)`, borderBottom:`1px solid rgba(255,255,255,.08)`, padding:"14px 0", overflow:"hidden" }}>
      <div style={{ display:"flex", gap:0, animation:"tickerScroll 30s linear infinite", whiteSpace:"nowrap", width:"max-content" }}>
        {doubled.map((item, i) => (
          <span key={i} style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:11, color:T.muted, letterSpacing:2, padding:"0 24px", borderRight:`1px solid rgba(255,255,255,.05)` }}>
            {i % items.length === 0 ? <span style={{ color:T.redBrt, marginRight:8 }}>◆</span> : null}
            {item}
          </span>
        ))}
      </div>
      <style>{`@keyframes tickerScroll { from{transform:translateX(0)} to{transform:translateX(-50%)} }`}</style>
    </div>
  );
}

/* ─────────────────────────────────────────────
   WHY HIRE ME
───────────────────────────────────────────── */
function WhyMe() {
  const reasons = [
    { icon:"◈", title:"End-to-End Ownership",      desc:"From smart contract architecture to pixel-perfect UI — I own the full stack. No handoffs, no gaps, no excuses." },
    { icon:"◎", title:"Security-First Contracts",   desc:"Every contract is written with OpenZeppelin standards, reentrancy guards, and tested with Hardhat + Foundry before mainnet." },
    { icon:"◆", title:"Fast, Transparent Delivery", desc:"Weekly milestone updates, clean git history, and documented code. You always know where your project stands." },
    { icon:"◉", title:"Multi-Chain Experience",     desc:"Ethereum, Solana, Polygon, BSC — I've shipped on all of them. Cross-chain bridges and Anchor programs included." },
    { icon:"◇", title:"Village-Tech Expertise",     desc:"I build for Bharat. Low-bandwidth, multilingual, offline-first apps that actually work in India's rural communities." },
    { icon:"◈", title:"Post-Launch Support",        desc:"I don't disappear after delivery. Bug fixes, upgrades, and gas optimizations — I'm your long-term tech partner." },
  ];

  return (
    <section id="why-hire-me" style={{ padding:"90px 28px", background:`linear-gradient(180deg,${T.navy} 0%,${T.navyMid} 100%)`, position:"relative" }}>
      <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,rgba(20,241,149,.15),transparent)` }}/>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <SectionLabel tag="WHY CLIENTS CHOOSE ME" title="WHY HIRE ME" subtitle="Six reasons my clients come back — and refer others."/>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(310px,1fr))", gap:16 }}>
          {reasons.map((r, i) => (
            <div key={i} className="service-card">
              <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:22, color:T.redBrt, marginBottom:14 }}>{r.icon}</div>
              <h3 style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:16, fontWeight:900, marginBottom:10 }}>{r.title}</h3>
              <p style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:14, lineHeight:1.7 }}>{r.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   RESUME SECTION
───────────────────────────────────────────── */
function ResumeSection() {
  const [open, setOpen] = useState(false);

  const r = {
    label: "Unified Web3 & Fullstack Resume",
    sub: "Solidity · Rust · Anchor · React · Node.js · Express · MongoDB · Convex",
    icon: "⚡",
    file: "/resume.pdf",
    accent: T.redBrt,
    tag: "CURRICULUM VITAE",
  };

  return (
    <>
      <section id="resume" style={{ padding:"80px 28px", background:T.navyMid, position:"relative" }}>
        <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,rgba(20,241,149,.15),transparent)` }}/>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <SectionLabel tag="MY RESUME" title="DOWNLOAD CV" subtitle="Unified blockchain and full-stack developer profile."/>
          <div style={{ maxWidth:600, margin:"0 auto" }}>
            <div style={{
              background:T.navy, border:`1px solid rgba(255,255,255,.08)`,
              borderRadius:12, padding:"36px 32px",
              transition:"all .25s", position:"relative", overflow:"hidden",
              boxShadow:"0 10px 30px rgba(0,0,0,.3)",
            }}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor="rgba(20,241,149,.35)"; e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow="0 16px 40px rgba(153,69,253,.08)"; }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor="rgba(255,255,255,.08)"; e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="0 10px 30px rgba(0,0,0,.3)"; }}
            >
              <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:`linear-gradient(90deg,${T.red},${T.redBrt},transparent)` }}/>
              <div style={{ display:"inline-flex", alignItems:"center", gap:7, background:`rgba(255,255,255,.04)`, border:`1px solid rgba(255,255,255,.08)`, borderRadius:20, padding:"4px 14px", marginBottom:18 }}>
                <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2 }}>{r.tag}</span>
              </div>
              <div style={{ fontFamily:"'Orbitron',sans-serif", fontWeight:900, fontSize:26, color:r.accent, marginBottom:12 }}>{r.icon}</div>
              <h3 style={{ fontFamily:"'Orbitron',sans-serif", color:T.linen, fontSize:19, fontWeight:900, marginBottom:8 }}>{r.label}</h3>
              <p style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:13, lineHeight:1.6, marginBottom:26 }}>{r.sub}</p>
              
              <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
                <button onClick={() => setOpen(true)} style={{
                  background:`rgba(255,255,255,.04)`, border:`1px solid rgba(255,255,255,.15)`,
                  borderRadius:4, padding:"10px 22px",
                  fontFamily:"'Orbitron',sans-serif", fontSize:11, color:T.linen, letterSpacing:1.5,
                  cursor:"pointer", transition:"all .2s", fontWeight:700,
                }}
                  onMouseEnter={e=>{ e.currentTarget.style.background=`rgba(255,255,255,.08)`; }}
                  onMouseLeave={e=>{ e.currentTarget.style.background=`rgba(255,255,255,.04)`; }}
                >
                  VIEW RESUME PDF
                </button>
                <a href={r.file} download style={{
                  background:`rgba(20,241,149,.08)`, border:`1px solid rgba(20,241,149,.25)`,
                  borderRadius:4, padding:"10px 22px",
                  fontFamily:"'Orbitron',sans-serif", fontSize:11, color:T.redBrt, letterSpacing:1.5,
                  cursor:"pointer", transition:"all .2s", textDecoration:"none",
                  display:"inline-flex", alignItems:"center", gap:6, fontWeight:700,
                }}
                  onMouseEnter={e=>{ e.currentTarget.style.background=`rgba(20,241,149,.15)`; }}
                  onMouseLeave={e=>{ e.currentTarget.style.background=`rgba(20,241,149,.08)`; }}
                >
                  ↓ DOWNLOAD CV
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PDF Modal */}
      {open && (
        <div style={{
          position:"fixed", inset:0, zIndex:9999,
          background:"rgba(5,5,8,.65)", backdropFilter:"blur(8px)",
          display:"flex", alignItems:"center", justifyContent:"center",
          padding:"20px",
        }} onClick={() => setOpen(false)}>
          <div style={{
            background:T.navyMid, border:`1px solid rgba(255,255,255,.08)`,
            borderRadius:12, overflow:"hidden",
            width:"min(900px,95vw)", height:"90vh",
            display:"flex", flexDirection:"column",
            boxShadow:"0 30px 80px rgba(0,0,0,.6)",
          }} onClick={e => e.stopPropagation()}>
            {/* Modal header */}
            <div style={{
              padding:"14px 20px", borderBottom:`1px solid rgba(255,255,255,.08)`,
              display:"flex", alignItems:"center", justifyContent:"space-between",
              background:T.navy, flexShrink:0,
            }}>
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <span style={{ fontFamily:"'Orbitron',sans-serif", color:r.accent, fontSize:16 }}>{r.icon}</span>
                <span style={{ fontFamily:"'Orbitron',sans-serif", color:T.linen, fontSize:13, letterSpacing:1, fontWeight:700 }}>{r.label}</span>
              </div>
              <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                <a href={r.file} download style={{
                  fontFamily:"'Orbitron',sans-serif", fontSize:10, color:T.redBrt,
                  textDecoration:"none", letterSpacing:1, padding:"6px 14px",
                  border:`1px solid rgba(20,241,149,.25)`, borderRadius:3,
                  transition:"all .2s", fontWeight:700,
                }}>↓ Download</a>
                <button onClick={() => setOpen(false)} style={{
                  background:"none", border:"none", cursor:"pointer",
                  color:T.muted, fontSize:22, lineHeight:1, padding:"2px 6px",
                  transition:"color .2s",
                }}
                  onMouseEnter={e=>e.currentTarget.style.color=T.linen}
                  onMouseLeave={e=>e.currentTarget.style.color=T.muted}
                >✕</button>
              </div>
            </div>
            {/* PDF iframe */}
            <iframe
              src={`${r.file}#toolbar=1`}
              title={r.label}
              style={{ flex:1, border:"none", width:"100%", background:"#fff" }}
            />
          </div>
        </div>
      )}
    </>
  );
}

/* ─────────────────────────────────────────────
   EDUCATION
───────────────────────────────────────────── */
function Education() {
  const edu = [
    {
      degree: "B.Tech — Computer Science Engineering",
      spec: "Blockchain Specialization",
      school: "Bennett University",
      location: "Greater Noida, UP",
      period: "Aug 2023 – May 2027",
      grade: "CGPA: 8.65",
      gradeColor: T.gold,
      status: "ONGOING",
      icon: "◉",
      highlight: true,
      courses: ["Blockchain Dev","Smart Contracts","Data Structures","Cloud Computing","DBMS","Operating Systems"],
    },
    {
      degree: "Intermediate (PCM)",
      spec: "Science Stream",
      school: "SR Sri Gayatri Junior College",
      location: "Hyderabad",
      period: "Aug 2021 – May 2023",
      grade: "97.8%",
      gradeColor: T.redGlow,
      status: "COMPLETED",
      icon: "◈",
      highlight: false,
      courses: ["Physics","Chemistry","Mathematics"],
    },
  ];

  const certs = [
    { title:"Java & Python", issuer:"Udemy", year:"2023", icon:"◆" },
    { title:"Data Structures & Algorithms", issuer:"Apna College", year:"2024", icon:"◆" },
    { title:"Web Development Bootcamp", issuer:"Apna College", year:"2024", icon:"◆" },
    { title:"Blockchain Development", issuer:"Harkirat · 100xDevs", year:"2025", icon:"◆" },
  ];

  return (
    <section id="education" style={{ padding:"90px 28px", background:T.navy, position:"relative" }}>
      <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,rgba(20,241,149,.15),transparent)` }}/>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <SectionLabel tag="ACADEMIC BACKGROUND" title="EDUCATION" subtitle="Built on a strong foundation — from algorithms to blockchains."/>

        {/* Education cards */}
        <div style={{ display:"flex", flexDirection:"column", gap:20, marginBottom:52 }}>
          {edu.map((e, i) => (
            <div key={i} style={{
              background:T.navyMid,
              border:`1px solid ${e.highlight ? "rgba(20,241,149,.25)" : "rgba(255,255,255,.08)"}`,
              borderRadius:12, padding:"32px 36px", position:"relative", overflow:"hidden",
              transition:"border-color .25s",
            }}
              onMouseEnter={el=>el.currentTarget.style.borderColor=e.highlight?"rgba(20,241,149,.45)":"rgba(255,255,255,.18)"}
              onMouseLeave={el=>el.currentTarget.style.borderColor=e.highlight?"rgba(20,241,149,.25)":"rgba(255,255,255,.08)"}
            >
              <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,${e.highlight?T.redBrt:T.red}88,transparent)` }}/>
              {/* Corner ornament */}
              <div style={{ position:"absolute", top:14, right:18, fontFamily:"'Orbitron',sans-serif", color:T.red, fontSize:13, opacity:.25 }}>◆</div>

              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:16, marginBottom:20 }}>
                <div style={{ flex:"1 1 300px" }}>
                  {/* Status badge */}
                  <div style={{ display:"inline-flex", alignItems:"center", gap:7, background:`rgba(255,255,255,.03)`, border:`1px solid ${e.highlight?"rgba(20,241,149,.25)":"rgba(255,255,255,.08)"}`, borderRadius:20, padding:"3px 12px", marginBottom:14 }}>
                    {e.status === "ONGOING" && <div style={{ width:6, height:6, borderRadius:"50%", background:"#14F195", boxShadow:"0 0 6px #14F195" }}/>}
                    <span style={{ fontFamily:"'Share Tech Mono',monospace", color:e.status==="ONGOING"?"#14F195":T.muted, fontSize:9, letterSpacing:2 }}>{e.status}</span>
                  </div>

                  <h3 style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:20, fontWeight:900, marginBottom:4 }}>{e.degree}</h3>
                  <p style={{ fontFamily:"'Share Tech Mono',monospace", color:e.highlight?T.redBrt:T.muted, fontSize:14, marginBottom:8 }}>{e.spec}</p>
                  <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                    <span style={{ fontFamily:"'Orbitron',sans-serif", color:T.linen, fontSize:14, fontWeight:700 }}>{e.school}</span>
                    <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:10 }}>·</span>
                    <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:10, letterSpacing:1 }}>{e.location}</span>
                  </div>
                </div>

                <div style={{ textAlign:"right", flexShrink:0 }}>
                  <div style={{ fontFamily:"'Orbitron',sans-serif", color:e.gradeColor, fontSize:22, fontWeight:900, marginBottom:4 }}>{e.grade}</div>
                  <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:10, letterSpacing:1 }}>{e.period}</div>
                </div>
              </div>

              {/* Courses */}
              <div>
                <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginBottom:10 }}>KEY AREAS</div>
                <div style={{ display:"flex", gap:7, flexWrap:"wrap" }}>
                  {e.courses.map(c => (
                    <span key={c} style={{ background:`rgba(255,255,255,.03)`, border:`1px solid rgba(255,255,255,.06)`, borderRadius:3, padding:"3px 10px", fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:T.muted, letterSpacing:.5 }}>{c}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Certifications */}
        <div>
          <div style={{ textAlign:"center", marginBottom:28 }}>
            <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:4, color:T.redBrt, marginBottom:10, opacity:.8 }}>// CERTIFICATIONS</div>
            <OrnamentDivider/>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(230px,1fr))", gap:14 }}>
            {certs.map((c, i) => (
              <div key={i} style={{
                background:T.navyMid, border:`1px solid rgba(255,255,255,.07)`,
                borderRadius:8, padding:"18px 20px",
                display:"flex", alignItems:"flex-start", gap:14,
                transition:"all .25s",
              }}
                onMouseEnter={e=>{ e.currentTarget.style.borderColor="rgba(20,241,149,.25)"; e.currentTarget.style.transform="translateY(-3px)"; }}
                onMouseLeave={e=>{ e.currentTarget.style.borderColor="rgba(255,255,255,.07)"; e.currentTarget.style.transform="translateY(0)"; }}
              >
                <span style={{ fontFamily:"'Orbitron',sans-serif", color:T.red, fontSize:16, opacity:.7, flexShrink:0, marginTop:2 }}>{c.icon}</span>
                <div>
                  <div style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:14, fontWeight:900, marginBottom:4 }}>{c.title}</div>
                  <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:9, letterSpacing:1, marginBottom:2 }}>{c.issuer}</div>
                  <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.redBrt, fontSize:9, letterSpacing:1 }}>{c.year}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   EXPERIENCE  ← NEW SECTION
───────────────────────────────────────────── */
function Experience() {
  const jobs = [
    {
      company: "Nivix Pay",
      role: "Lead Full-Stack Web3 Developer",
      period: "June 2026 – Present",
      type: "Remote",
      tag: "LEAD ROLE",
      summary: "Leading backend integration and Solana smart contract execution for real-time Web3 platform transactions.",
      details: [
        "Designed and compiled a Rust Anchor program for a decentralized registry anchoring patient Merkle roots and doctor access delegations on Solana, with gas-efficient account closing to let users reclaim rent (SOL) directly to their wallets.",
        "Built a custom Merkle tree engine (merkle.ts/merkle.js) hashing patient medical files and prescriptions into a single 32-byte hash, ensuring zero PHI is ever exposed on-chain.",
        "Integrated @solana/wallet-adapter for wallet authentication and built wallet-linking endpoints to lock user DIDs to Solana public keys.",
        "Connected an Express/Node.js backend to Convex cloud mutations for real-time database sync, leading Devnet deployment and live Phantom wallet signing."
      ],
      tech: ["Solana", "Rust", "Anchor", "React", "Node.js", "Express.js", "Convex", "Wallet Adapter"]
    },
    {
      company: "ManoRekha Tech Innovations Pvt. Ltd.",
      role: "Blockchain Developer Intern",
      period: "Feb. 2026 – May 2026",
      type: "Remote",
      tag: "INTERNSHIP",
      summary: "Assisted in designing and implementing smart contracts and decentralized applications (dApps).",
      details: [
        "Developed and tested smart contracts using blockchain development frameworks.",
        "Worked hands-on with blockchain networks, wallets, and tokens; collaborated with the team on blockchain use cases, code reviews, and technical documentation."
      ],
      tech: ["Solidity", "Hardhat", "React", "Web3.js", "Ethereum", "IPFS", "PostgreSQL"]
    }
  ];

  return (
    <section id="experience" style={{ padding:"90px 28px", background:T.navy, position:"relative" }}>
      <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,rgba(20,241,149,.15),transparent)` }}/>

      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <SectionLabel
          tag="WORK EXPERIENCE"
          title="EXPERIENCE TIMELINE"
          subtitle="Real-world production shipments on Solana, Ethereum, and full-stack backends."
        />

        <div style={{ display:"flex", flexDirection:"column", gap:40 }}>
          {jobs.map((j, idx) => (
            <div key={idx} style={{
              background:T.navyMid,
              border:`1px solid rgba(255,255,255,.08)`,
              borderRadius:12,
              padding:"36px 40px",
              position:"relative",
              overflow:"hidden",
              transition:"all .25s",
              boxShadow:"0 10px 30px rgba(0,0,0,.3)",
            }}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor="rgba(20,241,149,.35)"; e.currentTarget.style.transform="translateY(-3px)"; e.currentTarget.style.boxShadow="0 15px 40px rgba(153,69,253,.08)"; }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor="rgba(255,255,255,.08)"; e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="0 10px 30px rgba(0,0,0,.3)"; }}
            >
              <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,${T.red},${T.redBrt},transparent)` }}/>

              {/* Corner ornaments */}
              {[["top:12px","left:16px"],["top:12px","right:16px"]].map(([t,l],i) => (
                <div key={i} style={{
                  position:"absolute", [t.split(":")[0]]:t.split(":")[1], [l.split(":")[0]]:l.split(":")[1],
                  fontFamily:"'Orbitron',sans-serif", color:T.red, fontSize:14, opacity:.3,
                }}>◆</div>
              ))}

              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:20, marginBottom:28 }}>
                <div>
                  <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:`rgba(255,255,255,.03)`, border:`1px solid rgba(255,255,255,.08)`, borderRadius:20, padding:"4px 14px", marginBottom:14 }}>
                    <div style={{ width:6, height:6, borderRadius:"50%", background:T.redBrt }}/>
                    <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.redBrt, fontSize:9, letterSpacing:2 }}>{j.tag}</span>
                  </div>

                  <h3 style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:22, fontWeight:900, marginBottom:6 }}>
                    {j.company}
                  </h3>
                  <p style={{ fontFamily:"'Share Tech Mono',monospace", color:T.redBrt, fontSize:15, fontWeight:700 }}>
                    {j.role}
                  </p>
                </div>

                <div style={{ textAlign:"right", flexShrink:0 }}>
                  <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.linen, fontSize:13, letterSpacing:1, marginBottom:4 }}>{j.period}</div>
                  <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:11 }}>{j.type}</div>
                </div>
              </div>

              {/* Summary */}
              <p style={{ fontFamily:"'Share Tech Mono',monospace", color:T.linen, fontSize:15, lineHeight:1.8, marginBottom:20, borderLeft:`2px solid rgba(20,241,149,.35)`, paddingLeft:20 }}>
                {j.summary}
              </p>

              {/* Bulleted details */}
              <ul style={{ paddingLeft:24, marginBottom:28, display:"flex", flexDirection:"column", gap:10 }}>
                {j.details.map((d, i) => (
                  <li key={i} style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:14, lineHeight:1.6, listStyleType:"square" }}>
                    {d}
                  </li>
                ))}
              </ul>

              {/* Tech used */}
              <div>
                <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginBottom:12 }}>TECH USED</div>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  {j.tech.map(t => (
                    <span key={t} style={{
                      background:`rgba(255,255,255,.03)`,
                      border:`1px solid rgba(255,255,255,.07)`,
                      borderRadius:3, padding:"4px 10px",
                      fontFamily:"'Share Tech Mono',monospace",
                      fontSize:10, color:T.muted,
                      transition:"border-color .2s, color .2s",
                    }}
                      onMouseEnter={e=>{ e.currentTarget.style.borderColor=`rgba(20,241,149,.35)`; e.currentTarget.style.color=T.redBrt; }}
                      onMouseLeave={e=>{ e.currentTarget.style.borderColor="rgba(255,255,255,.07)"; e.currentTarget.style.color=T.muted; }}
                    >{t}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   PROJECTS
───────────────────────────────────────────── */
function Projects() {
  const [tab, setTab] = useState("web3");

  const web3Projects = [
    { title:"SOUL-SIGHT", chain:"Solana", tag:"DeFi", desc:"A decentralized prediction market for international T20 and ODI cricket matches. Users stake on match/in-game outcomes with on-chain settlement, Anchor/Rust smart contracts, and oracle-driven live match feed.", tags:["Rust","Anchor","React","Node.js"] },
    { title:"Decentralized Crowdfunding", chain:"Ethereum", tag:"DeFi", desc:"A transparent on-chain crowdfunding platform where backers retain control. Smart contracts hold funds in escrow and auto-release on milestone completion.", tags:["Solidity","React","Ethers.js","Hardhat"] },
    { title:"Solana Token Launchpad", chain:"Solana", tag:"DeFi", desc:"An IDO launchpad on Solana with whitelisting, vesting schedules, SPL token creation, and a real-time allocation dashboard.", tags:["Rust","Anchor","React","Web3.js"] },
    { title:"Ethereum Wallet", chain:"Ethereum", tag:"Wallet", desc:"A non-custodial Ethereum wallet with HD key derivation, ERC-20 token management, gas estimation, and transaction history.", tags:["Ethers.js","React","BIP-39","TypeScript"] },
    { title:"BonkBot", chain:"Solana", tag:"Trading Bot", desc:"An automated Solana trading bot that executes swaps on Raydium and Jupiter, monitors price targets, and sends Telegram alerts.", tags:["Rust","Solana","Jupiter API","Raydium"] },
    { title:"Crypto Arbitrage Monitor", chain:"Multi-chain", tag:"DeFi Tool", desc:"Real-time arbitrage scanner across Uniswap, SushiSwap, and PancakeSwap. Detects price gaps and calculates after-gas profit margins.", tags:["Node.js","Ethers.js","WebSockets","MongoDB"] },
    { title:"Decentralized Exchange (DEX)", chain:"Ethereum", tag:"DeFi", desc:"An AMM-based DEX with liquidity pools, swap routing, LP token staking, and a responsive trading interface.", tags:["Solidity","React","Uniswap V2","Hardhat"] },
    { title:"Lending & Borrowing Protocol", chain:"Solana", tag:"DeFi", desc:"Solana-native lending protocol with collateral-based borrowing, dynamic interest rates, and liquidation mechanics built with Anchor.", tags:["Rust","Anchor","Solana","React"] },
    { title:"NFT Marketplace", chain:"Polygon", tag:"NFT", desc:"Full NFT marketplace with lazy minting, royalty splits, auction mechanics, IPFS metadata storage, and a polished storefront.", tags:["Solidity","Next.js","IPFS","Polygon"] },
    { title:"Token Vesting (Solana)", chain:"Solana", tag:"Tokenomics", desc:"On-chain vesting contract for team tokens and investors. Cliff periods, linear unlock schedules, and a dashboard to track allocations.", tags:["Rust","Anchor","SPL Token","React"] },
    { title:"Decentralized Voting System", chain:"Ethereum", tag:"DAO / Governance", desc:"Tamper-proof on-chain voting with ERC-20 governance tokens, proposal creation, quorum enforcement, and time-locked execution.", tags:["Solidity","React","OpenZeppelin","Ethers.js"] },
  ];

  const fullstackProjects = [
    { title:"SOS — Emergency Response Coordinator", tag:"Civic Tech", desc:"A community-driven emergency alert and rescue coordination platform. Connects residents in distress directly with nearby volunteers, ASHA workers, and medical staff via real-time GPS tracking and socket notifications.", tags:["React","Node.js","Express","Socket.io","MongoDB"] },
    { title:"Shopify — Village Grocery", tag:"E-Commerce", desc:"A hyperlocal grocery platform built for village communities. Farmers and local vendors list produce; residents order for same-day pickup. Supports low-bandwidth networks.", tags:["React","Node.js","MongoDB","Razorpay"] },
    { title:"Doctor Booking — Village Health", tag:"Healthcare", desc:"A doctor appointment platform connecting village residents to local general practitioners and specialists. Supports offline booking fallback for low-connectivity areas.", tags:["React","Express","PostgreSQL","SMS API"] },
    { title:"MyPanchayat", tag:"Civic Tech", desc:"A digital panchayat portal for filing grievances, tracking local schemes, viewing land records, and communicating with village officials — all in one place.", tags:["Next.js","Node.js","PostgreSQL","i18n"] },
    { title:"VilSev — Village Services Hub", tag:"Super App", desc:"An all-in-one super app that aggregates every village service: grocery, health, civic, utilities, and government schemes. One app, entire village.", tags:["React Native","Node.js","MongoDB","Firebase"] },
  ];

  const activeList = tab === "web3" ? web3Projects : fullstackProjects;

  return (
    <section id="projects" style={{ padding:"90px 28px", background:T.navyLt, position:"relative" }}>
      <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,rgba(20,241,149,.15),transparent)` }}/>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <SectionLabel tag="WHAT I'VE BUILT" title="PROJECTS" subtitle="Real work shipped across blockchain protocols and village-tech platforms."/>

        <div style={{ display:"flex", gap:10, justifyContent:"center", marginBottom:40 }}>
          {[{ id:"web3", label:"Web3 & Blockchain" },{ id:"fullstack", label:"Fullstack" }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              background: tab===t.id ? `rgba(20,241,149,.15)` : "none",
              border: `1px solid ${tab===t.id ? "rgba(20,241,149,.5)" : "rgba(255,255,255,.08)"}`,
              borderRadius:20, padding:"8px 22px",
              fontFamily:"'Orbitron',sans-serif", fontSize:11, letterSpacing:2,
              color: tab===t.id ? T.linen : T.muted,
              cursor:"pointer", transition:"all .2s",
            }}>{t.label}</button>
          ))}
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(310px,1fr))", gap:16 }}>
          {activeList.map((p, i) => (
            <div key={i} className="proj-card">
              <div style={{ height:2, background:`linear-gradient(90deg,${T.redBrt}66,transparent)`, marginBottom:16, borderRadius:2 }}/>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
                <span style={{ background:`rgba(20,241,149,.12)`, border:`1px solid rgba(20,241,149,.25)`, borderRadius:3, padding:"3px 10px", fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:T.redBrt, letterSpacing:1 }}>{p.tag.toUpperCase()}</span>
                {p.chain && <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:T.red, letterSpacing:1 }}>{p.chain}</span>}
              </div>
              <h3 style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:16, fontWeight:900, marginBottom:10 }}>{p.title}</h3>
              <p style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:14, lineHeight:1.7, marginBottom:16 }}>{p.desc}</p>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                {p.tags.map(t => <span key={t} className="tag-pill">{t}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   SERVICES
───────────────────────────────────────────── */
function Services() {
  const services = [
    { num:"01", title:"Smart Contract Development", tag:"Blockchain",  desc:"Custom Solidity / Rust contracts — ERC-20/721/1155, DeFi vaults, staking, governance, Anchor programs. Audited and gas-optimized.", tags:["Solidity","Rust","Hardhat","Anchor","OpenZeppelin"] },
    { num:"02", title:"Full-Stack DApp", tag:"Fullstack + Web3",  desc:"Complete dApp — React/Next.js frontend, Node.js backend, smart contract integration, wallet connection, and CI/CD pipeline.", tags:["React","Node.js","Ethers.js","PostgreSQL"] },
    { num:"03", title:"NFT Platform & Marketplace", tag:"NFT",  desc:"NFT collections, lazy minting, royalties, IPFS metadata, auction mechanics, and a polished storefront on Ethereum or Polygon.", tags:["ERC-721","IPFS","Next.js","Polygon"] },
    { num:"04", title:"DeFi Protocol Design", tag:"DeFi",  desc:"AMMs, yield aggregators, lending protocols, IDO launchpads on Ethereum or Solana — with tokenomics review and security hardening.", tags:["DeFi","Uniswap V3","Chainlink","Anchor"] },
    { num:"05", title:"Solana Development", tag:"Solana",  desc:"SPL tokens, Anchor programs, token launchpads, vesting contracts, DEX integrations with Jupiter and Raydium.", tags:["Rust","Anchor","SPL","Jupiter","Raydium"] },
    { num:"06", title:"Village-Tech Platforms", tag:"Fullstack",  desc:"Hyperlocal apps for rural India — grocery, health, civic, and governance platforms designed for low-bandwidth, multilingual users.", tags:["React Native","Node.js","i18n","SMS API"] },
  ];

  return (
    <section id="services" style={{ padding:"90px 28px", background:T.navyLt, position:"relative" }}>
      <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,rgba(20,241,149,.15),transparent)` }}/>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <SectionLabel tag="WHAT I BUILD" title="SERVICES" subtitle="Every service is a commitment — not just a deliverable."/>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))", gap:18 }}>
          {services.map((s, i) => (
            <div key={i} className="proof-card" style={{ position:"relative" }}>
              <div style={{ position:"absolute", top:16, right:20, fontFamily:"'Orbitron',sans-serif", fontSize:40, fontWeight:900, color:`rgba(255,255,255,.03)`, lineHeight:1, userSelect:"none" }}>{s.num}</div>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
                <span style={{ background:`rgba(20,241,149,.12)`, border:`1px solid rgba(20,241,149,.25)`, borderRadius:3, padding:"3px 10px", fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:T.redBrt, letterSpacing:1 }}>{s.tag.toUpperCase()}</span>
              </div>
              <h3 style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:17, fontWeight:900, marginBottom:10 }}>{s.title}</h3>
              <p style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:14, lineHeight:1.7, marginBottom:16 }}>{s.desc}</p>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:18 }}>
                {s.tags.map(t => <span key={t} className="tag-pill">{t}</span>)}
              </div>
              <div style={{ borderTop:`0.5px solid rgba(255,255,255,.08)`, paddingTop:14, display:"flex", justifyContent:"flex-end", alignItems:"center" }}>
                <Link to="/create-project" style={{ fontFamily:"'Orbitron',sans-serif", fontSize:11, color:T.redBrt, textDecoration:"none", letterSpacing:1.5, fontWeight:900, transition:"color .2s" }}
                  onMouseEnter={e=>e.currentTarget.style.color=T.red}
                  onMouseLeave={e=>e.currentTarget.style.color=T.redBrt}>
                  HIRE ME →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   TESTIMONIALS
───────────────────────────────────────────── */
function Testimonials() {
  const reviews = [
    { name:"Sahith", role:"NivixPay CEO", quote:"did multiple projects together, participated multiple hackathons and we were the best amoung the class.", chain:"Ethereum" },
    { name:"Akashy Kurhekar", role:"Manorekha.pvt Ltd", quote:" Not just a developer — a true partner. Caught architecture issues before they became expensive, and always communicated clearly. Rare to find this level of ownership.", chain:"Web3" },
  ];

  return (
    <section style={{ padding:"90px 28px", background:T.navy }}>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <SectionLabel tag="CLIENT VOICES" title="TESTIMONIALS" subtitle="Words from founders and communities I've built with."/>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:18 }}>
          {reviews.map((r, i) => (
            <div key={i} style={{ background:T.navyMid, border:`1px solid rgba(255,255,255,.08)`, borderRadius:6, padding:"28px 24px", position:"relative" }}>
              <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:64, color:T.redBrt, opacity:.2, lineHeight:.7, marginBottom:12, userSelect:"none" }}>"</div>
              <p style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:14, lineHeight:1.75, marginBottom:20 }}>{r.quote}</p>
              <div style={{ borderTop:`0.5px solid rgba(255,255,255,.08)`, paddingTop:14, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                <div>
                  <div style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:13, fontWeight:900 }}>{r.name}</div>
                  <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:9, letterSpacing:1, marginTop:3 }}>{r.role}</div>
                </div>
                <span style={{ background:`rgba(20,241,149,.12)`, border:`1px solid rgba(20,241,149,.25)`, borderRadius:3, padding:"3px 9px", fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:T.redBrt, letterSpacing:1 }}>{r.chain}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   FINAL CTA
───────────────────────────────────────────── */
function FinalCTA() {
  const navigate = useNavigate();

  const handleContactClick = () => {
    const token = localStorage.getItem("clientToken");
    if (!token) {
      navigate("/login?action=chat");
    } else {
      navigate("/dashboard", { state: { autoChat: true } });
    }
  };

  return (
    <section style={{ padding:"100px 28px", background:`linear-gradient(160deg,${T.navyMid},${T.navy})`, position:"relative", overflow:"hidden", borderTop:`1px solid rgba(255,255,255,.08)` }}>
      <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", width:600, height:600, borderRadius:"50%", background:`radial-gradient(circle,rgba(20,241,149,.06) 0%,transparent 70%)`, pointerEvents:"none" }}/>

      <div style={{ maxWidth:680, margin:"0 auto", textAlign:"center", position:"relative", zIndex:1 }}>
        <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:T.redBrt, letterSpacing:4, marginBottom:20, opacity:.8 }}>// READY_TO_BUILD</div>

        <h2 style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"clamp(28px,4.5vw,52px)", fontWeight:900, color:T.linenLt, lineHeight:1.15, marginBottom:16 }}>
          Your Next Project Deserves<br/>
          <em style={{ color:T.redBrt, fontStyle:"normal" }}>More Than a Contractor.</em>
        </h2>

        <OrnamentDivider color={T.redBrt} opacity={0.4}/>

        <p style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:15, color:T.muted, lineHeight:1.75, margin:"24px 0 40px" }}>
          Let's build something that stands the test of time — and the scrutiny of an audit.
          Drop your project details and I'll respond within 24 hours.
        </p>

        <div style={{ display:"flex", gap:14, justifyContent:"center", flexWrap:"wrap" }}>
          <Link to="/create-project" className="btn-primary" style={{ fontSize:13, padding:"16px 44px" }}>✦ Start a Project</Link>
          <button onClick={handleContactClick} className="btn-ghost" style={{ cursor: "pointer", background: "none", fontSize: 13 }}>Send a Message</button>
        </div>

        <div style={{ marginTop:36, display:"flex", gap:28, justifyContent:"center", flexWrap:"wrap" }}>
          {["Response within 24h","Free initial consultation","NDA available"].map(t => (
            <div key={t} style={{ display:"flex", alignItems:"center", gap:7 }}>
              <span style={{ color:T.red, fontSize:12 }}>✦</span>
              <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:14 }}>{t}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   FOOTER
───────────────────────────────────────────── */
function Footer() {
  const scrollTo = id => document.getElementById(id)?.scrollIntoView({ behavior:"smooth" });
  return (
    <footer style={{ background:T.navy, borderTop:`1px solid rgba(255,255,255,.08)`, padding:"36px 28px" }}>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <OrnamentDivider color={T.redBrt} opacity={0.18}/>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:20, marginTop:24 }}>
          <div>
            <div style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:14, fontWeight:900, marginBottom:4 }}>Nithin Sureddy</div>
            <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:9, letterSpacing:1 }}>
              Fullstack · Blockchain · Web3 · {new Date().getFullYear()}
            </div>
          </div>
          <div style={{ display:"flex", gap:20 }}>
            {["services","projects","education","resume","experience"].map(id => (
              <button key={id} onClick={() => scrollTo(id)} style={{ background:"none", border:"none", cursor:"pointer", fontFamily:"'Orbitron',sans-serif", color:T.muted, fontSize:11, letterSpacing:1, transition:"color .2s", textTransform:"uppercase", fontWeight:700 }}
                onMouseEnter={e=>e.currentTarget.style.color=T.linen}
                onMouseLeave={e=>e.currentTarget.style.color=T.muted}>
                {id}
              </button>
            ))}
            <Link to="/create-project" style={{ fontFamily:"'Orbitron',sans-serif", color:T.redBrt, fontSize:11, letterSpacing:1, textDecoration:"none", textTransform:"uppercase", fontWeight:700 }}>
              Hire Me
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ─────────────────────────────────────────────
   PAGE EXPORT
───────────────────────────────────────────── */
export default function Home() {
  return (
    <div style={{ background:T.navy, minHeight:"100vh", color:"#fff", overflowX:"hidden" }}>
      <style>{GLOBAL}</style>
      <Navbar/>
      <Hero/>
      <StackTicker/>
      <WhyMe/>
      <Education/>
      <Experience/>
      <Projects/>
      <Services/>
      <ResumeSection/>
      <Testimonials/>
      <FinalCTA/>
      <Footer/>
    </div>
  );
}