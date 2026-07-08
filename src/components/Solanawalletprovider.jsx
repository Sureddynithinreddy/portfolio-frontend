/**
 * SolanaWalletProvider.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Drop-in Solana wallet integration for the Soul_Nani admin panel.
 *
 * SETUP:
 *   npm install @solana/wallet-adapter-react \
 *               @solana/wallet-adapter-react-ui \
 *               @solana/wallet-adapter-wallets \
 *               @solana/wallet-adapter-base \
 *               @solana/web3.js
 *
 * USAGE in App.jsx:
 *   import { SolanaWalletProvider } from "./SolanaWalletProvider";
 *   // wrap your <BrowserRouter> with <SolanaWalletProvider>
 *
 * USAGE anywhere else:
 *   import { WalletButton } from "./SolanaWalletProvider";
 *   // renders the custom-styled connect / connected button
 */

import { useMemo, useState, useRef, useEffect, useCallback } from "react";
import { clusterApiUrl }              from "@solana/web3.js";
import { ConnectionProvider, WalletProvider, useWallet } from "@solana/wallet-adapter-react";
import { WalletAdapterNetwork }        from "@solana/wallet-adapter-base";

import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-solflare";

// ─── Styles ──────────────────────────────────────────────────────────────────
// These are injected once into <head> so every instance of WalletButton shares them.
const WALLET_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700&display=swap');

  /* ── Trigger button ── */
  .swb-btn {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: 'Orbitron', monospace;
    font-size: 8px;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    padding: 9px 16px;
    border-radius: 2px;
    cursor: pointer;
    transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
    border: 1px solid;
    white-space: nowrap;
    outline: none;
    overflow: hidden;
    flex-shrink: 0;
  }
  .swb-btn::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 60%);
    pointer-events: none;
  }

  /* disconnected state */
  .swb-btn.disconnected {
    background: rgba(0,102,255,0.07);
    border-color: rgba(0,102,255,0.28);
    color: #4488ff;
    box-shadow: 0 0 0 0 rgba(0,102,255,0);
  }
  .swb-btn.disconnected:hover {
    background: rgba(0,102,255,0.15);
    border-color: rgba(0,102,255,0.55);
    box-shadow: 0 0 18px rgba(0,102,255,0.25);
    transform: translateY(-1px);
  }
  .swb-btn.disconnected:active { transform: translateY(0); }

  /* connected state */
  .swb-btn.connected {
    background: rgba(0,200,100,0.07);
    border-color: rgba(0,200,100,0.3);
    color: #00dd77;
  }
  .swb-btn.connected:hover {
    background: rgba(0,200,100,0.14);
    border-color: rgba(0,200,100,0.5);
    box-shadow: 0 0 16px rgba(0,200,100,0.2);
    transform: translateY(-1px);
  }

  /* connecting / loading pulse */
  .swb-btn.connecting {
    background: rgba(196,154,40,0.07);
    border-color: rgba(196,154,40,0.3);
    color: #d4aa40;
    cursor: wait;
  }

  /* ── Pulse dot ── */
  .swb-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .swb-dot.off  { background: rgba(0,102,255,0.5); }
  .swb-dot.on   { background: #00dd77; box-shadow: 0 0 6px #00dd77; animation: swbPulse 2s ease-in-out infinite; }
  .swb-dot.wait { background: #d4aa40; box-shadow: 0 0 6px #d4aa40; animation: swbPulse 0.8s ease-in-out infinite; }
  @keyframes swbPulse { 0%,100%{opacity:1} 50%{opacity:0.35} }

  /* ── Dropdown panel ── */
  .swb-dropdown {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    width: 260px;
    background: rgba(4, 8, 20, 0.97);
    border: 1px solid rgba(0,102,255,0.22);
    border-radius: 3px;
    box-shadow: 0 16px 48px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,102,255,0.08);
    backdrop-filter: blur(20px);
    z-index: 9999;
    overflow: hidden;
    animation: swbSlideIn 0.18s cubic-bezier(0.16,1,0.3,1) both;
  }
  @keyframes swbSlideIn {
    from { opacity: 0; transform: translateY(-6px) scale(0.98); }
    to   { opacity: 1; transform: translateY(0)    scale(1); }
  }

  /* top accent */
  .swb-dropdown::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1.5px;
    background: linear-gradient(90deg, #0066ff, rgba(0,200,100,0.6), transparent);
  }

  /* ── Dropdown header ── */
  .swb-dd-header {
    padding: 14px 16px 12px;
    border-bottom: 1px solid rgba(0,102,255,0.1);
    background: rgba(0,102,255,0.03);
  }
  .swb-dd-label {
    font-family: 'Orbitron', monospace;
    font-size: 7px;
    letter-spacing: 0.35em;
    color: rgba(0,140,255,0.5);
    text-transform: uppercase;
    display: block;
    margin-bottom: 6px;
  }
  .swb-dd-wallet-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .swb-dd-wallet-icon {
    width: 20px;
    height: 20px;
    border-radius: 4px;
    object-fit: contain;
    background: rgba(0,102,255,0.08);
    border: 1px solid rgba(0,102,255,0.15);
    padding: 2px;
    flex-shrink: 0;
  }
  .swb-dd-wallet-name {
    font-family: 'Orbitron', monospace;
    font-size: 9px;
    letter-spacing: 0.15em;
    color: #c8d8ff;
  }
  .swb-dd-network {
    margin-left: auto;
    font-family: 'Orbitron', monospace;
    font-size: 6.5px;
    letter-spacing: 0.2em;
    color: rgba(0,200,100,0.6);
    background: rgba(0,200,100,0.06);
    border: 1px solid rgba(0,200,100,0.18);
    border-radius: 2px;
    padding: 2px 6px;
  }

  /* ── Address block ── */
  .swb-dd-address-wrap {
    padding: 12px 16px;
    border-bottom: 1px solid rgba(0,102,255,0.08);
  }
  .swb-dd-address-label {
    font-family: 'Orbitron', monospace;
    font-size: 7px;
    letter-spacing: 0.3em;
    color: rgba(0,100,200,0.4);
    text-transform: uppercase;
    display: block;
    margin-bottom: 6px;
  }
  .swb-dd-address {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 11px;
    color: #a8c8ff;
    letter-spacing: 0.04em;
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .swb-copy-btn {
    background: none;
    border: 1px solid rgba(0,102,255,0.18);
    border-radius: 2px;
    color: rgba(0,140,255,0.5);
    font-family: 'Orbitron', monospace;
    font-size: 6.5px;
    letter-spacing: 0.18em;
    padding: 3px 7px;
    cursor: pointer;
    transition: all 0.15s;
    text-transform: uppercase;
  }
  .swb-copy-btn:hover { border-color: rgba(0,102,255,0.4); color: #4488ff; background: rgba(0,102,255,0.06); }
  .swb-copy-btn.copied { color: #00dd77; border-color: rgba(0,200,100,0.3); }

  /* ── Explorer link ── */
  .swb-explorer-link {
    display: block;
    padding: 8px 16px;
    font-family: 'Orbitron', monospace;
    font-size: 7.5px;
    letter-spacing: 0.2em;
    color: rgba(0,140,255,0.45);
    text-decoration: none;
    text-transform: uppercase;
    border-bottom: 1px solid rgba(0,102,255,0.08);
    transition: all 0.15s;
  }
  .swb-explorer-link:hover { color: #4488ff; background: rgba(0,102,255,0.04); }

  /* ── Wallet list (for initial connect) ── */
  .swb-wallet-list {
    padding: 8px 0;
  }
  .swb-wallet-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    cursor: pointer;
    transition: background 0.15s;
    border: none;
    background: none;
    width: 100%;
    text-align: left;
  }
  .swb-wallet-item:hover { background: rgba(0,102,255,0.06); }
  .swb-wallet-item img {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    object-fit: contain;
    background: rgba(255,255,255,0.05);
    padding: 2px;
    border: 1px solid rgba(255,255,255,0.08);
    flex-shrink: 0;
  }
  .swb-wallet-item-name {
    font-family: 'Orbitron', monospace;
    font-size: 9px;
    letter-spacing: 0.16em;
    color: #c8d8ff;
    flex: 1;
  }
  .swb-wallet-item-detected {
    font-family: 'Orbitron', monospace;
    font-size: 6.5px;
    letter-spacing: 0.14em;
    color: rgba(0,200,100,0.55);
    background: rgba(0,200,100,0.06);
    border: 1px solid rgba(0,200,100,0.16);
    border-radius: 2px;
    padding: 2px 6px;
  }
  .swb-wallet-item-arrow {
    color: rgba(0,102,255,0.3);
    font-size: 10px;
    transition: transform 0.15s;
  }
  .swb-wallet-item:hover .swb-wallet-item-arrow { transform: translateX(2px); color: #4488ff; }

  /* ── Disconnect button ── */
  .swb-disconnect-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 11px 16px;
    background: none;
    border: none;
    border-top: 1px solid rgba(0,102,255,0.08);
    color: rgba(255,60,80,0.55);
    font-family: 'Orbitron', monospace;
    font-size: 8px;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 0.15s;
    text-align: left;
  }
  .swb-disconnect-btn:hover { background: rgba(255,60,80,0.05); color: #ff6688; }

  /* ── No wallet detected notice ── */
  .swb-no-wallet {
    padding: 16px;
    text-align: center;
    font-family: 'Orbitron', monospace;
    font-size: 8px;
    letter-spacing: 0.2em;
    color: rgba(100,130,200,0.4);
    font-style: italic;
    border-top: 1px solid rgba(0,102,255,0.08);
  }
  .swb-no-wallet a {
    display: block;
    margin-top: 8px;
    color: rgba(0,140,255,0.5);
    text-decoration: none;
    letter-spacing: 0.14em;
    font-size: 7.5px;
    transition: color 0.15s;
  }
  .swb-no-wallet a:hover { color: #4488ff; }

  /* ── Wrapper (for positioning context) ── */
  .swb-wrap {
    position: relative;
    display: inline-block;
  }
`;

let stylesInjected = false;
function injectStyles() {
  if (stylesInjected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.textContent = WALLET_STYLES;
  document.head.appendChild(el);
  stylesInjected = true;
}

// ─── Network config ───────────────────────────────────────────────────────────
const NETWORK    = WalletAdapterNetwork.Devnet;
const NETWORK_LABEL = "Devnet";

// ─── Provider component ───────────────────────────────────────────────────────
export function SolanaWalletProvider({ children }) {
  const endpoint = useMemo(() => clusterApiUrl(NETWORK), []);
  const wallets  = useMemo(() => [
    new PhantomWalletAdapter(),
    new SolflareWalletAdapter({ network: NETWORK }),
  ], []);

  return (
    <ConnectionProvider endpoint={endpoint}>
    <WalletProvider wallets={wallets} autoConnect>
      {children}
    </WalletProvider>
  </ConnectionProvider>
  );
}

// ─── Truncate helper ──────────────────────────────────────────────────────────
function truncate(pubkey) {
  const s = pubkey.toBase58();
  return `${s.slice(0, 4)}…${s.slice(-4)}`;
}

// ─── Custom WalletButton ──────────────────────────────────────────────────────
/**
 * Drop this anywhere in the admin panel.
 * It handles its own connection state, copy-to-clipboard, and disconnect.
 */
export function WalletButton() {
  injectStyles();

  const {
    wallet, wallets, publicKey,
    connected, connecting, disconnect, select,
  } = useWallet();

  const [open,   setOpen]   = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleCopy = useCallback(() => {
    if (!publicKey) return;
    navigator.clipboard.writeText(publicKey.toBase58()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }, [publicKey]);

  const handleSelectWallet = useCallback((walletName) => {
    select(walletName);
    setOpen(false);
  }, [select]);

  const handleDisconnect = useCallback(() => {
    disconnect();
    setOpen(false);
  }, [disconnect]);

  // ── Button label & state class ───────────────────────────────────────────
  let btnClass = "swb-btn ";
  let dotClass = "swb-dot ";
  let label    = "";

  if (connecting) {
    btnClass += "connecting";
    dotClass += "wait";
    label     = "Connecting…";
  } else if (connected && publicKey) {
    btnClass += "connected";
    dotClass += "on";
    label     = truncate(publicKey);
  } else {
    btnClass += "disconnected";
    dotClass += "off";
    label     = "Connect Wallet";
  }

  // ── Detected / installed wallets only ───────────────────────────────────
  const readyWallets = wallets.filter(
    w => w.readyState === "Installed" || w.readyState === "Loadable"
  );

  return (
    <div className="swb-wrap" ref={wrapRef}>
      <button
        className={btnClass}
        onClick={() => setOpen(o => !o)}
        disabled={connecting}
        aria-label="Solana wallet"
      >
        <span className={dotClass} />
        {/* Wallet icon when connected */}
        {connected && wallet?.adapter?.icon && (
          <img
            src={wallet.adapter.icon}
            alt={wallet.adapter.name}
            style={{ width: 12, height: 12, borderRadius: 3, objectFit: "contain" }}
          />
        )}
        {/* Sol icon when disconnected */}
        {!connected && !connecting && (
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <path d="M4 17.5h13.5l2.5-2H6.5L4 17.5Z" fill="currentColor" opacity=".9"/>
            <path d="M4 12h13.5l2.5-2H6.5L4 12Z"    fill="currentColor" opacity=".7"/>
            <path d="M4 6.5h13.5L20 4.5H6.5L4 6.5Z" fill="currentColor" opacity=".5"/>
          </svg>
        )}
        {label}
        <span style={{
          fontSize: 8, opacity: 0.5,
          transform: open ? "rotate(180deg)" : "rotate(0)",
          transition: "transform 0.2s",
          display: "inline-block",
          marginLeft: 2,
        }}>▾</span>
      </button>

      {open && (
        <div className="swb-dropdown">

          {/* ── CONNECTED view ─────────────────────────────────────────── */}
          {connected && publicKey ? (
            <>
              <div className="swb-dd-header">
                <span className="swb-dd-label">// connected wallet</span>
                <div className="swb-dd-wallet-row">
                  {wallet?.adapter?.icon && (
                    <img
                      src={wallet.adapter.icon}
                      alt={wallet.adapter.name}
                      className="swb-dd-wallet-icon"
                    />
                  )}
                  <span className="swb-dd-wallet-name">
                    {wallet?.adapter?.name || "Wallet"}
                  </span>
                  <span className="swb-dd-network">{NETWORK_LABEL}</span>
                </div>
              </div>

              <div className="swb-dd-address-wrap">
                <span className="swb-dd-address-label">// public key</span>
                <div className="swb-dd-address">
                  <span style={{ wordBreak: "break-all", fontSize: 10 }}>
                    {publicKey.toBase58().slice(0, 16)}…{publicKey.toBase58().slice(-8)}
                  </span>
                  <button
                    className={`swb-copy-btn ${copied ? "copied" : ""}`}
                    onClick={handleCopy}
                  >
                    {copied ? "✓ Copied" : "Copy"}
                  </button>
                </div>
              </div>

              <a
                href={`https://explorer.solana.com/address/${publicKey.toBase58()}?cluster=devnet`}
                target="_blank"
                rel="noreferrer"
                className="swb-explorer-link"
                onClick={() => setOpen(false)}
              >
                ◎ View on Solana Explorer ↗
              </a>

              <button className="swb-disconnect-btn" onClick={handleDisconnect}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <polyline points="16,17 21,12 16,7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Disconnect
              </button>
            </>
          ) : (

          /* ── DISCONNECTED view — wallet picker ────────────────────────── */
            <>
              <div className="swb-dd-header">
                <span className="swb-dd-label">// select wallet</span>
                <div className="swb-dd-wallet-row">
                  <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
                    <path d="M1 8.5h9.5l2-1.5H3L1 8.5Z" fill="#4488ff" opacity=".8"/>
                    <path d="M1 5.5h9.5l2-1.5H3L1 5.5Z" fill="#4488ff" opacity=".6"/>
                    <path d="M1 2.5h9.5l2-1.5H3L1 2.5Z" fill="#4488ff" opacity=".4"/>
                  </svg>
                  <span className="swb-dd-wallet-name" style={{ color: "rgba(100,140,220,0.7)" }}>
                    Solana · {NETWORK_LABEL}
                  </span>
                </div>
              </div>

              {readyWallets.length > 0 ? (
                <div className="swb-wallet-list">
                  {readyWallets.map(w => (
                    <button
                      key={w.adapter.name}
                      className="swb-wallet-item"
                      onClick={() => handleSelectWallet(w.adapter.name)}
                    >
                      <img src={w.adapter.icon} alt={w.adapter.name} />
                      <span className="swb-wallet-item-name">{w.adapter.name}</span>
                      {w.readyState === "Installed" && (
                        <span className="swb-wallet-item-detected">Detected</span>
                      )}
                      <span className="swb-wallet-item-arrow">›</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="swb-no-wallet">
                  // no wallets detected
                  <a href="https://phantom.app" target="_blank" rel="noreferrer">
                    ↗ Install Phantom
                  </a>
                  <a href="https://solflare.com" target="_blank" rel="noreferrer">
                    ↗ Install Solflare
                  </a>
                </div>
              )}

              {/* Show all supported wallets even if not installed */}
              {wallets.filter(w => w.readyState !== "Installed" && w.readyState !== "Loadable").length > 0 && (
                <>
                  <div style={{
                    padding: "6px 16px 4px",
                    fontFamily: "'Orbitron', monospace",
                    fontSize: "6.5px",
                    letterSpacing: "0.28em",
                    color: "rgba(0,100,200,0.3)",
                    textTransform: "uppercase",
                    borderTop: "1px solid rgba(0,102,255,0.06)",
                  }}>
                    // also supported
                  </div>
                  {wallets
                    .filter(w => w.readyState !== "Installed" && w.readyState !== "Loadable")
                    .map(w => (
                      <button
                        key={w.adapter.name}
                        className="swb-wallet-item"
                        style={{ opacity: 0.5 }}
                        onClick={() => handleSelectWallet(w.adapter.name)}
                      >
                        <img src={w.adapter.icon} alt={w.adapter.name} />
                        <span className="swb-wallet-item-name">{w.adapter.name}</span>
                        <span style={{
                          fontFamily: "'Orbitron', monospace", fontSize: "6.5px",
                          letterSpacing: "0.12em", color: "rgba(100,130,200,0.35)",
                        }}>
                          Not installed
                        </span>
                      </button>
                    ))
                  }
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}