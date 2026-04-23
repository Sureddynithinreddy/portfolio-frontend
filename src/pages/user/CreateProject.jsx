import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { submitProject } from "../../apis/Clientapi";

const T = {
  navy:"#0C1824", navyMid:"#112233", navyLt:"#1A2E40", navyCard:"#0E1C2C",
  red:"#9B1C1C", redBrt:"#C0392B", redGlow:"#E74C3C",
  linen:"#F5EDD6", linenLt:"#FBF6EC",
  gold:"#C49A28", goldLt:"#D4AA40",
  muted:"#8A9BAA",
  green:"#27AE60", greenLt:"#2ECC71",
  blueLt:"#3498DB", orangeLt:"#E67E22",
};

const GLOBAL = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=Cinzel:wght@400;600;700&family=JetBrains+Mono:wght@400;500;700&family=Crimson+Pro:ital,wght@0,400;0,500;0,600;1,400&display=swap');
  *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
  body { background:${T.navy}; }
  ::-webkit-scrollbar { width:4px; }
  ::-webkit-scrollbar-track { background:${T.navy}; }
  ::-webkit-scrollbar-thumb { background:${T.red}; border-radius:2px; }
  @keyframes fadeUp { from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn { from{opacity:0}to{opacity:1} }

  input.field, textarea.field, select.field { background:rgba(245,237,214,.04); border:1px solid rgba(245,237,214,.1); border-radius:5px; padding:10px 14px; color:${T.linen}; font-family:'JetBrains Mono',monospace; font-size:12px; outline:none; width:100%; transition:border-color .2s; resize:none; }
  input.field:focus, textarea.field:focus, select.field:focus { border-color:rgba(155,28,28,.5); }
  input.field::placeholder, textarea.field::placeholder { color:${T.muted}; }
  select.field option { background:${T.navyMid}; color:${T.linen}; }

  .cta-btn { display:inline-flex; align-items:center; gap:8px; background:linear-gradient(135deg,${T.red},${T.redBrt}); border:none; border-radius:5px; padding:12px 28px; color:${T.linen}; font-family:'Cinzel',serif; font-size:11px; font-weight:600; letter-spacing:2px; cursor:pointer; transition:all .25s; box-shadow:0 4px 18px rgba(155,28,28,.3); }
  .cta-btn:hover:not(:disabled) { box-shadow:0 6px 24px rgba(192,57,43,.45); transform:translateY(-2px); }
  .cta-btn:disabled { opacity:0.55; cursor:not-allowed; }

  .ghost-btn { display:inline-flex; align-items:center; gap:8px; background:transparent; border:1px solid rgba(245,237,214,.15); border-radius:5px; padding:11px 22px; color:${T.muted}; font-family:'Cinzel',serif; font-size:10px; letter-spacing:2px; cursor:pointer; transition:all .2s; }
  .ghost-btn:hover { border-color:${T.gold}; color:${T.goldLt}; }

  .section-card { background:${T.navyCard}; border:1px solid rgba(245,237,214,.07); border-radius:10px; padding:28px 28px 24px; margin-bottom:20px; animation:fadeUp .4s ease-out both; }
  .field-label { font-family:'JetBrains Mono',monospace; color:${T.muted}; font-size:9px; letter-spacing:2px; display:block; margin-bottom:7px; }
  .field-required { color:${T.red}; margin-left:3px; }
  .step-tag { font-family:'JetBrains Mono',monospace; color:${T.gold}; font-size:9px; letter-spacing:3px; opacity:.8; margin-bottom:8px; display:block; }

  .milestone-card { background:rgba(245,237,214,.03); border:1px solid rgba(245,237,214,.08); border-radius:8px; padding:16px 18px; margin-bottom:12px; position:relative; transition:border-color .2s; }
  .milestone-card:hover { border-color:rgba(245,237,214,.14); }
  .milestone-num { font-family:'Cinzel',serif; color:${T.gold}; font-size:11px; letter-spacing:2px; margin-bottom:12px; display:block; }

  .remove-btn { position:absolute; top:14px; right:14px; background:none; border:1px solid rgba(192,57,43,.25); border-radius:4px; color:rgba(231,76,60,.6); padding:3px 8px; font-family:'JetBrains Mono',monospace; font-size:9px; cursor:pointer; transition:all .2s; }
  .remove-btn:hover { background:rgba(192,57,43,.1); border-color:${T.redGlow}; color:${T.redGlow}; }

  .add-milestone-btn { width:100%; background:rgba(245,237,214,.03); border:1px dashed rgba(245,237,214,.15); border-radius:8px; padding:14px; color:${T.muted}; font-family:'Cinzel',serif; font-size:10px; letter-spacing:2px; cursor:pointer; transition:all .2s; display:flex; align-items:center; justify-content:center; gap:8px; }
  .add-milestone-btn:hover { border-color:rgba(196,154,40,.3); color:${T.goldLt}; background:rgba(196,154,40,.04); }

  .budget-preview { background:rgba(245,237,214,.03); border:1px solid rgba(245,237,214,.08); border-radius:6px; padding:14px 18px; display:flex; justify-content:space-between; align-items:center; margin-top:14px; }

  .err-msg     { background:rgba(192,57,43,.1); border:1px solid rgba(192,57,43,.3); border-radius:6px; padding:12px 16px; color:${T.redGlow}; font-family:'Crimson Pro',serif; font-size:14px; font-style:italic; margin-bottom:20px; }
  .success-msg { background:rgba(39,174,96,.1); border:1px solid rgba(39,174,96,.3); border-radius:6px; padding:12px 16px; color:${T.greenLt}; font-family:'Crimson Pro',serif; font-size:14px; font-style:italic; margin-bottom:20px; }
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

export default function CreateProject() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ title:"", description:"", totalBudget:"" });
  const [milestones, setMilestones] = useState([EMPTY_MILESTONE()]);
  const [loading, setLoading]   = useState(false);
  const [error,   setError]     = useState("");
  const [success, setSuccess]   = useState("");

  const addMilestone    = ()         => setMilestones(ms => [...ms, EMPTY_MILESTONE()]);
  const removeMilestone = (i)        => setMilestones(ms => ms.filter((_, idx) => idx !== i));
  const updateMilestone = (i, k, v)  => setMilestones(ms => ms.map((m, idx) => idx === i ? { ...m, [k]: v } : m));

  const milestoneSum = milestones.reduce((sum, m) => sum + (Number(m.budget)||0), 0);

  const handleSubmit = async () => {
    setError("");
    if (!form.title.trim())       return setError("Project title is required.");
    if (!form.description.trim()) return setError("Description is required.");
    const budget = Number(form.totalBudget) || milestoneSum;
    if (!budget || budget <= 0)   return setError("Please enter a valid total budget.");

    const validMilestones = milestones.filter(m => m.title.trim());
    for (const m of validMilestones) {
      if (!m.budget || Number(m.budget) <= 0)
        return setError(`Please enter a budget for milestone "${m.title}".`);
    }

    setLoading(true);
    try {
      await submitProject({
        title:       form.title.trim(),
        description: form.description.trim(),
        totalBudget: budget,
        milestones:  validMilestones.map(m => ({
          title:       m.title.trim(),
          description: m.description.trim(),
          budget:      Number(m.budget),
          dueDate:     m.dueDate || undefined,
        })),
      });
      setSuccess("Project submitted! Soul_Nani will review and respond within 24 hours.");
      setTimeout(() => navigate("/dashboard"), 2200);
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to submit project. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background:T.navy, minHeight:"100vh", color:"#fff" }}>
      <style>{GLOBAL}</style>
      <Navbar/>

      <div style={{ maxWidth:760, margin:"0 auto", padding:"96px 24px 80px" }}>

        <div style={{ marginBottom:36, animation:"fadeUp .4s ease-out" }}>
          <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.gold, fontSize:9, letterSpacing:3, marginBottom:10, opacity:.8 }}>// NEW_PROJECT_REQUEST</div>
          <h1 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:"clamp(24px,4vw,38px)", fontWeight:900, lineHeight:1.15, marginBottom:12 }}>
            Start a New Project
          </h1>
          <p style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:16, fontStyle:"italic", lineHeight:1.7 }}>
            Fill in your project details and milestones below. I'll review your request and get back to you within 24 hours.
          </p>
        </div>

        {error   && <div className="err-msg">⚠ {error}</div>}
        {success && <div className="success-msg">✓ {success}</div>}

        {/* Step 1 */}
        <div className="section-card" style={{ animationDelay:".05s" }}>
          <span className="step-tag">// STEP_01 · PROJECT_DETAILS</span>
          <h2 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:20, fontWeight:700, marginBottom:20 }}>Project Overview</h2>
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
              <input className="field" type="number" placeholder={milestoneSum > 0 ? `Auto-calculated: $${milestoneSum.toLocaleString()}` : "e.g. 2500"} value={form.totalBudget} onChange={e => setForm({...form, totalBudget:e.target.value})}/>
              {milestoneSum > 0 && !form.totalBudget && (
                <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, marginTop:6 }}>↑ Auto-filled from milestone budgets. Override if needed.</div>
              )}
            </div>
          </div>
        </div>

        {/* Step 2 */}
        <div className="section-card" style={{ animationDelay:".1s" }}>
          <span className="step-tag">// STEP_02 · MILESTONES</span>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
            <h2 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:20, fontWeight:700 }}>Project Milestones</h2>
            <span style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:1, marginTop:4 }}>OPTIONAL BUT RECOMMENDED</span>
          </div>
          <p style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:14, fontStyle:"italic", marginBottom:22, lineHeight:1.6 }}>
            Break your project into milestones with individual budgets and due dates.
          </p>

          {milestones.map((m, i) => (
            <div className="milestone-card" key={i}>
              <span className="milestone-num">MILESTONE {String(i+1).padStart(2,"0")}</span>
              {milestones.length > 1 && <button className="remove-btn" onClick={() => removeMilestone(i)}>✕ REMOVE</button>}
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                <div>
                  <label className="field-label">MILESTONE TITLE</label>
                  <input className="field" placeholder="e.g. Smart Contract Architecture" value={m.title} onChange={e => updateMilestone(i,"title",e.target.value)}/>
                </div>
                <div>
                  <label className="field-label">DESCRIPTION</label>
                  <textarea className="field" rows={2} placeholder="What will be delivered at this milestone?" value={m.description} onChange={e => updateMilestone(i,"description",e.target.value)}/>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                  <div>
                    <label className="field-label">BUDGET (USD)</label>
                    <input className="field" type="number" placeholder="e.g. 500" value={m.budget} onChange={e => updateMilestone(i,"budget",e.target.value)}/>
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
                <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginBottom:4 }}>MILESTONE TOTAL</div>
                <div style={{ fontFamily:"'Cinzel',serif", color:T.greenLt, fontSize:20, fontWeight:700 }}>${milestoneSum.toLocaleString()}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, marginBottom:4 }}>MILESTONES</div>
                <div style={{ fontFamily:"'Cinzel',serif", color:T.muted, fontSize:18 }}>{milestones.filter(m=>m.title).length}</div>
              </div>
            </div>
          )}

          <button className="add-milestone-btn" onClick={addMilestone} style={{ marginTop:14 }}>✦ ADD MILESTONE</button>
        </div>

        <OrnamentDivider opacity={.12}/>

        <div style={{ display:"flex", gap:12, justifyContent:"flex-end", alignItems:"center", flexWrap:"wrap", animation:"fadeUp .4s ease-out .2s both" }}>
          <button className="ghost-btn" onClick={() => navigate("/dashboard")}>← BACK TO DASHBOARD</button>
          <button className="cta-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? "SUBMITTING…" : "✦ SUBMIT PROJECT REQUEST"}
          </button>
        </div>

        <div style={{ marginTop:28, background:`rgba(196,154,40,.05)`, border:`1px solid rgba(196,154,40,.15)`, borderRadius:8, padding:"16px 20px", animation:"fadeUp .4s ease-out .25s both" }}>
          <div style={{ fontFamily:"'JetBrains Mono',monospace", color:T.gold, fontSize:9, letterSpacing:3, opacity:.8, marginBottom:8 }}>// WHAT_HAPPENS_NEXT</div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {[
              "Your request is submitted and visible in your dashboard as Pending.",
              "Soul_Nani reviews it and accepts or declines within 24 hours.",
              "On acceptance, a private chat room opens so you can discuss details.",
              "Work begins once you've aligned on scope and payment schedule.",
            ].map((s, i) => (
              <div key={i} style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                <span style={{ fontFamily:"'JetBrains Mono',monospace", color:T.gold, fontSize:9, opacity:.6, flexShrink:0, marginTop:2 }}>0{i+1}.</span>
                <span style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:14, lineHeight:1.6 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}