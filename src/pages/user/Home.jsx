import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";

/* ─────────────────────────────────────────────
   DESIGN TOKENS
───────────────────────────────────────────── */
const T = {
  navy:    "#0C1824",
  navyMid: "#112233",
  navyLt:  "#1A2E40",
  red:     "#9B1C1C",
  redBrt:  "#C0392B",
  redGlow: "#E74C3C",
  linen:   "#F5EDD6",
  linenLt: "#FBF6EC",
  linenDk: "#E8D9B8",
  gold:    "#C49A28",
  goldLt:  "#D4AA40",
  ivory:   "#F0E8D0",
  muted:   "#8A9BAA",
  dim:     "#2C3E50",
};

const GLOBAL = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Cinzel:wght@400;600;700;900&family=JetBrains+Mono:wght@400;500;700&family=Crimson+Pro:ital,wght@0,400;0,500;0,600;1,400;1,600&display=swap');

  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body { background: ${T.navy}; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: ${T.navy}; }
  ::-webkit-scrollbar-thumb { background: ${T.red}; border-radius: 2px; }

  @keyframes fadeUp   { from { opacity:0; transform:translateY(28px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
  @keyframes floatY   { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-10px); } }
  @keyframes shimmer  { 0%,100% { opacity:.6; } 50% { opacity:1; } }
  @keyframes spinSlow { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
  @keyframes borderPulse {
    0%,100% { border-color: rgba(155,28,28,.35); box-shadow: 0 0 30px rgba(155,28,28,.08); }
    50%     { border-color: rgba(196,154,40,.45); box-shadow: 0 0 40px rgba(196,154,40,.12); }
  }
  @keyframes lineGrow { from { width:0; } to { width:100%; } }

  .btn-primary {
    background: linear-gradient(135deg, ${T.red}, ${T.redBrt});
    border: none; border-radius: 4px; padding: 14px 36px;
    color: ${T.linen}; font-family: 'Cinzel', serif;
    font-size: 13px; font-weight: 600; letter-spacing: 2px;
    cursor: pointer; transition: all .25s;
    box-shadow: 0 4px 20px rgba(155,28,28,.35);
    text-decoration: none; display: inline-flex; align-items: center; gap: 8px;
  }
  .btn-primary:hover {
    background: linear-gradient(135deg, ${T.redBrt}, ${T.redGlow});
    box-shadow: 0 6px 28px rgba(231,76,60,.45);
    transform: translateY(-2px);
  }

  .btn-ghost {
    background: transparent; border: 1px solid rgba(245,237,214,.25);
    border-radius: 4px; padding: 13px 30px;
    color: ${T.linen}; font-family: 'Cinzel', serif;
    font-size: 12px; font-weight: 600; letter-spacing: 2px;
    cursor: pointer; transition: all .25s;
    text-decoration: none; display: inline-flex; align-items: center; gap: 8px;
  }
  .btn-ghost:hover { border-color: ${T.gold}; color: ${T.goldLt}; background: rgba(196,154,40,.06); }

  .service-card {
    background: ${T.navyMid}; border: 1px solid rgba(245,237,214,.08);
    border-radius: 6px; padding: 28px 24px;
    transition: all .3s; position: relative; overflow: hidden;
  }
  .service-card::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, transparent, ${T.red}, transparent);
    opacity: 0; transition: opacity .3s;
  }
  .service-card:hover { border-color: rgba(155,28,28,.4); transform: translateY(-4px); }
  .service-card:hover::before { opacity: 1; }

  .proof-card {
    background: ${T.navyMid}; border: 1px solid rgba(245,237,214,.07);
    border-radius: 6px; padding: 22px; transition: border-color .25s;
  }
  .proof-card:hover { border-color: rgba(196,154,40,.3); }

  .proj-card {
    background: ${T.navyMid}; border: 1px solid rgba(245,237,214,.07);
    border-radius: 8px; padding: 22px 20px;
    transition: all .25s; cursor: default;
  }
  .proj-card:hover { border-color: rgba(155,28,28,.35); transform: translateY(-3px); box-shadow: 0 12px 40px rgba(0,0,0,.4); }

  .tag-pill {
    background: rgba(245,237,214,.04); border: 1px solid rgba(245,237,214,.1);
    border-radius: 3px; padding: 2px 8px;
    font-family: 'JetBrains Mono',monospace; font-size: 9px; color: ${T.muted};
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
      <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, letterSpacing:4, color:T.red, marginBottom:12, opacity:.8 }}>
        // {tag}
      </div>
      <h2 style={{ fontFamily:"'Cinzel',serif", fontSize:"clamp(22px,3.5vw,40px)", fontWeight:700, letterSpacing:3, color:T.linen, marginBottom:12 }}>
        {title}
      </h2>
      <OrnamentDivider/>
      {subtitle && (
        <p style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:17, lineHeight:1.6, marginTop:16, maxWidth:540, margin:"16px auto 0", fontStyle:"italic" }}>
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
  const ref = useRef(null);
  useEffect(() => {
    const cvs = ref.current; if (!cvs) return;
    const ctx = cvs.getContext("2d");
    let raf;
    const resize = () => { cvs.width = cvs.offsetWidth; cvs.height = cvs.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);
    const pts = Array.from({ length:50 }, () => ({
      x:Math.random()*cvs.width, y:Math.random()*cvs.height,
      vx:(Math.random()-.5)*.3, vy:(Math.random()-.5)*.3,
      r:Math.random()*1.2+.4,
      c:Math.random()>.6 ? T.red : Math.random()>.5 ? T.gold : T.linen,
    }));
    const tick = () => {
      const W=cvs.width, H=cvs.height;
      ctx.clearRect(0,0,W,H);
      for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){
        const dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y, d=Math.sqrt(dx*dx+dy*dy);
        if(d<120){ctx.strokeStyle=`rgba(155,28,28,${(1-d/120)*.12})`;ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y);ctx.stroke();}
      }
      pts.forEach(p => {
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=p.c; ctx.globalAlpha=.35; ctx.fill(); ctx.globalAlpha=1;
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>W) p.vx*=-1;
        if(p.y<0||p.y>H) p.vy*=-1;
      });
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize",resize); };
  }, []);
  return <canvas ref={ref} style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none", opacity:.4 }}/>;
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
    { k:"CHAIN",      v:"ETH · SOL · Polygon · BSC", vc:T.goldLt  },
    { k:"RARITY",     v:"Legendary",                 vc:T.redGlow },
    { k:"EXPERIENCE", v:"1+ Years",                  vc:T.linen   },
    { k:"STATUS",     v:"Open for Hire ✦",           vc:"#4CAF50" },
  ];

  return (
    <div style={{ perspective:1100 }} onMouseMove={onMove} onMouseLeave={()=>setTilt({x:0,y:0})}>
      <div ref={ref} style={{
        width:280,
        background:`linear-gradient(160deg,${T.navyMid},${T.navy})`,
        border:`1px solid rgba(196,154,40,.35)`, borderRadius:12, overflow:"hidden",
        transform:`perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        boxShadow:`0 0 60px rgba(155,28,28,.15), 0 24px 60px rgba(0,0,0,.7)`,
        animation:"borderPulse 6s ease-in-out infinite",
        transition:"transform .08s ease-out",
      }}>
        <div style={{ height:3, background:`linear-gradient(90deg,${T.red},${T.gold},${T.red})` }}/>
        <div style={{ height:240, background:`linear-gradient(145deg,#0A1520,#150808,#0a1020)`, position:"relative", display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden" }}>
          <div style={{ position:"absolute", inset:0, opacity:.06, backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cpolygon points='30,5 52,17 52,43 30,55 8,43 8,17' fill='none' stroke='%23C49A28' stroke-width='1'/%3E%3C/svg%3E")` }}/>
          <div style={{ position:"absolute", width:180, height:180, borderRadius:"50%", border:`1px solid rgba(196,154,40,.12)`, animation:"spinSlow 18s linear infinite" }}/>
          <div style={{ position:"absolute", width:140, height:140, borderRadius:"50%", border:`1px dashed rgba(155,28,28,.15)`, animation:"spinSlow 12s linear infinite reverse" }}/>
          <div style={{
            width:96, height:96, borderRadius:"50%", border:`2px solid ${T.gold}`,
            background:`linear-gradient(135deg,#1A0808,#080818)`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontFamily:"'Cinzel',serif", fontSize:28, color:T.gold,
            boxShadow:`0 0 20px ${T.gold}55, 0 0 40px rgba(155,28,28,.2)`,
            position:"relative", zIndex:1, animation:"floatY 4.5s ease-in-out infinite",
          }}>NS</div>
          <div style={{ position:"absolute", top:12, right:12, background:T.red, borderRadius:3, padding:"3px 9px", fontFamily:"'JetBrains Mono',monospace", fontSize:8, color:T.linen, letterSpacing:2, boxShadow:`0 0 10px rgba(155,28,28,.5)` }}>LEGENDARY</div>
          <div style={{ position:"absolute", top:12, left:12, background:"rgba(0,0,0,.6)", border:`1px solid rgba(196,154,40,.25)`, borderRadius:3, padding:"3px 9px", fontFamily:"'JetBrains Mono',monospace", fontSize:8, color:T.muted }}>#0001</div>
        </div>
        <div style={{ padding:"14px 16px 16px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:12, borderBottom:`0.5px solid rgba(245,237,214,.08)`, paddingBottom:10 }}>
            <span style={{ fontFamily:"'Cinzel',serif", color:T.linenLt, fontSize:13, fontWeight:700 }}>NITHIN SUREDDY</span>
            <span style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:8 }}>nithinsureddy.eth</span>
          </div>
          {traits.map(t => (
            <div key={t.k} style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
              <span style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:1 }}>{t.k}</span>
              <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:t.vc }}>{t.v}</span>
            </div>
          ))}
          <div style={{ borderTop:`0.5px solid rgba(245,237,214,.08)`, marginTop:10, paddingTop:10, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:8, letterSpacing:1 }}>COLLECTION</span>
            <span style={{ fontFamily:"'Cinzel',serif", color:T.gold, fontSize:9, fontWeight:600 }}>DEVPORTFOLIO V1</span>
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
    { v:"4+",  l:"Years Experience" },
    { v:"14+", l:"Projects Shipped"  },
    { v:"10+", l:"Smart Contracts"   },
    { v:"4",   l:"Chains Deployed"   },
  ];

  return (
    <section style={{ minHeight:"100vh", position:"relative", display:"flex", alignItems:"center", justifyContent:"center", padding:"100px 28px 80px", overflow:"hidden" }}>
      <HexCanvas/>
      <div style={{ position:"absolute", inset:0, zIndex:1, background:`radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,.55) 100%)`, pointerEvents:"none" }}/>

      <div style={{ maxWidth:1100, width:"100%", display:"flex", gap:80, alignItems:"center", justifyContent:"center", flexWrap:"wrap", position:"relative", zIndex:2 }}>
        <div style={{ flex:"1 1 420px", maxWidth:560 }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:`rgba(155,28,28,.12)`, border:`1px solid rgba(155,28,28,.3)`, borderRadius:20, padding:"5px 14px", marginBottom:28, animation:"fadeIn .8s ease-out" }}>
            <div style={{ width:7, height:7, borderRadius:"50%", background:"#4CAF50", boxShadow:"0 0 6px #4CAF50" }}/>
            <span style={{ fontFamily:"'JetBrains Mono',monospace", color:T.linen, fontSize:10, letterSpacing:2 }}>AVAILABLE FOR HIRE</span>
          </div>

          <div style={{ animation:"fadeUp .9s ease-out both" }}>
            <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:"clamp(32px,5.5vw,66px)", fontWeight:900, lineHeight:1.08, color:T.linenLt, letterSpacing:1, marginBottom:6 }}>The Developer</h1>
            <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:"clamp(32px,5.5vw,66px)", fontWeight:900, lineHeight:1.08, color:T.red, fontStyle:"italic", letterSpacing:1, marginBottom:6 }}>You've Been</h1>
            <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:"clamp(32px,5.5vw,66px)", fontWeight:900, lineHeight:1.08, color:T.linenLt, letterSpacing:1, marginBottom:22 }}>Searching For.</h1>
          </div>

          <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:13, color:T.gold, letterSpacing:2, marginBottom:24, overflow:"hidden", whiteSpace:"nowrap", animation:"fadeIn 1.2s ease-out both" }}>
            FULLSTACK · BLOCKCHAIN · WEB3 ENGINEER
            <span style={{ color:T.red, opacity: showCursor ? 1 : 0 }}>█</span>
          </div>

          <p style={{ fontFamily:"'Crimson Pro',serif", fontSize:18, lineHeight:1.8, color:`${T.linen}bb`, marginBottom:36, animation:"fadeUp 1s ease-out .2s both" }}>
            Hi, I'm <em style={{ color:T.linen }}>Nithin Sureddy</em> — a fullstack and blockchain developer
            building decentralized applications, DeFi protocols, and village-tech platforms
            that solve real-world problems.
            <em style={{ color:T.linen }}> Not just code — impact.</em>
          </p>

          <div style={{ display:"flex", gap:14, flexWrap:"wrap", animation:"fadeUp 1s ease-out .35s both" }}>
            <Link to="/create-project" className="btn-primary">✦ Start a Project</Link>
            <a href="#projects" className="btn-ghost" onClick={e=>{ e.preventDefault(); document.getElementById("projects")?.scrollIntoView({behavior:"smooth"}); }}>
              View Projects
            </a>
          </div>

          <div style={{ display:"flex", gap:32, marginTop:44, flexWrap:"wrap", borderTop:`0.5px solid rgba(245,237,214,.1)`, paddingTop:28, animation:"fadeUp 1s ease-out .5s both" }}>
            {stats.map(s => (
              <div key={s.l}>
                <div style={{ fontFamily:"'Cinzel',serif", color:T.linen, fontSize:26, fontWeight:700, lineHeight:1 }}>{s.v}</div>
                <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginTop:4 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ animation:"fadeIn 1.2s ease-out .4s both" }}>
          <NFTIdentityCard/>
          <div style={{ marginTop:16, textAlign:"center" }}>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:T.muted, letterSpacing:2 }}>BLOCK #19,241,337 · ETH MAINNET</div>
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
    <div style={{ background:T.navy, borderTop:`1px solid rgba(155,28,28,.2)`, borderBottom:`1px solid rgba(155,28,28,.2)`, padding:"14px 0", overflow:"hidden" }}>
      <div style={{ display:"flex", gap:0, animation:"tickerScroll 30s linear infinite", whiteSpace:"nowrap", width:"max-content" }}>
        {doubled.map((item, i) => (
          <span key={i} style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:T.muted, letterSpacing:2, padding:"0 24px", borderRight:`1px solid rgba(245,237,214,.07)` }}>
            {i % items.length === 0 ? <span style={{ color:T.red, marginRight:8 }}>◆</span> : null}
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
    <section style={{ padding:"90px 28px", background:`linear-gradient(180deg,${T.navy} 0%,${T.navyMid} 100%)`, position:"relative" }}>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <SectionLabel tag="WHY CLIENTS CHOOSE ME" title="WHY HIRE ME" subtitle="Six reasons my clients come back — and refer others."/>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(310px,1fr))", gap:16 }}>
          {reasons.map((r, i) => (
            <div key={i} className="service-card">
              <div style={{ fontFamily:"'Cinzel',serif", fontSize:22, color:T.red, marginBottom:14 }}>{r.icon}</div>
              <h3 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:16, fontWeight:700, marginBottom:10 }}>{r.title}</h3>
              <p style={{ fontFamily:"'Crimson Pro',serif", color:`${T.linen}99`, fontSize:16, lineHeight:1.7 }}>{r.desc}</p>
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
  const [open, setOpen] = useState(null); // null | "fullstack" | "web3"

  const resumes = [
    {
      id: "fullstack",
      label: "Full-Stack Resume",
      sub: "React · Node.js · MongoDB · Express",
      icon: "◈",
      file: "/resume-fullstack.pdf",
      accent: T.gold,
      tag: "FULLSTACK DEV",
    },
    {
      id: "web3",
      label: "Web3 & Blockchain Resume",
      sub: "Solidity · Rust · Anchor · Ethereum · Solana",
      icon: "◆",
      file: "/resume-web3.pdf",
      accent: T.red,
      tag: "WEB3 DEV",
    },
  ];

  return (
    <>
      <section id="resume" style={{ padding:"80px 28px", background:T.navyMid, position:"relative" }}>
        <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,${T.gold}55,transparent)` }}/>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <SectionLabel tag="MY RESUME" title="DOWNLOAD CV" subtitle="Two focused resumes — choose the one that fits your role."/>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:20, maxWidth:700, margin:"0 auto" }}>
            {resumes.map(r => (
              <div key={r.id} style={{
                background:T.navy, border:`1px solid rgba(245,237,214,.09)`,
                borderRadius:10, padding:"28px 24px",
                transition:"all .25s", cursor:"pointer",
                position:"relative", overflow:"hidden",
              }}
                onMouseEnter={e=>{ e.currentTarget.style.borderColor=`${r.accent}55`; e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow=`0 16px 40px rgba(0,0,0,.4)`; }}
                onMouseLeave={e=>{ e.currentTarget.style.borderColor="rgba(245,237,214,.09)"; e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="none"; }}
              >
                <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,${r.accent}88,transparent)` }}/>
                <div style={{ display:"inline-flex", alignItems:"center", gap:7, background:`rgba(245,237,214,.04)`, border:`1px solid rgba(245,237,214,.1)`, borderRadius:20, padding:"3px 12px", marginBottom:16 }}>
                  <span style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2 }}>{r.tag}</span>
                </div>
                <div style={{ fontFamily:"'Cinzel',serif", fontSize:24, color:r.accent, marginBottom:12, opacity:.85 }}>{r.icon}</div>
                <h3 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:17, fontWeight:700, marginBottom:8 }}>{r.label}</h3>
                <p style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:14, lineHeight:1.6, marginBottom:22, fontStyle:"italic" }}>{r.sub}</p>
                <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                  <button onClick={() => setOpen(r.id)} style={{
                    background:`rgba(155,28,28,.14)`, border:`1px solid rgba(155,28,28,.35)`,
                    borderRadius:4, padding:"9px 18px",
                    fontFamily:"'Cinzel',serif", fontSize:10, color:T.linen, letterSpacing:1.5,
                    cursor:"pointer", transition:"all .2s",
                  }}
                    onMouseEnter={e=>{ e.currentTarget.style.background=`rgba(155,28,28,.28)`; }}
                    onMouseLeave={e=>{ e.currentTarget.style.background=`rgba(155,28,28,.14)`; }}
                  >
                    VIEW PDF
                  </button>
                  <a href={r.file} download style={{
                    background:`rgba(196,154,40,.1)`, border:`1px solid rgba(196,154,40,.3)`,
                    borderRadius:4, padding:"9px 18px",
                    fontFamily:"'Cinzel',serif", fontSize:10, color:T.goldLt, letterSpacing:1.5,
                    cursor:"pointer", transition:"all .2s", textDecoration:"none",
                    display:"inline-flex", alignItems:"center", gap:6,
                  }}
                    onMouseEnter={e=>{ e.currentTarget.style.background=`rgba(196,154,40,.2)`; }}
                    onMouseLeave={e=>{ e.currentTarget.style.background=`rgba(196,154,40,.1)`; }}
                  >
                    ↓ DOWNLOAD
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PDF Modal */}
      {open && (() => {
        const r = resumes.find(x => x.id === open);
        return (
          <div style={{
            position:"fixed", inset:0, zIndex:9999,
            background:"rgba(0,0,0,.82)", backdropFilter:"blur(8px)",
            display:"flex", alignItems:"center", justifyContent:"center",
            padding:"20px",
          }} onClick={() => setOpen(null)}>
            <div style={{
              background:T.navyMid, border:`1px solid rgba(196,154,40,.25)`,
              borderRadius:12, overflow:"hidden",
              width:"min(900px,95vw)", height:"90vh",
              display:"flex", flexDirection:"column",
              boxShadow:"0 40px 100px rgba(0,0,0,.8)",
            }} onClick={e => e.stopPropagation()}>
              {/* Modal header */}
              <div style={{
                padding:"14px 20px", borderBottom:`1px solid rgba(245,237,214,.08)`,
                display:"flex", alignItems:"center", justifyContent:"space-between",
                background:T.navy, flexShrink:0,
              }}>
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <span style={{ fontFamily:"'Cinzel',serif", color:r.accent, fontSize:16 }}>{r.icon}</span>
                  <span style={{ fontFamily:"'Cinzel',serif", color:T.linenLt, fontSize:13, letterSpacing:1 }}>{r.label}</span>
                </div>
                <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                  <a href={r.file} download style={{
                    fontFamily:"'Cinzel',serif", fontSize:10, color:T.gold,
                    textDecoration:"none", letterSpacing:1, padding:"6px 14px",
                    border:`1px solid rgba(196,154,40,.3)`, borderRadius:3,
                    transition:"all .2s",
                  }}>↓ Download</a>
                  <button onClick={() => setOpen(null)} style={{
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
        );
      })()}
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
      <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,${T.gold}55,transparent)` }}/>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <SectionLabel tag="ACADEMIC BACKGROUND" title="EDUCATION" subtitle="Built on a strong foundation — from algorithms to blockchains."/>

        {/* Education cards */}
        <div style={{ display:"flex", flexDirection:"column", gap:20, marginBottom:52 }}>
          {edu.map((e, i) => (
            <div key={i} style={{
              background:T.navyMid,
              border:`1px solid ${e.highlight ? "rgba(196,154,40,.25)" : "rgba(245,237,214,.08)"}`,
              borderRadius:12, padding:"32px 36px", position:"relative", overflow:"hidden",
              transition:"border-color .25s",
            }}
              onMouseEnter={el=>el.currentTarget.style.borderColor=e.highlight?"rgba(196,154,40,.45)":"rgba(245,237,214,.2)"}
              onMouseLeave={el=>el.currentTarget.style.borderColor=e.highlight?"rgba(196,154,40,.25)":"rgba(245,237,214,.08)"}
            >
              <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,${e.highlight?T.gold:T.red}88,transparent)` }}/>
              {/* Corner ornament */}
              <div style={{ position:"absolute", top:14, right:18, fontFamily:"'Cinzel',serif", color:T.gold, fontSize:13, opacity:.25 }}>◆</div>

              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:16, marginBottom:20 }}>
                <div style={{ flex:"1 1 300px" }}>
                  {/* Status badge */}
                  <div style={{ display:"inline-flex", alignItems:"center", gap:7, background:`rgba(245,237,214,.04)`, border:`1px solid ${e.highlight?"rgba(196,154,40,.25)":"rgba(245,237,214,.1)"}`, borderRadius:20, padding:"3px 12px", marginBottom:14 }}>
                    {e.status === "ONGOING" && <div style={{ width:6, height:6, borderRadius:"50%", background:"#4CAF50", boxShadow:"0 0 6px #4CAF50" }}/>}
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", color:e.status==="ONGOING"?"#4CAF50":T.muted, fontSize:9, letterSpacing:2 }}>{e.status}</span>
                  </div>

                  <h3 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:20, fontWeight:700, marginBottom:4 }}>{e.degree}</h3>
                  <p style={{ fontFamily:"'Crimson Pro',serif", color:e.highlight?`${T.gold}cc`:T.muted, fontSize:15, fontStyle:"italic", marginBottom:8 }}>{e.spec}</p>
                  <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                    <span style={{ fontFamily:"'Cinzel',serif", color:T.linen, fontSize:14, fontWeight:600 }}>{e.school}</span>
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:10 }}>·</span>
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:10, letterSpacing:1 }}>{e.location}</span>
                  </div>
                </div>

                <div style={{ textAlign:"right", flexShrink:0 }}>
                  <div style={{ fontFamily:"'Cinzel',serif", color:e.gradeColor, fontSize:22, fontWeight:700, marginBottom:4 }}>{e.grade}</div>
                  <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:10, letterSpacing:1 }}>{e.period}</div>
                </div>
              </div>

              {/* Courses */}
              <div>
                <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginBottom:10 }}>KEY AREAS</div>
                <div style={{ display:"flex", gap:7, flexWrap:"wrap" }}>
                  {e.courses.map(c => (
                    <span key={c} style={{ background:`rgba(245,237,214,.04)`, border:`1px solid rgba(245,237,214,.1)`, borderRadius:3, padding:"3px 10px", fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:T.muted, letterSpacing:.5 }}>{c}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Certifications */}
        <div>
          <div style={{ textAlign:"center", marginBottom:28 }}>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, letterSpacing:4, color:T.red, marginBottom:10, opacity:.8 }}>// CERTIFICATIONS</div>
            <OrnamentDivider/>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(230px,1fr))", gap:14 }}>
            {certs.map((c, i) => (
              <div key={i} style={{
                background:T.navyMid, border:`1px solid rgba(245,237,214,.07)`,
                borderRadius:8, padding:"18px 20px",
                display:"flex", alignItems:"flex-start", gap:14,
                transition:"all .25s",
              }}
                onMouseEnter={e=>{ e.currentTarget.style.borderColor="rgba(196,154,40,.25)"; e.currentTarget.style.transform="translateY(-3px)"; }}
                onMouseLeave={e=>{ e.currentTarget.style.borderColor="rgba(245,237,214,.07)"; e.currentTarget.style.transform="translateY(0)"; }}
              >
                <span style={{ fontFamily:"'Cinzel',serif", color:T.gold, fontSize:16, opacity:.7, flexShrink:0, marginTop:2 }}>{c.icon}</span>
                <div>
                  <div style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:14, fontWeight:700, marginBottom:4 }}>{c.title}</div>
                  <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:1, marginBottom:2 }}>{c.issuer}</div>
                  <div style={{ fontFamily:"'JetBrains Mono',monospace", color:`${T.red}99`, fontSize:9, letterSpacing:1 }}>{c.year}</div>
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
  const achievements = [
    {
      icon:"◈",
      title:"Web3 Platform Migration",
      desc:"Led the migration of Manorekha's existing Web2 learning platform to Web3. Integrated Phantom wallet authentication, replacing traditional login flows with on-chain identity.",
    },
    {
      icon:"◉",
      title:"NFT Certificate System",
      desc:"Designed and deployed an ERC-721 smart contract on Ethereum that mints unique, tamper-proof NFT certificates when learners complete a course. Certificates are publicly verifiable on-chain forever.",
    },
    {
      icon:"◆",
      title:"Token Reward Engine",
      desc:"Built an SPL token reward system on Solana. Learners automatically earn Manorekha tokens (MNR) upon completing quizzes and assignments. Smart contract enforces reward caps and prevents double-claiming.",
    },
    {
      icon:"◎",
      title:"Gift Redemption Portal",
      desc:"Built a full-stack redemption portal where learners exchange their earned MNR tokens for real-world gifts — merchandise, course discounts, and exclusive content. Token burn on redemption, tracked on-chain.",
    },
  ];

  const techUsed = [
    "Solidity","ERC-721","Anchor","SPL Token","React","Node.js",
    "Ethers.js","Web3.js","IPFS","Phantom Wallet","Hardhat","PostgreSQL",
  ];

  return (
    <section id="experience" style={{ padding:"90px 28px", background:T.navy, position:"relative" }}>
      {/* Top gold line */}
      <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,${T.gold}55,transparent)` }}/>

      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <SectionLabel
          tag="WORK EXPERIENCE"
          title="INTERNSHIP"
          subtitle="Real production work — not just tutorials."
        />

        {/* Timeline card */}
        <div style={{
          background:T.navyMid,
          border:`1px solid rgba(196,154,40,.2)`,
          borderRadius:12,
          padding:"36px 40px",
          position:"relative",
          overflow:"hidden",
          marginBottom:40,
        }}>
          {/* Gold top accent */}
          <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,${T.gold}88,${T.red}88,transparent)` }}/>

          {/* Corner ornaments */}
          {[["top:12px","left:16px"],["top:12px","right:16px"]].map(([t,l],i) => (
            <div key={i} style={{
              position:"absolute", [t.split(":")[0]]:t.split(":")[1], [l.split(":")[0]]:l.split(":")[1],
              fontFamily:"'Cinzel',serif", color:T.gold, fontSize:14, opacity:.3,
            }}>◆</div>
          ))}

          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:20, marginBottom:28 }}>
            <div>
              {/* Company badge */}
              <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:`rgba(196,154,40,.08)`, border:`1px solid rgba(196,154,40,.25)`, borderRadius:20, padding:"4px 14px", marginBottom:14 }}>
                <div style={{ width:6, height:6, borderRadius:"50%", background:T.gold, boxShadow:`0 0 6px ${T.gold}` }}/>
                <span style={{ fontFamily:"'JetBrains Mono',monospace", color:T.gold, fontSize:9, letterSpacing:2 }}>BLOCKCHAIN INTERN</span>
              </div>

              <h3 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:24, fontWeight:700, marginBottom:6 }}>
                Manorekha Pvt. Limited
              </h3>
              <p style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:15, fontStyle:"italic" }}>
                Ed-Tech Platform · Web3 Integration & Blockchain Engineering
              </p>
            </div>

            <div style={{ textAlign:"right", flexShrink:0 }}>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.gold, fontSize:11, letterSpacing:2, marginBottom:4 }}>2024</div>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:1 }}>INTERNSHIP</div>
              <div style={{ marginTop:10, display:"flex", gap:6, justifyContent:"flex-end", flexWrap:"wrap" }}>
                {["Ethereum","Solana"].map(c => (
                  <span key={c} style={{ background:`rgba(155,28,28,.12)`, border:`1px solid rgba(155,28,28,.25)`, borderRadius:3, padding:"2px 8px", fontFamily:"'JetBrains Mono',monospace", fontSize:8, color:`${T.redGlow}cc`, letterSpacing:1 }}>{c}</span>
                ))}
              </div>
            </div>
          </div>

          {/* What I did */}
          <p style={{ fontFamily:"'Crimson Pro',serif", color:`${T.linen}cc`, fontSize:17, lineHeight:1.8, marginBottom:32, borderLeft:`2px solid rgba(196,154,40,.3)`, paddingLeft:20 }}>
            Joined as a Blockchain Intern and led the full Web2-to-Web3 transformation of Manorekha's learning platform.
            Built the on-chain certificate and token reward infrastructure from scratch — designing the smart contracts,
            integrating wallet authentication, and shipping the gift redemption portal end-to-end.
          </p>

          {/* Achievement cards grid */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:16, marginBottom:32 }}>
            {achievements.map((a, i) => (
              <div key={i} style={{
                background:T.navyCard || "#0E1C2C",
                border:`1px solid rgba(245,237,214,.07)`,
                borderRadius:8,
                padding:"20px 18px",
                position:"relative",
                overflow:"hidden",
                transition:"border-color .25s, transform .25s",
              }}
                onMouseEnter={e=>{ e.currentTarget.style.borderColor="rgba(196,154,40,.3)"; e.currentTarget.style.transform="translateY(-3px)"; }}
                onMouseLeave={e=>{ e.currentTarget.style.borderColor="rgba(245,237,214,.07)"; e.currentTarget.style.transform="translateY(0)"; }}
              >
                {/* Left accent bar */}
                <div style={{ position:"absolute", left:0, top:0, bottom:0, width:2, background:`linear-gradient(180deg,${T.gold},transparent)` }}/>
                <div style={{ fontFamily:"'Cinzel',serif", fontSize:18, color:T.gold, marginBottom:10, opacity:.8 }}>{a.icon}</div>
                <h4 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:14, fontWeight:700, marginBottom:8 }}>{a.title}</h4>
                <p style={{ fontFamily:"'Crimson Pro',serif", color:`${T.linen}88`, fontSize:14, lineHeight:1.7 }}>{a.desc}</p>
              </div>
            ))}
          </div>

          {/* Tech used */}
          <div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginBottom:12 }}>TECH USED</div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {techUsed.map(t => (
                <span key={t} style={{
                  background:`rgba(245,237,214,.04)`,
                  border:`1px solid rgba(245,237,214,.1)`,
                  borderRadius:3, padding:"4px 10px",
                  fontFamily:"'JetBrains Mono',monospace",
                  fontSize:10, color:T.muted,
                  transition:"border-color .2s, color .2s",
                }}
                  onMouseEnter={e=>{ e.currentTarget.style.borderColor=`rgba(196,154,40,.3)`; e.currentTarget.style.color=T.goldLt; }}
                  onMouseLeave={e=>{ e.currentTarget.style.borderColor="rgba(245,237,214,.1)"; e.currentTarget.style.color=T.muted; }}
                >{t}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Impact numbers */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:16 }}>
          {[
            { val:"2",       label:"Smart Contracts Deployed",  sub:"ERC-721 + SPL Token"      },
            { val:"100%",    label:"Tamper-Proof Certificates", sub:"On-chain · Permanent"      },
            { val:"Web3",    label:"Platform Upgraded To",      sub:"From Web2 architecture"    },
            { val:"On-chain",label:"Gift Redemption",           sub:"Token burn on every redeem"},
          ].map((s, i) => (
            <div key={i} style={{
              background:T.navyMid,
              border:`1px solid rgba(196,154,40,.12)`,
              borderRadius:8, padding:"20px 22px",
              textAlign:"center",
              transition:"border-color .25s",
            }}
              onMouseEnter={e=>e.currentTarget.style.borderColor="rgba(196,154,40,.3)"}
              onMouseLeave={e=>e.currentTarget.style.borderColor="rgba(196,154,40,.12)"}
            >
              <div style={{ fontFamily:"'Cinzel',serif", color:T.gold, fontSize:22, fontWeight:700, marginBottom:6 }}>{s.val}</div>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.linen, fontSize:10, letterSpacing:1, marginBottom:4 }}>{s.label}</div>
              <div style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:12, fontStyle:"italic" }}>{s.sub}</div>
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
    { title:"Shopify — Village Grocery", tag:"E-Commerce", desc:"A hyperlocal grocery platform built for village communities. Farmers and local vendors list produce; residents order for same-day pickup. Supports low-bandwidth networks.", tags:["React","Node.js","MongoDB","Razorpay"] },
    { title:"Doctor Booking — Village Health", tag:"Healthcare", desc:"A doctor appointment platform connecting village residents to local general practitioners and specialists. Supports offline booking fallback for low-connectivity areas.", tags:["React","Express","PostgreSQL","SMS API"] },
    { title:"MyPanchayat", tag:"Civic Tech", desc:"A digital panchayat portal for filing grievances, tracking local schemes, viewing land records, and communicating with village officials — all in one place.", tags:["Next.js","Node.js","PostgreSQL","i18n"] },
    { title:"VilSev — Village Services Hub", tag:"Super App", desc:"An all-in-one super app that aggregates every village service: grocery, health, civic, utilities, and government schemes. One app, entire village.", tags:["React Native","Node.js","MongoDB","Firebase"] },
  ];

  const activeList = tab === "web3" ? web3Projects : fullstackProjects;

  return (
    <section id="projects" style={{ padding:"90px 28px", background:T.navyLt, position:"relative" }}>
      <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,${T.gold}55,transparent)` }}/>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <SectionLabel tag="WHAT I'VE BUILT" title="PROJECTS" subtitle="Real work shipped across blockchain protocols and village-tech platforms."/>

        <div style={{ display:"flex", gap:10, justifyContent:"center", marginBottom:40 }}>
          {[{ id:"web3", label:"Web3 & Blockchain" },{ id:"fullstack", label:"Fullstack" }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              background: tab===t.id ? `rgba(155,28,28,.15)` : "none",
              border: `1px solid ${tab===t.id ? "rgba(155,28,28,.5)" : "rgba(245,237,214,.12)"}`,
              borderRadius:20, padding:"8px 22px",
              fontFamily:"'Cinzel',serif", fontSize:11, letterSpacing:2,
              color: tab===t.id ? T.linen : T.muted,
              cursor:"pointer", transition:"all .2s",
            }}>{t.label}</button>
          ))}
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(310px,1fr))", gap:16 }}>
          {activeList.map((p, i) => (
            <div key={i} className="proj-card">
              <div style={{ height:2, background:`linear-gradient(90deg,${T.red}66,transparent)`, marginBottom:16, borderRadius:2 }}/>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
                <span style={{ background:`rgba(155,28,28,.15)`, border:`1px solid rgba(155,28,28,.3)`, borderRadius:3, padding:"3px 10px", fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:T.red, letterSpacing:1 }}>{p.tag.toUpperCase()}</span>
                {p.chain && <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:8, color:`${T.gold}99`, letterSpacing:1 }}>{p.chain}</span>}
              </div>
              <h3 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:16, fontWeight:700, marginBottom:10 }}>{p.title}</h3>
              <p style={{ fontFamily:"'Crimson Pro',serif", color:`${T.linen}88`, fontSize:15, lineHeight:1.7, marginBottom:16 }}>{p.desc}</p>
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
      <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,${T.gold}55,transparent)` }}/>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <SectionLabel tag="WHAT I BUILD" title="SERVICES" subtitle="Every service is a commitment — not just a deliverable."/>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))", gap:18 }}>
          {services.map((s, i) => (
            <div key={i} className="proof-card" style={{ position:"relative" }}>
              <div style={{ position:"absolute", top:16, right:20, fontFamily:"'Cinzel',serif", fontSize:40, fontWeight:900, color:`rgba(245,237,214,.04)`, lineHeight:1, userSelect:"none" }}>{s.num}</div>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
                <span style={{ background:`rgba(155,28,28,.15)`, border:`1px solid rgba(155,28,28,.3)`, borderRadius:3, padding:"3px 10px", fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:T.red, letterSpacing:1 }}>{s.tag.toUpperCase()}</span>
              </div>
              <h3 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:17, fontWeight:700, marginBottom:10 }}>{s.title}</h3>
              <p style={{ fontFamily:"'Crimson Pro',serif", color:`${T.linen}88`, fontSize:16, lineHeight:1.7, marginBottom:16 }}>{s.desc}</p>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:18 }}>
                {s.tags.map(t => <span key={t} className="tag-pill">{t}</span>)}
              </div>
              <div style={{ borderTop:`0.5px solid rgba(245,237,214,.08)`, paddingTop:14, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <span style={{ fontFamily:"'Cinzel',serif", color:T.gold, fontSize:14, fontWeight:600 }}>{s.price}</span>
                <Link to="/create-project" style={{ fontFamily:"'Cinzel',serif", fontSize:11, color:T.red, textDecoration:"none", letterSpacing:1, fontWeight:600, transition:"color .2s" }}
                  onMouseEnter={e=>e.currentTarget.style.color=T.redGlow}
                  onMouseLeave={e=>e.currentTarget.style.color=T.red}>
                  HIRE →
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
            <div key={i} style={{ background:T.navyMid, border:`1px solid rgba(245,237,214,.07)`, borderRadius:6, padding:"28px 24px", position:"relative" }}>
              <div style={{ fontFamily:"'Playfair Display',serif", fontSize:64, color:T.red, opacity:.2, lineHeight:.7, marginBottom:12, userSelect:"none" }}>"</div>
              <p style={{ fontFamily:"'Crimson Pro',serif", color:`${T.linen}cc`, fontSize:17, lineHeight:1.75, marginBottom:20, fontStyle:"italic" }}>{r.quote}</p>
              <div style={{ borderTop:`0.5px solid rgba(245,237,214,.08)`, paddingTop:14, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                <div>
                  <div style={{ fontFamily:"'Cinzel',serif", color:T.linenLt, fontSize:13, fontWeight:600 }}>{r.name}</div>
                  <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:1, marginTop:3 }}>{r.role}</div>
                </div>
                <span style={{ background:`rgba(155,28,28,.12)`, border:`1px solid rgba(155,28,28,.25)`, borderRadius:3, padding:"3px 9px", fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:`${T.red}cc`, letterSpacing:1 }}>{r.chain}</span>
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
  return (
    <section style={{ padding:"100px 28px", background:`linear-gradient(160deg,${T.navyMid},${T.navy})`, position:"relative", overflow:"hidden", borderTop:`1px solid rgba(196,154,40,.12)` }}>
      <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", width:600, height:600, borderRadius:"50%", background:`radial-gradient(circle,rgba(155,28,28,.06) 0%,transparent 70%)`, pointerEvents:"none" }}/>

      <div style={{ maxWidth:680, margin:"0 auto", textAlign:"center", position:"relative", zIndex:1 }}>
        <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:T.red, letterSpacing:4, marginBottom:20, opacity:.8 }}>// READY_TO_BUILD</div>

        <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:"clamp(28px,4.5vw,52px)", fontWeight:900, color:T.linenLt, lineHeight:1.15, marginBottom:16 }}>
          Your Next Project Deserves<br/>
          <em style={{ color:T.red }}>More Than a Contractor.</em>
        </h2>

        <OrnamentDivider color={T.red} opacity={0.4}/>

        <p style={{ fontFamily:"'Crimson Pro',serif", fontSize:19, color:`${T.linen}99`, lineHeight:1.75, margin:"24px 0 40px", fontStyle:"italic" }}>
          Let's build something that stands the test of time — and the scrutiny of an audit.
          Drop your project details and I'll respond within 24 hours.
        </p>

        <div style={{ display:"flex", gap:14, justifyContent:"center", flexWrap:"wrap" }}>
          <Link to="/create-project" className="btn-primary" style={{ fontSize:13, padding:"16px 44px" }}>✦ Start a Project</Link>
          <a href="mailto:nithinsureddy@email.com" className="btn-ghost">Send a Message</a>
        </div>

        <div style={{ marginTop:36, display:"flex", gap:28, justifyContent:"center", flexWrap:"wrap" }}>
          {["Response within 24h","Free initial consultation","NDA available"].map(t => (
            <div key={t} style={{ display:"flex", alignItems:"center", gap:7 }}>
              <span style={{ color:T.gold, fontSize:12 }}>✦</span>
              <span style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:14 }}>{t}</span>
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
    <footer style={{ background:T.navy, borderTop:`1px solid rgba(245,237,214,.06)`, padding:"36px 28px" }}>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <OrnamentDivider color={T.gold} opacity={0.18}/>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:20, marginTop:24 }}>
          <div>
            <div style={{ fontFamily:"'Cinzel',serif", color:T.gold, fontSize:14, fontWeight:700, marginBottom:4 }}>Nithin Sureddy</div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:1 }}>
              Fullstack · Blockchain · Web3 · Village-Tech · {new Date().getFullYear()}
            </div>
          </div>
          <div style={{ display:"flex", gap:20 }}>
            {["services","projects","education","resume","experience"].map(id => (
              <button key={id} onClick={() => scrollTo(id)} style={{ background:"none", border:"none", cursor:"pointer", fontFamily:"'Cinzel',serif", color:T.muted, fontSize:11, letterSpacing:1, transition:"color .2s", textTransform:"uppercase" }}
                onMouseEnter={e=>e.currentTarget.style.color=T.linen}
                onMouseLeave={e=>e.currentTarget.style.color=T.muted}>
                {id}
              </button>
            ))}
            <Link to="/create-project" style={{ fontFamily:"'Cinzel',serif", color:T.red, fontSize:11, letterSpacing:1, textDecoration:"none", textTransform:"uppercase" }}>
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