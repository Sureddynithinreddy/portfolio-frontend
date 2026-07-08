import { Link, useNavigate } from "react-router-dom";
import { WalletButton } from "./Solanawalletprovider";

const T = {
  black: "#050508",
  charcoal: "#141416",
  green: "#14F195",       // Solana Cyan/Green
  greenBrt: "#9945FF",    // Solana Purple
  greenGlow: "#14F195",   // Glow Cyan
  silver: "#ffffff",      // White
  greenLt: "#80ecff",
  muted: "#9ca3af",       // Gray
};

export default function Navbar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("clientToken");
  const user  = (() => { try { return JSON.parse(localStorage.getItem("clientUser")); } catch { return null; } })();
  const isLoggedIn = !!token && !!user;

  const handleLogout = () => {
    localStorage.removeItem("clientToken");
    localStorage.removeItem("clientUser");
    navigate("/login");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=JetBrains+Mono:wght@400;500&display=swap');

        .nav-link {
          font-family: 'Orbitron', sans-serif;
          font-size: 11px;
          letter-spacing: 2px;
          text-decoration: none;
          color: ${T.muted};
          transition: color .2s;
        }
        .nav-link:hover { color: ${T.green}; text-shadow: 0 0 8px ${T.green}; }

        .nav-btn {
          font-family: 'Orbitron', sans-serif;
          font-size: 10px;
          letter-spacing: 2px;
          border-radius: 4px;
          padding: 8px 20px;
          cursor: pointer;
          transition: all .2s;
          border: none;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .nav-btn-ghost {
          background: transparent;
          border: 1px solid rgba(255,255,255,.15);
          color: ${T.muted};
        }
        .nav-btn-ghost:hover { border-color: ${T.green}; color: ${T.green}; text-shadow: 0 0 6px ${T.green}; }

        .nav-btn-primary {
          background: linear-gradient(135deg, ${T.greenBrt}, ${T.green});
          color: #ffffff;
          font-weight: 700;
          box-shadow: 0 3px 14px rgba(20,241,149,.15);
        }
        .nav-btn-primary:hover {
          box-shadow: 0 5px 20px rgba(20,241,149,.3);
          transform: translateY(-1px);
        }
        .nav-btn-logout {
          background: transparent;
          border: 1px solid rgba(255,255,255,.15);
          color: ${T.muted};
          font-size: 9px;
        }
        .nav-btn-logout:hover {
          border-color: ${T.greenBrt};
          color: ${T.silver};
          background: rgba(255,255,255,.05);
        }
        .nav-divider {
          width: 1px;
          height: 20px;
          background: rgba(255,255,255,.1);
          flex-shrink: 0;
        }
      `}</style>

      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(10,10,14,0.92)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,.08)",
        padding: "0 28px",
        height: 64,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: "0 4px 20px rgba(0, 0, 0, 0.4)"
      }}>

        {/* Brand */}
        <Link to="/" style={{ textDecoration: "none" }}>
          <span style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 15,
            fontWeight: 900,
            color: T.silver,
            letterSpacing: 3,
            textShadow: `0 0 10px rgba(255,255,255,.3)`
          }}>
            ⟨⚡⟩ OmniDev
          </span>
        </Link>

        {/* Nav links */}
        <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
          <Link to="/" className="nav-link">Home</Link>
          <a href="#services" className="nav-link"
            onClick={e => {
              e.preventDefault();
              if (window.location.pathname !== "/") navigate("/?scroll=services");
              else document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
            }}>
            Services
          </a>
          {isLoggedIn && <Link to="/dashboard" className="nav-link">Dashboard</Link>}
        </div>

        {/* Right side: wallet + auth */}
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>

          {/* ◎ Solana Wallet Button — full-featured from SolanaWalletProvider */}
          <WalletButton />

          <div className="nav-divider" />

          {isLoggedIn ? (
            <>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, letterSpacing: 2, color: T.muted }}>
                {user?.name?.split(" ")[0]}
              </span>
              <Link to="/create-project" className="nav-btn nav-btn-primary">✦ Hire Me</Link>
              <button className="nav-btn nav-btn-logout" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login"  className="nav-btn nav-btn-ghost">Login</Link>
              <Link to="/signup" className="nav-btn nav-btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
}