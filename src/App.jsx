import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SolanaWalletProvider } from "./components/Solanawalletprovider"; // ← wrap everything

import Home          from "./pages/user/Home";
import Login         from "./pages/user/Login";
import Signup        from "./pages/user/Signup";
import Dashboard     from "./pages/user/Dashboard";
import CreateProject from "./pages/user/CreateProject";

// ── Client guard — must be logged in ─────────────────────────────────────────
function ClientRoute({ children }) {
  const token = localStorage.getItem("clientToken");
  const user  = (() => { try { return JSON.parse(localStorage.getItem("clientUser")); } catch { return null; } })();
  if (!token || !user) return <Navigate to="/login" replace />;
  return children;
}

// ── Redirect logged-in clients away from login/signup ────────────────────────
function GuestRoute({ children }) {
  const token = localStorage.getItem("clientToken");
  if (token) return <Navigate to="/dashboard" replace />;
  return children;
}

function App() {
  return (
    // SolanaWalletProvider must wrap BrowserRouter so every route
    // (including Navbar's WalletButton) can call useWallet() / useConnection()
    <SolanaWalletProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/"        element={<Home />} />
          <Route path="/login"   element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/signup"  element={<GuestRoute><Signup /></GuestRoute>} />

          {/* Protected client routes */}
          <Route path="/dashboard"       element={<ClientRoute><Dashboard /></ClientRoute>} />
          <Route path="/create-project"  element={<ClientRoute><CreateProject /></ClientRoute>} />

          {/* Admin */}


          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SolanaWalletProvider>
  );
}

export default App;