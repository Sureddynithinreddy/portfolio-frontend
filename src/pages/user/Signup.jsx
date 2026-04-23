import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { clientSignup } from "../../apis/Clientapi";

const T = {
  navy:"#0C1824", navyMid:"#112233",
  red:"#9B1C1C", redBrt:"#C0392B", redGlow:"#E74C3C",
  linen:"#F5EDD6", linenLt:"#FBF6EC",
  gold:"#C49A28", goldLt:"#D4AA40",
  muted:"#8A9BAA",
};

const GLOBAL = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Cinzel:wght@400;600;700&family=JetBrains+Mono:wght@400;500&family=Crimson+Pro:ital,wght@0,400;0,500;1,400&display=swap');
  *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
  body { background:${T.navy}; }
  ::-webkit-scrollbar { width:4px; }
  ::-webkit-scrollbar-thumb { background:${T.red}; border-radius:2px; }
  @keyframes fadeUp { from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)} }
  input.field { background:rgba(245,237,214,.04); border:1px solid rgba(245,237,214,.1); border-radius:5px; padding:12px 16px; color:${T.linen}; font-family:'JetBrains Mono',monospace; font-size:13px; outline:none; width:100%; transition:border-color .2s,background .2s; }
  input.field:focus { border-color:rgba(155,28,28,.55); background:rgba(245,237,214,.06); }
  input.field::placeholder { color:${T.muted}; }
  input.field.err { border-color:rgba(231,76,60,.5); }
`;

export default function Signup() {
  const [name,     setName]     = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const navigate = useNavigate();

  const handleSignup = async () => {
    setError("");
    if (!name.trim())         return setError("Name is required.");
    if (!email.trim())        return setError("Email is required.");
    if (password.length < 6)  return setError("Password must be at least 6 characters.");
    if (password !== confirm)  return setError("Passwords do not match.");

    setLoading(true);
    try {
      const { data } = await clientSignup(name.trim(), email.trim(), password);
      localStorage.setItem("clientToken", data.token);
      localStorage.setItem("clientUser",  JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.msg || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{GLOBAL}</style>
      <div style={{ minHeight:"100vh", background:T.navy, display:"flex", alignItems:"center", justifyContent:"center", padding:"24px", position:"relative", overflow:"hidden" }}>

        <div style={{ position:"absolute", inset:0, backgroundImage:`repeating-linear-gradient(0deg,rgba(196,154,40,.04) 0,rgba(196,154,40,.04) 1px,transparent 1px,transparent 40px),repeating-linear-gradient(90deg,rgba(196,154,40,.04) 0,rgba(196,154,40,.04) 1px,transparent 1px,transparent 40px)`, pointerEvents:"none" }}/>
        <div style={{ position:"absolute", width:400, height:400, borderRadius:"50%", background:"radial-gradient(ellipse,rgba(155,28,28,0.08) 0%,transparent 70%)", top:"10%", left:"5%", pointerEvents:"none" }}/>
        <div style={{ position:"absolute", width:300, height:300, borderRadius:"50%", background:"radial-gradient(ellipse,rgba(196,154,40,0.06) 0%,transparent 70%)", bottom:"10%", right:"5%", pointerEvents:"none" }}/>

        <div style={{ width:"100%", maxWidth:440, position:"relative", zIndex:1, animation:"fadeUp .5s ease-out" }}>

          <div style={{ textAlign:"center", marginBottom:32 }}>
            <div style={{ fontFamily:"'Cinzel',serif", color:T.gold, fontSize:11, letterSpacing:4, opacity:.8, marginBottom:10 }}>// CREATE_ACCOUNT</div>
            <h1 style={{ fontFamily:"'Playfair Display',serif", color:T.linenLt, fontSize:32, fontWeight:900, marginBottom:8 }}>Join the Vault</h1>
            <p style={{ fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:15, fontStyle:"italic" }}>Create your client account to get started.</p>
          </div>

          <div style={{ background:T.navyMid, border:`1px solid rgba(196,154,40,.2)`, borderRadius:12, padding:"36px 32px", position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${T.red},${T.gold},transparent)` }}/>

            {[["tl","top:-1px","left:-1px","2px 0 0 2px"],["tr","top:-1px","right:-1px","2px 2px 0 0"],["bl","bottom:-1px","left:-1px","0 0 2px 2px"],["br","bottom:-1px","right:-1px","0 2px 2px 0"]].map(([k,t,l,bw]) => (
              <div key={k} style={{ position:"absolute", width:16, height:16, borderStyle:"solid", borderColor:T.gold, borderWidth:bw, [t.split(":")[0]]:t.split(":")[1], [l.split(":")[0]]:l.split(":")[1] }}/>
            ))}

            {error && (
              <div style={{ background:"rgba(192,57,43,.1)", border:`1px solid rgba(192,57,43,.3)`, borderRadius:6, padding:"10px 14px", marginBottom:20, fontFamily:"'Crimson Pro',serif", color:T.redGlow, fontSize:13, fontStyle:"italic" }}>
                ⚠ {error}
              </div>
            )}

            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              {[
                { label:"FULL NAME",        val:name,     set:setName,     type:"text",     ph:"Alex Morgan",         err: false },
                { label:"EMAIL ADDRESS",    val:email,    set:setEmail,    type:"email",    ph:"you@example.com",     err: false },
                { label:"PASSWORD",         val:password, set:setPassword, type:"password", ph:"Minimum 6 characters",err: error && password.length < 6 },
                { label:"CONFIRM PASSWORD", val:confirm,  set:setConfirm,  type:"password", ph:"Repeat your password", err: error && password !== confirm },
              ].map(({ label, val, set, type, ph, err }) => (
                <div key={label}>
                  <label style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2, display:"block", marginBottom:7 }}>{label}</label>
                  <input className={`field ${err ? "err" : ""}`} type={type} placeholder={ph} value={val}
                    onChange={e => set(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSignup()} />
                </div>
              ))}

              <button onClick={handleSignup} disabled={loading} style={{
                marginTop:4, background: loading ? "rgba(155,28,28,.4)" : `linear-gradient(135deg,${T.red},${T.redBrt})`,
                border:"none", borderRadius:5, padding:"14px", color:T.linen,
                fontFamily:"'Cinzel',serif", fontSize:11, fontWeight:700, letterSpacing:3,
                cursor: loading ? "not-allowed" : "pointer", transition:"all .25s",
                boxShadow: loading ? "none" : "0 4px 18px rgba(155,28,28,.3)",
              }}>
                {loading ? "CREATING ACCOUNT…" : "✦ CREATE ACCOUNT"}
              </button>
            </div>

            <div style={{ display:"flex", alignItems:"center", gap:10, margin:"22px 0" }}>
              <div style={{ flex:1, height:"0.5px", background:`linear-gradient(90deg,transparent,rgba(196,154,40,.3))` }}/>
              <span style={{ fontFamily:"'JetBrains Mono',monospace", color:T.muted, fontSize:9, letterSpacing:2 }}>OR</span>
              <div style={{ flex:1, height:"0.5px", background:`linear-gradient(90deg,rgba(196,154,40,.3),transparent)` }}/>
            </div>

            <p style={{ textAlign:"center", fontFamily:"'Crimson Pro',serif", color:T.muted, fontSize:14 }}>
              Already have an account?{" "}
              <Link to="/login" style={{ color:T.goldLt, textDecoration:"none", fontWeight:500 }}>Sign in →</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}