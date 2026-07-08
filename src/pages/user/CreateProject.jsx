import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useConnection, useAnchorWallet } from "@solana/wallet-adapter-react";
import { PublicKey, SystemProgram, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { BN } from "@coral-xyz/anchor";
import Navbar from "../../components/Navbar";
import { submitProject, recordEscrowCreated } from "../../apis/Clientapi";
import { getProgram, findProjectPDA } from "../../utils/Solanaescrow";
import SpaceCanvas from "../../components/SpaceCanvas";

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
  body { background:${T.navy}; color:${T.linen}; }
  ::-webkit-scrollbar { width:4px; }
  ::-webkit-scrollbar-track { background:${T.navy}; }
  ::-webkit-scrollbar-thumb { background:${T.red}; border-radius:2px; }
  @keyframes fadeUp { from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn { from{opacity:0}to{opacity:1} }
  @keyframes spin   { to{transform:rotate(360deg)} }

  input.field, textarea.field, select.field { background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.08); border-radius:5px; padding:10px 14px; color:${T.linen}; font-family:'Share Tech Mono',monospace; font-size:12px; outline:none; width:100%; transition:border-color .2s; resize:none; }
  input.field:focus, textarea.field:focus, select.field:focus { border-color:rgba(20,241,149,.5); }
  input.field::placeholder, textarea.field::placeholder { color:${T.muted}; }
  select.field option { background:${T.navyMid}; color:${T.linen}; }

  .cta-btn { display:inline-flex; align-items:center; gap:8px; background:linear-gradient(135deg,${T.red},${T.redBrt}); border:none; border-radius:5px; padding:12px 28px; color:#FFFFFF; font-family:'Orbitron',sans-serif; font-size:11px; font-weight:900; letter-spacing:2px; cursor:pointer; transition:all .25s; box-shadow:0 4px 18px rgba(20,241,149,.25); }
  .cta-btn:hover:not(:disabled) { box-shadow:0 6px 24px rgba(20,241,149,.35); transform:translateY(-2px); }
  .cta-btn:disabled { opacity:0.55; cursor:not-allowed; }

  .ghost-btn { display:inline-flex; align-items:center; gap:8px; background:transparent; border:1px solid rgba(255,255,255,.15); border-radius:5px; padding:11px 22px; color:${T.muted}; font-family:'Orbitron',sans-serif; font-size:10px; letter-spacing:2px; cursor:pointer; transition:all .2s; }
  .ghost-btn:hover { border-color:${T.redBrt}; color:${T.redBrt}; }

  .section-card { background:${T.navyCard}; border:1px solid rgba(255,255,255,.08); border-radius:10px; padding:28px 28px 24px; margin-bottom:20px; animation:fadeUp .4s ease-out both; }
  .field-label { font-family:'Share Tech Mono',monospace; color:${T.muted}; font-size:9px; letter-spacing:2px; display:block; margin-bottom:7px; }
  .field-required { color:${T.red}; margin-left:3px; }
  .step-tag { font-family:'Share Tech Mono',monospace; color:${T.redBrt}; font-size:9px; letter-spacing:3px; opacity:.8; margin-bottom:8px; display:block; }

  .milestone-card { background:rgba(255,255,255,.02); border:1px solid rgba(255,255,255,.06); border-radius:8px; padding:16px 18px; margin-bottom:12px; position:relative; transition:border-color .2s; }
  .milestone-card:hover { border-color:rgba(20,241,149,.25); }
  .milestone-num { font-family:'Orbitron',sans-serif; color:${T.redBrt}; font-size:11px; letter-spacing:2px; margin-bottom:12px; display:block; font-weight:700; }

  .remove-btn { position:absolute; top:14px; right:14px; background:none; border:1px solid rgba(255,255,255,.15); border-radius:4px; color:rgba(255,255,255,.5); padding:3px 8px; font-family:'Share Tech Mono',monospace; font-size:9px; cursor:pointer; transition:all .2s; }
  .remove-btn:hover { background:rgba(255,255,255,.04); border-color:${T.redBrt}; color:${T.redBrt}; }

  .add-milestone-btn { width:100%; background:rgba(255,255,255,.02); border:1px dashed rgba(255,255,255,.08); border-radius:8px; padding:14px; color:${T.muted}; font-family:'Orbitron',sans-serif; font-size:10px; letter-spacing:2px; cursor:pointer; transition:all .2s; display:flex; align-items:center; justify-content:center; gap:8px; }
  .add-milestone-btn:hover { border-color:rgba(20,241,149,.3); color:${T.redBrt}; background:rgba(20,241,149,.04); }

  .budget-preview { background:rgba(255,255,255,.02); border:1px solid rgba(255,255,255,.06); border-radius:6px; padding:14px 18px; display:flex; justify-content:space-between; align-items:center; margin-top:14px; }

  .err-msg     { background:rgba(255,102,136,.08); border:1px solid rgba(255,102,136,.2); border-radius:6px; padding:12px 16px; color:#ff6688; font-family:'Share Tech Mono',monospace; font-size:14px; margin-bottom:20px; }
  .success-msg { background:rgba(20,241,149,.08); border:1px solid rgba(20,241,149,.25); border-radius:6px; padding:12px 16px; color:${T.greenLt}; font-family:'Share Tech Mono',monospace; font-size:14px; margin-bottom:20px; }
  .warn-msg    { background:rgba(255,170,68,.08); border:1px solid rgba(255,170,68,.25); border-radius:6px; padding:12px 16px; color:${T.orange}; font-family:'Share Tech Mono',monospace; font-size:14px; margin-bottom:20px; }

  .escrow-step { display:flex; align-items:flex-start; gap:12px; padding:12px 0; border-bottom:1px solid rgba(255,255,255,.06); }
  .escrow-step:last-child { border-bottom:none; }
  .escrow-step-num { font-family:'Orbitron',sans-serif; color:${T.redBrt}; font-size:13px; font-weight:700; width:24px; flex-shrink:0; }
`;

function OrnamentDivider({ opacity=.1 }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, margin:"20px 0" }}>
      <div style={{ flex:1, height:"0.5px", background:`linear-gradient(90deg,transparent,${T.gold})`, opacity }}/>
      <svg width="10" height="10" viewBox="0 0 10 10" style={{ opacity, flexShrink:0 }}>
        <path d="M5 1 L6 4 L9 4 L6.5 6 L7.5 9 L5 7 L2.5 9 L3.5 6 L1 4 L4 4 Z" fill={T.gold}/>
      </svg>
      <div style={{ flex:1, height:"0.5px", background:`linear-gradient(90deg,${T.gold},transparent)`, opacity }}/>
    </div>
  );
}

const EMPTY_MILESTONE = () => ({ title:"", description:"", budget:"", dueDate:"" });

const USD_TO_SOL    = 0.0055;
const usdToLamports = (usd) => Math.round(usd * USD_TO_SOL * LAMPORTS_PER_SOL);

const ADMIN_WALLET = import.meta.env.VITE_ADMIN_WALLET || "";

export default function CreateProject() {
  const navigate = useNavigate();

  const anchorWallet   = useAnchorWallet();
  const { connection } = useConnection();

  const connected = !!anchorWallet?.publicKey;
  const publicKey  = anchorWallet?.publicKey ?? null;

  const [form,       setForm]      = useState({ title:"", description:"", totalBudget:"" });
  const [milestones, setMilestones]= useState([EMPTY_MILESTONE()]);
  const [loading,    setLoading]   = useState(false);
  const [escrowStep, setEscrowStep]= useState("");
  const [error,      setError]     = useState("");
  const [success,    setSuccess]   = useState("");

  const addMilestone    = ()        => setMilestones(ms => [...ms, EMPTY_MILESTONE()]);
  const removeMilestone = (i)       => setMilestones(ms => ms.filter((_, idx) => idx !== i));
  const updateMilestone = (i, k, v) => setMilestones(ms => ms.map((m, idx) => idx === i ? { ...m, [k]: v } : m));

  const milestoneSum = milestones.reduce((sum, m) => sum + (Number(m.budget)||0), 0);
  const budgetUSD    = Number(form.totalBudget) || milestoneSum;

  // ── On-chain escrow ───────────────────────────────────────────────────────
  const createEscrowOnChain = async (mongoProjectId, validMilestones) => {
    if (!connected || !publicKey)
      throw new Error("Please connect your Solana wallet before submitting.");
    if (!ADMIN_WALLET)
      throw new Error("Admin wallet not configured. Contact support.");

    const program          = getProgram(anchorWallet, connection);
    const onChainProjectId = mongoProjectId.toString().slice(0, 64);

    const milestoneAmounts = validMilestones.map(m =>
      new BN(usdToLamports(Number(m.budget)))
    );

    const milestoneDescs = validMilestones.map(m =>
      (m.description.trim() || m.title.trim()).slice(0, 128)
    );

    const projectPDA = await findProjectPDA(publicKey.toString(), onChainProjectId);

    setEscrowStep("depositing");

    const sig = await program.methods
      .createProject(onChainProjectId, milestoneAmounts, milestoneDescs)
      .accounts({
        project:       projectPDA,
        client:        publicKey,
        admin:         new PublicKey(ADMIN_WALLET),
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    setEscrowStep("confirming");
    await connection.confirmTransaction(sig, "confirmed");

    return {
      sig,
      onChainProjectId,
      milestoneLamports: milestoneAmounts.map(b => b.toNumber()),
    };
  };

  // ── Sync on-chain result to backend ──────────────────────────────────────
  // FIX: was using raw axios.post(`/api/escrow/...`) — relative URL with no
  //      baseURL caused 404. Now uses recordEscrowCreated from Clientapi.js
  //      which uses the configured axios instance with the correct baseURL.
  const syncEscrowToBackend = async (mongoProjectId, { sig, onChainProjectId, milestoneLamports }) => {
    setEscrowStep("syncing");
    await recordEscrowCreated(mongoProjectId, {
      onChainProjectId,
      clientWallet:  publicKey.toString(),
      adminWallet:   ADMIN_WALLET,
      totalLamports: milestoneLamports.reduce((a, b) => a + b, 0),
      txSig:         sig,
      milestoneLamports,
    });
  };

  // ── Form submit ───────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setError("");
    setSuccess("");

    if (!form.title.trim())           return setError("Project title is required.");
    if (!form.description.trim())     return setError("Description is required.");
    if (!budgetUSD || budgetUSD <= 0) return setError("Please enter a valid total budget.");

    const validMilestones = milestones.filter(m => m.title.trim());
    for (const m of validMilestones) {
      if (!m.budget || Number(m.budget) <= 0)
        return setError(`Budget required for milestone "${m.title}".`);
    }
    if (validMilestones.length === 0)
      return setError("Add at least one milestone with a title and budget.");
    if (validMilestones.length > 10)
      return setError("Maximum 10 milestones allowed by the escrow program.");

    if (!connected)    return setError("Connect your Solana wallet to lock funds in escrow.");
    if (!ADMIN_WALLET) return setError("Admin wallet address not configured — contact support.");

    setLoading(true);
    let mongoProjectId = null;
    let activeStep     = "";

    try {
      activeStep = "submitting";
      setEscrowStep("submitting");

      const { data: projectData } = await submitProject({
        title:         form.title.trim(),
        description:   form.description.trim(),
        totalBudget:   budgetUSD,
        walletAddress: publicKey.toString(),
        milestones:    validMilestones.map(m => ({
          title:       m.title.trim(),
          description: m.description.trim(),
          budget:      Number(m.budget),
          dueDate:     m.dueDate || undefined,
        })),
      });

      const project  = projectData?._id ? projectData : projectData?.project;
      mongoProjectId = project?._id ?? project?.id;

      if (!mongoProjectId)
        throw new Error("Server did not return a project ID. Please try again.");

      activeStep = "depositing";
      const escrowResult = await createEscrowOnChain(mongoProjectId, validMilestones);

      activeStep = "syncing";
      await syncEscrowToBackend(mongoProjectId, escrowResult);

      setEscrowStep("done");
      setSuccess("Project submitted & escrow funded! Soul_Nani will review within 24 hours.");
      setTimeout(() => navigate("/dashboard"), 2400);

    } catch (err) {
      setEscrowStep("");

      if (err.message?.includes("User rejected") || err.message?.includes("rejected the request")) {
        setError("Transaction cancelled — funds were not locked. You can try again.");
        return;
      }

      if (mongoProjectId && (activeStep === "depositing" || activeStep === "confirming")) {
        setError(
          `On-chain transaction failed. Your project draft was saved (ID: ${mongoProjectId}). ` +
          `Please contact support or retry. Error: ${err.message}`
        );
        return;
      }

      setError(err.response?.data?.msg || err.message || "Failed to submit project.");
    } finally {
      setLoading(false);
    }
  };

  const escrowLabel = {
    submitting: "Saving project…",
    depositing: "Waiting for wallet signature…",
    confirming: "Confirming on Solana…",
    syncing:    "Syncing with server…",
    done:       "Escrow funded ✓",
  }[escrowStep] || "";

  return (
    <div style={{ background:T.navy, minHeight:"100vh", color:"#fff", position: "relative" }}>
      <style>{GLOBAL}</style>
      <SpaceCanvas />
      <Navbar/>

      <div style={{ maxWidth:760, margin:"0 auto", padding:"96px 24px 80px", position: "relative", zIndex: 1 }}>

        <div style={{ marginBottom:36, animation:"fadeUp .4s ease-out" }}>
          <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.gold, fontSize:9, letterSpacing:3, marginBottom:10, opacity:.8 }}>// NEW_PROJECT_REQUEST</div>
          <h1 style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:"clamp(24px,4vw,38px)", fontWeight:900, lineHeight:1.15, marginBottom:12 }}>
            Start a New Project
          </h1>
          <p style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:15, lineHeight:1.7 }}>
            Fill in your project details and milestones below. Funds are held in a Solana escrow program — released only when you approve each milestone.
          </p>
        </div>

        {!connected && (
          <div className="warn-msg">
            ◎ Connect your Solana wallet (top-right) before submitting — it's required to lock funds in escrow.
          </div>
        )}
        {!ADMIN_WALLET && (
          <div className="err-msg">
            ⚠ VITE_ADMIN_WALLET is not set in your .env file. Escrow cannot be created until this is configured.
          </div>
        )}

        {error   && <div className="err-msg">⚠ {error}</div>}
        {success && <div className="success-msg">✓ {success}</div>}

        {escrowStep && !success && escrowStep !== "" && (
          <div className="warn-msg" style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ display:"inline-block", animation:"spin .8s linear infinite", fontSize:14 }}>◌</span>
            {escrowLabel}
          </div>
        )}

        {/* Step 1 */}
        <div className="section-card" style={{ animationDelay:".05s" }}>
          <span className="step-tag">// STEP_01 · PROJECT_DETAILS</span>
          <h2 style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:20, fontWeight:700, marginBottom:20 }}>Project Overview</h2>
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            <div>
              <label className="field-label">PROJECT TITLE <span className="field-required">*</span></label>
              <input className="field" placeholder="e.g. DeFi Staking Platform" value={form.title} onChange={e => setForm({...form, title:e.target.value})}/>
            </div>
            <div>
              <label className="field-label">DESCRIPTION <span className="field-required">*</span></label>
              <textarea className="field" rows={5} placeholder="Describe your project — what you need built, key features, technical requirements..." value={form.description} onChange={e => setForm({...form, description:e.target.value})}/>
            </div>
            <div>
              <label className="field-label">TOTAL BUDGET (USD) <span className="field-required">*</span></label>
              <input
                className="field" type="number"
                placeholder={milestoneSum > 0 ? `Auto-calculated: $${milestoneSum.toLocaleString()}` : "e.g. 2500"}
                value={form.totalBudget}
                onChange={e => setForm({...form, totalBudget:e.target.value})}
              />
              {milestoneSum > 0 && !form.totalBudget && (
                <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:9, marginTop:6 }}>
                  ↑ Auto-filled from milestone budgets. Override if needed.
                </div>
              )}
              {budgetUSD > 0 && (
                <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.gold, fontSize:9, marginTop:6, opacity:.8 }}>
                  ◎ ≈ {(budgetUSD * USD_TO_SOL).toFixed(4)} SOL will be locked in escrow on submission
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Step 2 */}
        <div className="section-card" style={{ animationDelay:".1s" }}>
          <span className="step-tag">// STEP_02 · MILESTONES</span>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
            <h2 style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:20, fontWeight:700 }}>Project Milestones</h2>
            <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:9, letterSpacing:1, marginTop:4 }}>MAX 10 · REQUIRED FOR ESCROW</span>
          </div>
          <p style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:13, marginBottom:22, lineHeight:1.6 }}>
            Each milestone locks a portion of funds in the escrow program. Payment is released only after you approve completion.
          </p>

          {milestones.map((m, i) => (
            <div className="milestone-card" key={i}>
              <span className="milestone-num">MILESTONE {String(i+1).padStart(2,"0")}</span>
              {milestones.length > 1 && (
                <button className="remove-btn" onClick={() => removeMilestone(i)}>✕ REMOVE</button>
              )}
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                <div>
                  <label className="field-label">MILESTONE TITLE <span className="field-required">*</span></label>
                  <input className="field" placeholder="e.g. Smart Contract Architecture" value={m.title} onChange={e => updateMilestone(i,"title",e.target.value)}/>
                </div>
                <div>
                  <label className="field-label">DESCRIPTION</label>
                  <textarea className="field" rows={2} placeholder="What will be delivered at this milestone?" value={m.description} onChange={e => updateMilestone(i,"description",e.target.value)}/>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                  <div>
                    <label className="field-label">BUDGET (USD) <span className="field-required">*</span></label>
                    <input className="field" type="number" placeholder="e.g. 500" value={m.budget} onChange={e => updateMilestone(i,"budget",e.target.value)}/>
                    {Number(m.budget) > 0 && (
                      <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.gold, fontSize:8, marginTop:4, opacity:.7 }}>
                        ≈ {(Number(m.budget) * USD_TO_SOL).toFixed(4)} SOL
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="field-label">DUE DATE</label>
                    <input className="field" type="date" value={m.dueDate} onChange={e => updateMilestone(i,"dueDate",e.target.value)}/>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {milestoneSum > 0 && (
            <div className="budget-preview">
              <div>
                <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginBottom:4 }}>MILESTONE TOTAL</div>
                <div style={{ fontFamily:"'Orbitron',sans-serif", color:T.greenLt, fontSize:20, fontWeight:700 }}>${milestoneSum.toLocaleString()}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginBottom:4 }}>MILESTONES</div>
                <div style={{ fontFamily:"'Orbitron',sans-serif", color:T.muted, fontSize:18 }}>{milestones.filter(m=>m.title).length}</div>
              </div>
            </div>
          )}

          {milestones.length < 10 && (
            <button className="add-milestone-btn" onClick={addMilestone} style={{ marginTop:14 }}>✦ ADD MILESTONE</button>
          )}
        </div>

        {/* Step 3 */}
        <div className="section-card" style={{ animationDelay:".15s", borderColor:"rgba(0,255,51,.15)" }}>
          <span className="step-tag">// STEP_03 · ESCROW_&_PAYMENT</span>
          <h2 style={{ fontFamily:"'Orbitron',sans-serif", color:T.linenLt, fontSize:20, fontWeight:700, marginBottom:16 }}>How Escrow Works</h2>
          <div>
            {[
              ["01", "You submit the project form and your wallet signs a transaction that locks the full budget into the escrow smart contract (PDA)."],
              ["02", "Soul_Nani reviews and accepts the project. Work begins — your funds are safely locked on-chain, not with us."],
              ["03", "At each milestone, Soul_Nani marks it complete. You review the deliverable in your dashboard chat."],
              ["04", "You click Approve & Release on the milestone. The escrow program transfers that portion directly to Soul_Nani's wallet."],
              ["05", "If there's a dispute, either party can escalate — funds remain frozen until resolved on-chain."],
            ].map(([num, text]) => (
              <div className="escrow-step" key={num}>
                <span className="escrow-step-num">{num}</span>
                <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:14, lineHeight:1.65 }}>{text}</span>
              </div>
            ))}
          </div>

          {budgetUSD > 0 && connected && publicKey && (
            <div style={{ marginTop:18, background:"rgba(0,255,51,.06)", border:"1px solid rgba(0,255,51,.2)", borderRadius:8, padding:"14px 18px" }}>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.gold, fontSize:9, letterSpacing:2, marginBottom:10 }}>// ESCROW_PREVIEW</div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:8, letterSpacing:1, marginBottom:4 }}>YOUR WALLET</div>
                  <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.goldLt, fontSize:11 }}>
                    {publicKey.toString().slice(0,6)}…{publicKey.toString().slice(-4)}
                  </div>
                </div>
                <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.gold, fontSize:18 }}>→</div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:8, letterSpacing:1, marginBottom:4 }}>ESCROW AMOUNT</div>
                  <div style={{ fontFamily:"'Orbitron',sans-serif", color:T.greenLt, fontSize:18, fontWeight:700 }}>
                    {(budgetUSD * USD_TO_SOL).toFixed(4)} SOL
                  </div>
                  <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:8 }}>≈ ${budgetUSD.toLocaleString()} USD</div>
                </div>
              </div>
            </div>
          )}
        </div>

        <OrnamentDivider opacity={.12}/>

        <div style={{ display:"flex", gap:12, justifyContent:"flex-end", alignItems:"center", flexWrap:"wrap", animation:"fadeUp .4s ease-out .2s both" }}>
          <button className="ghost-btn" onClick={() => navigate("/dashboard")}>← BACK TO DASHBOARD</button>
          <button
            className="cta-btn"
            onClick={handleSubmit}
            disabled={loading || !connected || !ADMIN_WALLET}
            title={
              !connected    ? "Connect your Solana wallet first"  :
              !ADMIN_WALLET ? "Admin wallet not configured"        : ""
            }
          >
            {loading
              ? escrowStep === "submitting" ? "⏳ SAVING…"
              : escrowStep === "depositing" ? "⏳ SIGN IN WALLET…"
              : escrowStep === "confirming" ? "⏳ CONFIRMING…"
              : escrowStep === "syncing"    ? "⏳ SYNCING…"
              : "SUBMITTING…"
              : "✦ SUBMIT & LOCK ESCROW"}
          </button>
        </div>

        <div style={{ marginTop:28, background:"rgba(0,255,51,.05)", border:"1px solid rgba(0,255,51,.15)", borderRadius:8, padding:"16px 20px", animation:"fadeUp .4s ease-out .25s both" }}>
          <div style={{ fontFamily:"'Share Tech Mono',monospace", color:T.gold, fontSize:9, letterSpacing:3, opacity:.8, marginBottom:8 }}>// WHAT_HAPPENS_NEXT</div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {[
              "Your request is submitted and visible in your dashboard as Pending.",
              "Soul_Nani reviews it and accepts or declines within 24 hours.",
              "On acceptance, a private chat room opens so you can discuss details.",
              "Work begins once you've aligned on scope — funds are already secured in escrow.",
            ].map((s, i) => (
              <div key={i} style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.gold, fontSize:9, opacity:.6, flexShrink:0, marginTop:2 }}>0{i+1}.</span>
                <span style={{ fontFamily:"'Share Tech Mono',monospace", color:T.muted, fontSize:14, lineHeight:1.65 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}