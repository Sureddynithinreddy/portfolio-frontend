import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { fetchMyProjects, fetchChatRoom, recordMilestoneApproval, submitProject } from "../../apis/Clientapi";
import { useClientSocket } from "../../hooks/Useclientsocket";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { clientApproveMilestoneOnChain } from "../../utils/Solanaescrow";
import SpaceCanvas from "../../components/SpaceCanvas";

/* ─────────────────────────────────────────────────────────────────────────────
   ESCROW FLOW (client side)
   ───────────────────────────────────────────────────────────────────────────── */

/* ── Design Tokens ───────────────────────────────────────────────────────────── */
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
  goldLt:  "#14F195",    // Accent white
  muted:   "#9ca3af",     // Muted gray
  dim:     "#2c2c35",
  green:   "#14F195",
  greenLt: "#14F195",
  blueLt:  "#9945FF",
  orange:  "#ffaa44",
  orangeLt: "#ffaa44",
};

const GLOBAL = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Share+Tech+Mono&family=JetBrains+Mono:wght@400;500;700&display=swap');
  *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
  html { scroll-behavior:smooth; }
  body { background:${T.navy}; color:${T.linen}; }
  ::-webkit-scrollbar { width:4px; }
  ::-webkit-scrollbar-track { background:${T.navy}; }
  ::-webkit-scrollbar-thumb { background:${T.red}; border-radius:2px; }
  @keyframes fadeUp   { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes slideIn  { from{transform:translateX(100%)} to{transform:translateX(0)} }
  @keyframes shimmer  { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
  @keyframes pulse    { 0%,100%{opacity:.5} 50%{opacity:1} }
  @keyframes spin     { to{transform:rotate(360deg)} }

  .project-card { background:${T.navyCard}; border:1px solid rgba(255,255,255,.08); border-radius:10px; overflow:hidden; transition:all .25s; cursor:pointer; }
  .project-card:hover { border-color:rgba(20,241,149,.35); transform:translateY(-3px); box-shadow:0 12px 40px rgba(153,69,253,.08); }

  .pill-tab { background:none; border:1px solid transparent; border-radius:20px; padding:7px 18px; font-family:'Orbitron',sans-serif; font-size:10px; letter-spacing:2px; text-transform:uppercase; cursor:pointer; transition:all .2s; color:${T.muted}; }
  .pill-tab.active { background:rgba(20,241,149,.15); border-color:rgba(20,241,149,.5); color:${T.linen}; }
  .pill-tab:not(.active):hover { border-color:rgba(255,255,255,.15); color:${T.linen}; }

  .cta-btn { display:inline-flex; align-items:center; gap:8px; background:linear-gradient(135deg,${T.red},${T.redBrt}); border:none; border-radius:5px; padding:12px 28px; color:#FFFFFF; font-family:'Orbitron',sans-serif; font-size:11px; font-weight:900; letter-spacing:2px; cursor:pointer; transition:all .25s; text-decoration:none; box-shadow:0 4px 18px rgba(20,241,149,.25); }
  .cta-btn:hover { box-shadow:0 6px 24px rgba(20,241,149,.35); transform:translateY(-2px); }

  .ghost-btn { display:inline-flex; align-items:center; gap:8px; background:transparent; border:1px solid rgba(255,255,255,.15); border-radius:5px; padding:11px 22px; color:${T.muted}; font-family:'Orbitron',sans-serif; font-size:10px; letter-spacing:2px; cursor:pointer; transition:all .2s; text-decoration:none; }
  .ghost-btn:hover { border-color:${T.redBrt}; color:${T.redBrt}; }

  .msg-me  { background:linear-gradient(135deg,rgba(153,69,253,.15),rgba(153,69,253,.05)); border:1px solid rgba(153,69,253,.25); border-radius:12px 12px 3px 12px; padding:10px 14px; max-width:75%; align-self:flex-end; }
  .msg-dev { background:${T.navyMid}; border:1px solid rgba(255,255,255,.08); border-radius:12px 12px 12px 3px; padding:10px 14px; max-width:75%; align-self:flex-start; }

  input.field, textarea.field { background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.08); border-radius:5px; padding:10px 14px; color:${T.linen}; font-family:'JetBrains Mono',monospace; font-size:12px; outline:none; width:100%; transition:border-color .2s; resize:none; }
  input.field:focus, textarea.field:focus { border-color:rgba(20,241,149,.5); }
  input.field::placeholder, textarea.field::placeholder { color:${T.muted}; }

  .skeleton { background:linear-gradient(90deg,rgba(255,255,255,.03) 25%,rgba(255,255,255,.08) 50%,rgba(255,255,255,.03) 75%); background-size:200% 100%; animation:shimmer 1.5s infinite; border-radius:10px; }
`;

/* ── Helpers ──────────────────────────────────────────────────────────────────── */
const statusMeta = s => ({
  Completed:        { col: T.greenLt,  bg: "rgba(0,184,42,.12)",   border: "rgba(0,184,42,.3)"    },
  "In Progress":    { col: T.blueLt,   bg: "rgba(41,128,185,.12)", border: "rgba(41,128,185,.3)"  },
  Pending:          { col: T.orangeLt, bg: "rgba(211,84,0,.12)",   border: "rgba(211,84,0,.3)"    },
  Accepted:         { col: T.greenLt,  bg: "rgba(0,184,42,.1)",    border: "rgba(0,184,42,.25)"   },
  Rejected:         { col: T.redGlow,  bg: "rgba(0,184,42,.08)",   border: "rgba(0,184,42,.2)"    },
  ApprovalPending:  { col: T.goldLt,   bg: "rgba(100,221,23,.12)",  border: "rgba(100,221,23,.35)"  },
  Released:         { col: T.greenLt,  bg: "rgba(0,184,42,.12)",   border: "rgba(0,184,42,.3)"    },
}[s] || { col: T.muted, bg: "rgba(255,255,255,.05)", border: "rgba(255,255,255,.1)" });

function Badge({ label }) {
  const m = statusMeta(label);
  return (
    <span style={{ background: m.bg, border: `1px solid ${m.border}`, borderRadius: 4, padding: "3px 10px", fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: m.col, letterSpacing: 1, whiteSpace: "nowrap" }}>
      {label.toUpperCase()}
    </span>
  );
}

function OrnamentDivider({ opacity = .12 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, height: "0.5px", background: `linear-gradient(90deg,transparent,${T.gold})`, opacity }} />
      <svg width="10" height="10" viewBox="0 0 10 10" style={{ opacity, flexShrink: 0 }}>
        <path d="M5 1 L6 4 L9 4 L6.5 6 L7.5 9 L5 7 L2.5 9 L3.5 6 L1 4 L4 4 Z" fill={T.gold} />
      </svg>
      <div style={{ flex: 1, height: "0.5px", background: `linear-gradient(90deg,${T.gold},transparent)`, opacity }} />
    </div>
  );
}

function ProgressRing({ pct, size = 54, stroke = 3 }) {
  const r = (size - stroke) / 2, circ = 2 * Math.PI * r, offset = circ - (pct / 100) * circ;
  const col = pct === 100 ? T.greenLt : pct > 0 ? T.blueLt : T.muted;
  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(0,184,42,.08)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dashoffset 1s ease" }} />
      <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle"
        style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, fill: col, fontWeight: 700 }}>
        {pct}%
      </text>
    </svg>
  );
}

function formatTime(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

/* ── Milestone Approval Card ─────────────────────────────────────────────────── */
function MilestoneApprovalCard({ project, milestone, milestoneIndex, onApproved }) {
  /*
   * useWallet() returns the full wallet adapter object which implements the
   * AnchorWallet interface (publicKey + signTransaction + signAllTransactions).
   * clientApproveMilestoneOnChain wraps it in an AnchorProvider so we pass
   * the whole object rather than destructuring.
   */
  const wallet         = useWallet();
  const { connection } = useConnection();
  const [status,   setStatus]   = useState("idle"); // idle | signing | confirming | done | error
  const [errorMsg, setErrorMsg] = useState("");

  // PDA seeds stored in DB when the client originally funded the escrow
  const clientPubkey     = project.escrow?.clientWallet;
  const onChainProjectId = project.escrow?.projectId;
  const escrowReady      = !!(clientPubkey && onChainProjectId);

  const handleApprove = async () => {
    if (!wallet.publicKey) {
      setErrorMsg("Please connect your Solana wallet first.");
      setStatus("error");
      return;
    }
    if (!escrowReady) {
      setErrorMsg("Escrow metadata missing (clientWallet / projectId) — contact support.");
      setStatus("error");
      return;
    }

    setStatus("signing");
    setErrorMsg("");

    try {
      /* ── REAL ON-CHAIN CALL ────────────────────────────────────────────────
         clientApproveMilestoneOnChain(wallet, connection, clientPubkey, projectId, milestoneIndex)

         Derives the project PDA with the same seeds the admin used:
           ["project", clientPubkey, projectId]
         Then calls approve_milestone(milestoneIndex) on the program.

         On success this sets milestone.clientApproved = true on-chain.
         Once milestone.adminApproved is also true the admin can call
         release_milestone_payment and SOL is sent from the PDA.

         Returns: tx signature string (Anchor's .rpc() waits for confirmation)
      ──────────────────────────────────────────────────────────────────────── */
      const sig = await clientApproveMilestoneOnChain(
        wallet,             // full adapter — has signTransaction needed by AnchorProvider
        connection,
        clientPubkey,       // project.escrow.clientWallet  (PDA seed 2)
        onChainProjectId,   // project.escrow.projectId     (PDA seed 3)
        milestoneIndex,     // numeric array index — must match admin's call
      );

      setStatus("confirming");
      // Anchor's .rpc() already confirmed, but we do a belt-and-braces wait
      // before writing to the backend so the tx is definitely visible on-chain.
      await connection.confirmTransaction(sig, "confirmed");

      /* ── Sync to DB ───────────────────────────────────────────────────────
         recordMilestoneApproval posts to POST /escrow/:projectId/approve-milestone
         Body: { milestoneIndex, approvedBy: "client", txSig }
         The backend records the signature and may update milestone status.
      ──────────────────────────────────────────────────────────────────────── */
      await recordMilestoneApproval(project._id, {
        milestoneIndex,
        approvedBy: "client",
        txSig:      sig,
      });

      setStatus("done");
      onApproved(project._id, milestone._id);

    } catch (err) {
      console.error("Client on-chain approval failed:", err);
      const msg = err?.message || "";

      if (msg.includes("6010") || msg.includes("AlreadyApproved")) {
        // Client already approved on-chain (e.g. page reloaded after tx).
        // Sync the DB and mark done — no need to re-sign.
        try {
          await recordMilestoneApproval(project._id, {
            milestoneIndex,
            approvedBy: "client",
            txSig:      null,  // no new sig — already on-chain
          });
          setStatus("done");
          onApproved(project._id, milestone._id);
        } catch {
          setErrorMsg("Already approved on-chain but DB sync failed — refresh and try again.");
          setStatus("error");
        }
      } else if (msg.includes("0x1") || msg.includes("insufficient funds")) {
        setErrorMsg("Insufficient SOL in your wallet to pay transaction fees.");
        setStatus("error");
      } else {
        setErrorMsg(msg || "Transaction failed — check console for details.");
        setStatus("error");
      }
    }
  };

  /* ── Done ─────────────────────────────────────────────────────────────────── */
  if (status === "done") {
    return (
      <div style={{ background: "rgba(39,174,96,.08)", border: "1px solid rgba(39,174,96,.25)", borderRadius: 8, padding: "14px 16px", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 18 }}>✓</span>
        <div>
          <div style={{ fontFamily: "'Cinzel',serif", color: T.greenLt, fontSize: 11, letterSpacing: 1, marginBottom: 2 }}>
            Approval Signed On-Chain
          </div>
          <div style={{ fontFamily: "'Crimson Pro',serif", color: T.muted, fontSize: 13, fontStyle: "italic" }}>
            Your approval for "{milestone.title}" is recorded on Solana. The admin will now release payment.
          </div>
        </div>
      </div>
    );
  }

  /* ── Default ──────────────────────────────────────────────────────────────── */
  const canSign = wallet.publicKey && escrowReady;
  const busy    = status === "signing" || status === "confirming";

  return (
    <div style={{
      background: "linear-gradient(135deg, rgba(196,154,40,.08), rgba(196,154,40,.04))",
      border: "1px solid rgba(196,154,40,.3)",
      borderRadius: 8, padding: "16px 18px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <span style={{ animation: "pulse 1.4s ease-in-out infinite", display: "inline-block", color: T.goldLt, fontSize: 14 }}>◈</span>
        <span style={{ fontFamily: "'Cinzel',serif", color: T.goldLt, fontSize: 11, letterSpacing: 1 }}>Awaiting Your Approval</span>
      </div>

      <div style={{ fontFamily: "'Crimson Pro',serif", color: `${T.linen}99`, fontSize: 14, lineHeight: 1.6, marginBottom: 12, fontStyle: "italic" }}>
        The developer has marked <strong style={{ color: T.linen }}>{milestone.title}</strong> as complete.
        Sign on-chain to approve release of{" "}
        <strong style={{ color: T.goldLt }}>${Number(milestone.budget || 0).toLocaleString()}</strong> from escrow.
      </div>

      {!escrowReady && (
        <div style={{ fontFamily: "'JetBrains Mono',monospace", color: T.orangeLt, fontSize: 10, letterSpacing: 1, marginBottom: 10, opacity: .85 }}>
          ⚠ Escrow not initialised for this project — contact support
        </div>
      )}

      {!wallet.publicKey && (
        <div style={{ fontFamily: "'JetBrains Mono',monospace", color: T.orangeLt, fontSize: 10, letterSpacing: 1, marginBottom: 10, opacity: .8 }}>
          ⚠ Connect your wallet (navbar) to approve
        </div>
      )}

      {status === "error" && (
        <div style={{ fontFamily: "'JetBrains Mono',monospace", color: T.redGlow, fontSize: 10, letterSpacing: .5, marginBottom: 10 }}>
          ⊗ {errorMsg}
        </div>
      )}

      <button
        onClick={handleApprove}
        disabled={!canSign || busy}
        style={{
          background: canSign ? `linear-gradient(135deg, rgba(196,154,40,.25), rgba(196,154,40,.15))` : "rgba(245,237,214,.05)",
          border: `1px solid ${canSign ? "rgba(196,154,40,.5)" : "rgba(245,237,214,.1)"}`,
          borderRadius: 5, padding: "11px 22px",
          fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2,
          color: canSign ? T.goldLt : T.muted,
          cursor: canSign ? "pointer" : "not-allowed",
          transition: "all .2s", display: "flex", alignItems: "center", gap: 8,
          opacity: (!canSign || busy) ? 0.7 : 1,
        }}
        onMouseEnter={e => { if (canSign && !busy) e.currentTarget.style.background = "rgba(196,154,40,.3)"; }}
        onMouseLeave={e => { if (canSign && !busy) e.currentTarget.style.background = "linear-gradient(135deg, rgba(196,154,40,.25), rgba(196,154,40,.15))"; }}
      >
        {busy && <span style={{ animation: "spin .7s linear infinite", display: "inline-block" }}>◌</span>}
        {!busy && (
          <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
            <path d="M1 7.5 L9.5 7.5 L11 9 L2.5 9 Z" fill={T.goldLt}/>
            <path d="M1 4.5 L9.5 4.5 L11 6 L2.5 6 Z" fill={T.goldLt}/>
            <path d="M1 1.5 L9.5 1.5 L11 3 L2.5 3 Z" fill={T.goldLt}/>
          </svg>
        )}
        {status === "signing"    ? "Waiting for wallet…"
          : status === "confirming" ? "Confirming on Solana…"
          : "Approve & Sign On-Chain"}
      </button>

      <div style={{ fontFamily: "'JetBrains Mono',monospace", color: T.muted, fontSize: 8, letterSpacing: 1, marginTop: 10, opacity: .6 }}>
        ◎ Calls approve_milestone on Solana devnet · admin releases SOL after both parties approve
      </div>
    </div>
  );
}

/* ── Project Drawer ───────────────────────────────────────────────────────────── */
function ProjectDrawer({ project: p, onClose, onMilestoneReleased, socket, currentUser }) {
  const [messages,    setMessages]    = useState([]);
  const [input,       setInput]       = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [typingUser,  setTypingUser]  = useState(null);
  const [sending,     setSending]     = useState(false);
  const bottomRef   = useRef(null);
  const typingTimer = useRef(null);

  const canChat = ["Accepted", "In Progress", "Completed"].includes(p.status);
  const chatId  = typeof p.chatRoom === "string" ? p.chatRoom : p.chatRoom?._id;

  const pendingApproval = (p.milestones || [])
    .map((m, i) => ({ ...m, _arrayIndex: i }))
    .filter(m => m.status === "ApprovalPending");

  const doneMilestones  = (p.milestones || []).filter(m => m.status === "Released" || m.status === "Completed").length;
  const totalMilestones = (p.milestones || []).length;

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
    socket.on("newMessage",        msg          => { setMessages(prev => [...prev, msg]); setTypingUser(null); });
    socket.on("userTyping",        ({ userName }) => setTypingUser(userName));
    socket.on("userStoppedTyping", ()             => setTypingUser(null));
    return () => { socket.off("newMessage"); socket.off("userTyping"); socket.off("userStoppedTyping"); };
  }, [socket]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typingUser]);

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

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,.8)", backdropFilter: "blur(10px)", display: "flex", justifyContent: "flex-end", animation: "fadeIn .2s ease-out" }}
      onClick={onClose}
    >
      <div
        style={{ width: "100%", maxWidth: 560, background: T.navyMid, borderLeft: `1px solid rgba(0,255,51,.25)`, height: "100vh", overflowY: "auto", display: "flex", flexDirection: "column", animation: "slideIn .25s ease-out" }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: "22px 24px 16px", borderBottom: `1px solid rgba(0,255,51,.08)`, background: T.navyCard, flexShrink: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
            <div>
              <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.gold, fontSize: 9, letterSpacing: 3, marginBottom: 5, opacity: .75 }}>// PROJECT_DETAIL</div>
              <h2 style={{ fontFamily: "'Orbitron',sans-serif", color: T.linenLt, fontSize: 19, fontWeight: 900 }}>{p.title}</h2>
            </div>
            <button
              onClick={onClose}
              style={{ background: "none", border: `1px solid rgba(0,255,51,.15)`, borderRadius: 5, color: T.muted, padding: "5px 12px", cursor: "pointer", fontFamily: "'Share Tech Mono',monospace", fontSize: 10, transition: "all .2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = T.red; e.currentTarget.style.color = T.redGlow; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(0,255,51,.15)"; e.currentTarget.style.color = T.muted; }}
            >
              ✕ CLOSE
            </button>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <Badge label={p.status} />
            {pendingApproval.length > 0 && (
              <span style={{ background: "rgba(0,255,51,.12)", border: "1px solid rgba(0,255,51,.35)", borderRadius: 4, padding: "3px 10px", fontFamily: "'Share Tech Mono',monospace", fontSize: 9, color: T.goldLt, letterSpacing: 1, animation: "pulse 1.4s ease-in-out infinite" }}>
                {pendingApproval.length} MILESTONE{pendingApproval.length > 1 ? "S" : ""} NEED APPROVAL
              </span>
            )}
          </div>
          <p style={{ fontFamily: "'Share Tech Mono',monospace", color: `${T.linen}bb`, fontSize: 13, lineHeight: 1.6 }}>{p.description}</p>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 22 }}>

          {/* Budget */}
          <div>
            <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 9, letterSpacing: 2, marginBottom: 12 }}>// BUDGET</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { l: "Total Budget", v: `$${Number(p.totalBudget || 0).toLocaleString()}`, col: T.linen },
                { l: "Submitted",    v: new Date(p.createdAt).toLocaleDateString("en-GB"),  col: T.muted },
              ].map(s => (
                <div key={s.l} style={{ background: "rgba(0,255,51,.04)", borderRadius: 6, padding: "10px 12px" }}>
                  <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 8, letterSpacing: 1, marginBottom: 4 }}>{s.l}</div>
                  <div style={{ fontFamily: "'Orbitron',sans-serif", color: s.col, fontSize: 14, fontWeight: 700 }}>{s.v}</div>
                </div>
              ))}
            </div>
          </div>

          <OrnamentDivider />

          {/* Milestones */}
          {p.milestones?.length > 0 && (
            <div>
              <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 9, letterSpacing: 2, marginBottom: 14 }}>
                // MILESTONES ({doneMilestones}/{totalMilestones} released)
              </div>

              {pendingApproval.length > 0 && (
                <div style={{ marginBottom: 18, display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.goldLt, fontSize: 9, letterSpacing: 2, opacity: .8 }}>
                    ◈ ACTION REQUIRED
                  </div>
                  {pendingApproval.map(m => (
                    <MilestoneApprovalCard
                      key={m._id}
                      project={p}
                      milestone={m}
                      milestoneIndex={m._arrayIndex}
                      onApproved={onMilestoneReleased}
                    />
                  ))}
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {p.milestones.map((m, i) => {
                  const isReleased = m.status === "Released" || m.status === "Completed";
                  const isPending  = m.status === "ApprovalPending";
                  const dotCol     = isReleased ? T.greenLt : isPending ? T.goldLt : "rgba(0,255,51,.2)";
                  return (
                    <div key={m._id || i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                      <div style={{ width: 10, height: 10, borderRadius: "50%", flexShrink: 0, marginTop: 4, background: isReleased ? T.greenLt : "transparent", border: `2px solid ${dotCol}`, boxShadow: isReleased ? `0 0 8px ${T.green}55` : isPending ? `0 0 8px ${T.gold}44` : "none" }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: "'Share Tech Mono',monospace", color: isReleased ? T.linenLt : T.muted, fontSize: 14 }}>{m.title}</div>
                        <div style={{ display: "flex", gap: 12 }}>
                          <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 9, marginTop: 2 }}>${Number(m.budget || 0).toLocaleString()}</div>
                          {m.dueDate && <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 9, marginTop: 2 }}>Due {new Date(m.dueDate).toLocaleDateString("en-GB")}</div>}
                        </div>
                      </div>
                      <span style={{ fontFamily: "'Share Tech Mono',monospace", fontSize: 8, color: isReleased ? T.greenLt : isPending ? T.goldLt : T.muted, flexShrink: 0 }}>
                        {isReleased ? "✓ RELEASED" : isPending ? "◈ APPROVAL" : m.status?.toUpperCase() || "UPCOMING"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <OrnamentDivider />

          {/* Chat */}
          <div>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", color: T.muted, fontSize: 9, letterSpacing: 2, marginBottom: 14 }}>// MESSAGES</div>

            {!canChat ? (
              <div style={{ background: "rgba(211,84,0,.08)", border: "1px solid rgba(211,84,0,.2)", borderRadius: 8, padding: "16px 20px", textAlign: "center" }}>
                <div style={{ fontFamily: "'Cinzel',serif", color: T.orangeLt, fontSize: 11, letterSpacing: 2, marginBottom: 6 }}>PENDING REVIEW</div>
                <p style={{ fontFamily: "'Crimson Pro',serif", color: T.muted, fontSize: 14, fontStyle: "italic" }}>
                  Chat will unlock once the project is accepted.
                </p>
              </div>
            ) : chatLoading ? (
              <div style={{ fontFamily: "'JetBrains Mono',monospace", color: T.muted, fontSize: 11, textAlign: "center", padding: "20px 0" }}>Loading chat…</div>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14, maxHeight: 300, overflowY: "auto" }}>
                  {messages.length === 0 && (
                    <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 13, textAlign: "center", padding: "20px 0" }}>
                      No messages yet. Say hello!
                    </div>
                  )}
                  {messages.map((m, i) => {
                    const isMine = m.sender === currentUser?._id || m.sender?._id === currentUser?._id;
                    return (
                      <div key={m._id || i} className={isMine ? "msg-me" : "msg-dev"}>
                        <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.linen, fontSize: 14, lineHeight: 1.5 }}>{m.text}</div>
                        <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 8, marginTop: 4, textAlign: isMine ? "right" : "left" }}>
                          {isMine ? "You" : "Soul_Nani"} · {formatTime(m.createdAt)}
                        </div>
                      </div>
                    );
                  })}
                  {typingUser && (
                    <div className="msg-dev">
                      <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 13, fontStyle: "italic" }}>Soul_Nani is typing…</div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    className="field"
                    placeholder="Type a message…"
                    value={input}
                    onChange={handleTyping}
                    onKeyDown={e => { if (e.key === "Enter") send(); }}
                    style={{ flex: 1 }}
                  />
                  <button
                    onClick={send}
                    disabled={!input.trim() || sending}
                    style={{
                      background: `linear-gradient(135deg,${T.red},${T.redBrt})`, border: "none", borderRadius: 5, padding: "0 18px",
                      color: T.navy, fontFamily: "'Orbitron',sans-serif", fontSize: 10, cursor: "pointer", letterSpacing: 1, flexShrink: 0,
                      opacity: (!input.trim() || sending) ? 0.5 : 1,
                      fontWeight: 900,
                    }}
                  >
                    SEND
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Project Card ─────────────────────────────────────────────────────────────── */
function ProjectCard({ project: p, onClick }) {
  const sm = statusMeta(p.status);
  const releasedMilestones = (p.milestones || []).filter(m => m.status === "Released" || m.status === "Completed").length;
  const totalMilestones    = (p.milestones || []).length;
  const approvalNeeded     = (p.milestones || []).filter(m => m.status === "ApprovalPending").length;
  const progress           = totalMilestones > 0 ? Math.round((releasedMilestones / totalMilestones) * 100) : 0;

  return (
    <div className="project-card" onClick={onClick}>
      <div style={{ height: 3, background: `linear-gradient(90deg,${sm.col}66,transparent)` }} />
      <div style={{ padding: "18px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
          <div style={{ flex: 1, minWidth: 0, marginRight: 10 }}>
            <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 8, letterSpacing: 1, marginBottom: 4 }}>
              #{p._id?.slice(-5).toUpperCase()}
            </div>
            <h3 style={{ fontFamily: "'Orbitron',sans-serif", color: T.linenLt, fontSize: 16, fontWeight: 700, lineHeight: 1.25, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {p.title}
            </h3>
          </div>
          <ProgressRing pct={progress} />
        </div>

        <p style={{ fontFamily: "'Share Tech Mono',monospace", color: `${T.linen}66`, fontSize: 14, lineHeight: 1.6, marginBottom: 12, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {p.description}
        </p>

        <OrnamentDivider opacity={.07} />

        <div style={{ display: "flex", gap: 7, flexWrap: "wrap", margin: "12px 0" }}>
          <Badge label={p.status} />
          {approvalNeeded > 0 && (
            <span style={{ background: "rgba(0,255,51,.12)", border: "1px solid rgba(0,255,51,.35)", borderRadius: 4, padding: "3px 8px", fontFamily: "'Share Tech Mono',monospace", fontSize: 8, color: T.goldLt, animation: "pulse 1.4s ease-in-out infinite" }}>
              ◈ {approvalNeeded} APPROVAL{approvalNeeded > 1 ? "S" : ""} NEEDED
            </span>
          )}
          {p.chatRoom && p.status !== "Pending" && (
            <span style={{ background: "rgba(0,255,51,.08)", border: "1px solid rgba(0,255,51,.2)", borderRadius: 4, padding: "3px 8px", fontFamily: "'Share Tech Mono',monospace", fontSize: 8, color: T.greenLt }}>
              💬 CHAT ACTIVE
            </span>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 8 }}>
          <div>
            <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 8, letterSpacing: 1, marginBottom: 2 }}>BUDGET</div>
            <div style={{ fontFamily: "'Orbitron',sans-serif", color: T.linenLt, fontSize: 17, fontWeight: 700 }}>
              ${Number(p.totalBudget || 0).toLocaleString()}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 8, letterSpacing: 1, marginBottom: 2 }}>MILESTONES</div>
            <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 13, fontWeight: 600, color: T.muted }}>
              {releasedMilestones}/{totalMilestones}
            </div>
          </div>
        </div>

        <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 8 }}>
          SUBMITTED: {new Date(p.createdAt).toLocaleDateString("en-GB")}
        </div>
      </div>
      <div style={{ borderTop: `1px solid rgba(0,255,51,.06)`, padding: "10px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(0,255,51,.02)" }}>
        <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 8 }}>
          {releasedMilestones}/{totalMilestones} milestones released
        </div>
        <div style={{ fontFamily: "'Orbitron',sans-serif", color: T.red, fontSize: 9, letterSpacing: 1 }}>VIEW DETAILS →</div>
      </div>
    </div>
  );
}

/* ── Main Dashboard ───────────────────────────────────────────────────────────── */
export default function Dashboard() {
  const [projects,   setProjects]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");
  const [tab,        setTab]        = useState("All");
  const [activeProj, setActiveProj] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const currentUser = (() => { try { return JSON.parse(localStorage.getItem("clientUser")); } catch { return null; } })();
  const token  = localStorage.getItem("clientToken");
  const socket = useClientSocket(token);
  const [didAutoChat, setDidAutoChat] = useState(false);

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchMyProjects()
      .then(r => setProjects(r.data || []))
      .catch(() => setError("Failed to load projects. Please refresh."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (loading || didAutoChat) return;

    const wantsChat = location.state?.autoChat || new URLSearchParams(location.search).get("action") === "chat";
    if (wantsChat) {
      setDidAutoChat(true);
      // Clean query and state parameters so they don't open the chat again on reload
      window.history.replaceState({}, document.title, window.location.pathname);

      const generalProj = projects.find(p => p.title === "General Inquiry");
      if (generalProj) {
        setActiveProj(generalProj);
      } else {
        setLoading(true);
        submitProject({
          title: "General Inquiry",
          description: "General discussion regarding freelance inquiries and project collaborations.",
          totalBudget: 0,
          isGeneral: true,
        })
          .then(({ data }) => {
            setProjects(prev => [data, ...prev]);
            setActiveProj(data);
          })
          .catch(() => {
            setError("Failed to initialize conversation. Please contact me directly.");
          })
          .finally(() => setLoading(false));
      }
    }
  }, [loading, projects, location.state, location.search, didAutoChat]);

  const handleMilestoneReleased = (projectId, milestoneId) => {
    const updater = proj => ({
      ...proj,
      milestones: proj.milestones.map(m =>
        m._id === milestoneId ? { ...m, status: "Released" } : m
      ),
    });
    setProjects(prev => prev.map(p => p._id === projectId ? updater(p) : p));
    setActiveProj(prev => prev?._id === projectId ? updater(prev) : prev);
  };

  const TABS     = ["All", "Pending", "Accepted", "In Progress", "Completed", "Rejected"];
  const filtered = tab === "All" ? projects : projects.filter(p => p.status === tab);

  const totalBudget   = projects.reduce((a, p) => a + Number(p.totalBudget || 0), 0);
  const activeCount   = projects.filter(p => p.status === "In Progress").length;
  const pendingCount  = projects.filter(p => p.status === "Pending").length;
  const acceptedCount = projects.filter(p => p.status === "Accepted").length;
  const approvalCount = projects.reduce((n, p) => n + (p.milestones || []).filter(m => m.status === "ApprovalPending").length, 0);
  const counts        = TABS.reduce((acc, t) => ({ ...acc, [t]: t === "All" ? projects.length : projects.filter(p => p.status === t).length }), {});

  return (
    <div style={{ background: T.navy, minHeight: "100vh", color: "#fff", overflowX: "hidden", position: "relative" }}>
      <style>{GLOBAL}</style>
      <SpaceCanvas />
      <Navbar />

      {activeProj && (
        <ProjectDrawer
          project={activeProj}
          onClose={() => setActiveProj(null)}
          onMilestoneReleased={handleMilestoneReleased}
          socket={socket}
          currentUser={currentUser}
        />
      )}

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "88px 24px 60px", position: "relative", zIndex: 1 }}>

        {/* Welcome */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 20, marginBottom: 36, animation: "fadeUp .5s ease-out" }}>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <div style={{ width: 54, height: 54, borderRadius: "50%", background: `linear-gradient(135deg,${T.red}33,${T.gold}22)`, border: `2px solid rgba(0,255,51,.35)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Orbitron',sans-serif", fontSize: 16, color: T.gold, fontWeight: 700, flexShrink: 0 }}>
              {currentUser?.name?.slice(0, 2).toUpperCase() || "CL"}
            </div>
            <div>
              <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.gold, fontSize: 9, letterSpacing: 3, marginBottom: 5, opacity: .8 }}>// CLIENT_PORTAL</div>
              <h1 style={{ fontFamily: "'Orbitron',sans-serif", color: T.linenLt, fontSize: "clamp(20px,3vw,32px)", fontWeight: 900, marginBottom: 3 }}>
                Welcome back, {currentUser?.name?.split(" ")[0] || "Client"}
              </h1>
              <p style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 15 }}>{currentUser?.email}</p>
            </div>
          </div>
          <button className="cta-btn" onClick={() => navigate("/create-project")}>✦ Request New Project</button>
        </div>

        {/* Approval banner */}
        {approvalCount > 0 && (
          <div style={{ marginBottom: 24, padding: "14px 20px", background: "linear-gradient(135deg, rgba(0,255,51,.1), rgba(0,255,51,.05))", border: "1px solid rgba(0,255,51,.35)", borderRadius: 8, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", animation: "fadeUp .5s ease-out" }}>
            <span style={{ fontSize: 20, animation: "pulse 1.4s ease-in-out infinite", color: T.red }}>◈</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Orbitron',sans-serif", color: T.goldLt, fontSize: 12, letterSpacing: 2, marginBottom: 3 }}>
                ACTION REQUIRED — {approvalCount} Milestone{approvalCount > 1 ? "s" : ""} Awaiting Your Signature
              </div>
              <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 14 }}>
                The developer has completed work. Sign on-chain to allow fund release.
              </div>
            </div>
            <span style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 9, letterSpacing: 1 }}>
              Click a project card to approve →
            </span>
          </div>
        )}

        {error && (
          <div style={{ background: "rgba(0,255,51,.08)", border: `1px solid rgba(0,255,51,.25)`, borderRadius: 8, padding: "12px 16px", marginBottom: 24, fontFamily: "'Share Tech Mono',monospace", color: T.redGlow, fontSize: 14 }}>
            {error}
          </div>
        )}

        {/* Stat cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(190px,1fr))", gap: 14, marginBottom: 28, animation: "fadeUp .5s ease-out .1s both" }}>
          {[
            { label: "Total Projects",  value: loading ? "…" : projects.length,                   sub: "All time",           col: T.linen,    icon: "◇" },
            { label: "In Progress",     value: loading ? "…" : activeCount,                        sub: "Being built now",    col: T.blueLt,   icon: "◈" },
            { label: "Awaiting Start",  value: loading ? "…" : pendingCount + acceptedCount,       sub: "Pending / Accepted", col: T.orangeLt, icon: "✦" },
            { label: "Total Budget",    value: loading ? "…" : `$${totalBudget.toLocaleString()}`, sub: "Across all projects",col: T.greenLt,  icon: "◆" },
          ].map((s, i) => (
            <div key={i}
              style={{ background: T.navyCard, border: `1px solid rgba(0,255,51,.07)`, borderRadius: 8, padding: "20px 22px", position: "relative", overflow: "hidden", transition: "border-color .25s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = `${s.col}33`}
              onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(0,255,51,.07)"}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 9, letterSpacing: 2 }}>{s.label.toUpperCase()}</div>
                <span style={{ color: s.col, fontSize: 13, opacity: .6 }}>{s.icon}</span>
              </div>
              <div style={{ fontFamily: "'Orbitron',sans-serif", color: s.col, fontSize: 26, fontWeight: 900, marginBottom: 3 }}>{s.value}</div>
              <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 13 }}>{s.sub}</div>
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,${s.col}33,transparent)` }} />
            </div>
          ))}
        </div>

        {/* Projects grid */}
        <div style={{ animation: "fadeUp .5s ease-out .2s both" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14, marginBottom: 20 }}>
            <div>
              <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.gold, fontSize: 9, letterSpacing: 3, marginBottom: 5, opacity: .8 }}>// MY_PROJECTS</div>
              <h2 style={{ fontFamily: "'Orbitron',sans-serif", color: T.linenLt, fontSize: 22, fontWeight: 700 }}>Your Projects</h2>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {TABS.map(t => (
                <button key={t} className={`pill-tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
                  {t} <span style={{ marginLeft: 4, fontFamily: "'Share Tech Mono',monospace", fontSize: 8, background: "rgba(0,255,51,.08)", borderRadius: 10, padding: "1px 5px" }}>{counts[t]}</span>
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 16 }}>
              {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 280 }} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", background: T.navyCard, border: `1px solid rgba(0,255,51,.06)`, borderRadius: 10 }}>
              <div style={{ fontFamily: "'Orbitron',sans-serif", color: T.muted, fontSize: 36, opacity: .2, marginBottom: 12 }}>◇</div>
              <div style={{ fontFamily: "'Orbitron',sans-serif", color: T.muted, fontSize: 18, marginBottom: 16 }}>No projects here yet.</div>
              <button className="cta-btn" onClick={() => navigate("/create-project")}>✦ Start Your First Project</button>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 16 }}>
              {filtered.map(p => <ProjectCard key={p._id} project={p} onClick={() => setActiveProj(p)} />)}
            </div>
          )}
        </div>

        {/* Bottom banner */}
        <div style={{ marginTop: 32, background: `linear-gradient(135deg,rgba(0,255,51,.07),rgba(0,255,51,.05))`, border: `1px solid rgba(0,255,51,.2)`, borderRadius: 10, padding: "28px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20, animation: "fadeUp .5s ease-out .3s both" }}>
          <div>
            <div style={{ fontFamily: "'Share Tech Mono',monospace", color: T.gold, fontSize: 9, letterSpacing: 3, marginBottom: 6, opacity: .8 }}>// NEED_SOMETHING_BUILT</div>
            <h3 style={{ fontFamily: "'Orbitron',sans-serif", color: T.linenLt, fontSize: 19, fontWeight: 700, marginBottom: 5 }}>Ready to Build Something New?</h3>
            <p style={{ fontFamily: "'Share Tech Mono',monospace", color: T.muted, fontSize: 15 }}>Smart contracts, DeFi protocols, NFT platforms, full-stack dApps — I'm available.</p>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button className="cta-btn" onClick={() => navigate("/create-project")}>✦ New Project</button>
            <Link to="/" className="ghost-btn">View Services</Link>
          </div>
        </div>

      </div>
    </div>
  );
}