import { Link, useNavigate } from "react-router-dom";

const T = {
  navy: "#0C1824", navyMid: "#112233",
  red: "#9B1C1C", redBrt: "#C0392B",
  linen: "#F5EDD6", gold: "#C49A28", goldLt: "#D4AA40",
  muted: "#8A9BAA",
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
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        .nav-link {
          font-family: 'Cinzel', serif;
          font-size: 11px;
          letter-spacing: 2px;
          text-decoration: none;
          color: ${T.muted};
          transition: color .2s;
        }
        .nav-link:hover { color: ${T.linen}; }
        .nav-btn {
          font-family: 'Cinzel', serif;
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
        }
        .nav-btn-ghost {
          background: transparent;
          border: 1px solid rgba(245,237,214,.18);
          color: ${T.muted};
        }
        .nav-btn-ghost:hover {
          border-color: ${T.gold};
          color: ${T.goldLt};
        }
        .nav-btn-primary {
          background: linear-gradient(135deg, ${T.red}, ${T.redBrt});
          color: ${T.linen};
          box-shadow: 0 3px 14px rgba(155,28,28,.3);
        }
        .nav-btn-primary:hover {
          box-shadow: 0 5px 20px rgba(192,57,43,.45);
          transform: translateY(-1px);
        }
        .nav-btn-logout {
          background: transparent;
          border: 1px solid rgba(155,28,28,.3);
          color: rgba(231,76,60,.7);
          font-size: 9px;
        }
        .nav-btn-logout:hover {
          border-color: ${T.redBrt};
          color: #E74C3C;
          background: rgba(155,28,28,.08);
        }
      `}</style>

      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(12,24,36,0.92)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(196,154,40,.12)",
        padding: "0 28px",
        height: 64,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>

        {/* Brand */}
        <Link to="/" style={{ textDecoration: "none" }}>
          <span style={{
            fontFamily: "'Cinzel', serif",
            fontSize: 15, fontWeight: 700,
            color: T.gold, letterSpacing: 3,
          }}>
            ⟨/⟩ DevSoul
          </span>
        </Link>

        {/* Nav links */}
        <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
          <Link to="/" className="nav-link">Home</Link>
          <a href="#services" className="nav-link"
            onClick={e => {
              e.preventDefault();
              if (window.location.pathname !== "/") {
                navigate("/?scroll=services");
              } else {
                document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
              }
            }}>
            Services
          </a>
          {isLoggedIn && (
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
          )}
        </div>

        {/* Auth buttons */}
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {isLoggedIn ? (
            <>
              <span style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 9, letterSpacing: 2,
                color: T.muted,
              }}>
                {user?.name?.split(" ")[0]}
              </span>
              {/* ── KEY FIX: route is /create-project ── */}
              <Link to="/create-project" className="nav-btn nav-btn-primary">
                ✦ Hire Me
              </Link>
              <button className="nav-btn nav-btn-logout" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-btn nav-btn-ghost">Login</Link>
              <Link to="/signup" className="nav-btn nav-btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
}