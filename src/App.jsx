import { useState, useEffect, useRef, useCallback, useMemo, memo } from "react";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const BIZ = "Supreme Sports N Fades";

const NAV_ITEMS = [
  { id: "dashboard",    label: "Dashboard",   icon: "▦"  },
  { id: "agent",        label: "AI Agent",    icon: "🧠", badge: "12" },
  { id: "automations",  label: "Automations", icon: "⚡" },
  { id: "content",      label: "Content AI",  icon: "✍️" },
  { id: "pricing",      label: "Pricing",     icon: "💎" },
  { id: "settings",     label: "Settings",    icon: "⚙️" },
];

const VIEW_TITLES = {
  dashboard:   "Dashboard",
  agent:       "AI Business Agent",
  automations: "Automation Builder",
  content:     "Content Generator",
  pricing:     "Upgrade Plan",
  settings:    "Settings",
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --gold: #D4A843; --gold-glow: rgba(212,168,67,0.18); --gold-border: rgba(212,168,67,0.25);
    --bg: #080A0E; --bg2: #0D1017; --bg3: #131720; --bg4: #1A2030;
    --text: #F0EDE8; --dim: #8A8F9E; --muted: #4A5068;
    --green: #2ED573; --green-dim: rgba(46,213,115,0.15);
    --red: #FF4757; --purple: #A855F7; --blue: #5352ED;
    --border: rgba(255,255,255,0.06);
    --r: 14px; --rs: 8px;
    --ff-syne: 'Syne', sans-serif;
    --ff-dm: 'DM Sans', sans-serif;
  }

  body { background:var(--bg); color:var(--text); font-family:var(--ff-dm); font-size:14px; line-height:1.5; overflow:hidden; }

  .app  { display:flex; height:100vh; width:100vw; overflow:hidden; position:relative; }
  .main { flex:1; display:flex; flex-direction:column; overflow:hidden; position:relative; z-index:1; }

  .bg-glow { position:fixed; pointer-events:none; z-index:0; border-radius:50%; }
  .bg-glow-1 { top:-200px; right:-200px; width:600px; height:600px;
    background:radial-gradient(circle,rgba(212,168,67,0.07) 0%,transparent 70%); }
  .bg-glow-2 { bottom:-200px; left:100px; width:500px; height:500px;
    background:radial-gradient(circle,rgba(83,82,237,0.06) 0%,transparent 70%); }

  .sidebar { width:220px; min-width:220px; height:100vh; background:var(--bg2);
    border-right:1px solid var(--border); display:flex; flex-direction:column; padding:24px 0; z-index:10; flex-shrink:0; }
  .logo { padding:0 20px 28px; display:flex; align-items:center; gap:10px; }
  .logo-icon { width:34px; height:34px; background:linear-gradient(135deg,var(--gold),#F0C060);
    border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:16px;
    box-shadow:0 4px 20px rgba(212,168,67,.35); flex-shrink:0; }
  .logo-text { font-family:var(--ff-syne); font-weight:800; font-size:17px; letter-spacing:-.3px; }
  .logo-text span { color:var(--gold); }
  .nav-section { padding:0 12px; flex:1; overflow-y:auto; }
  .nav-label { font-size:10px; font-weight:600; letter-spacing:1.2px; text-transform:uppercase;
    color:var(--muted); padding:0 8px; margin:12px 0 6px; }
  .nav-item { display:flex; align-items:center; gap:10px; padding:9px 10px; border-radius:var(--rs);
    cursor:pointer; transition:background .15s,color .15s; color:var(--dim); font-size:13.5px;
    user-select:none; margin-bottom:2px; position:relative; }
  .nav-item:hover { background:var(--bg3); color:var(--text); }
  .nav-item.active { background:var(--gold-glow); color:var(--gold); font-weight:500; }
  .nav-item.active::before { content:''; position:absolute; left:-12px; top:50%; transform:translateY(-50%);
    width:3px; height:18px; background:var(--gold); border-radius:0 2px 2px 0; }
  .nav-icon { width:18px; text-align:center; font-size:15px; flex-shrink:0; }
  .nav-badge { margin-left:auto; background:var(--gold); color:#000; font-size:10px; font-weight:700;
    padding:1px 6px; border-radius:10px; min-width:18px; text-align:center; }
  .sidebar-footer { padding:16px 12px 0; border-top:1px solid var(--border); }
  .score-card { background:linear-gradient(135deg,rgba(212,168,67,.12),rgba(212,168,67,.04));
    border:1px solid var(--gold-border); border-radius:var(--r); padding:14px; }
  .score-label { font-size:11px; color:var(--dim); margin-bottom:6px; }
  .score-val { font-family:var(--ff-syne); font-size:28px; font-weight:800; color:var(--gold); line-height:1; }
  .score-sub { font-size:11px; color:var(--green); margin-top:4px; }
  .user-row { padding:14px 0 0; display:flex; gap:8px; align-items:center; }
  .user-name { font-size:13px; font-weight:500; }
  .user-plan { font-size:11px; color:var(--muted); }
  .upgrade-link { font-size:11px; color:var(--gold); cursor:pointer; margin-left:auto; }

  .topbar { height:60px; min-height:60px; background:var(--bg2); border-bottom:1px solid var(--border);
    display:flex; align-items:center; padding:0 24px; gap:16px; }
  .topbar-title { font-family:var(--ff-syne); font-weight:700; font-size:17px; flex:1; }
  .topbar-right { display:flex; align-items:center; gap:10px; }
  .status-pill { display:flex; align-items:center; gap:6px; background:var(--green-dim);
    border:1px solid rgba(46,213,115,.2); color:var(--green); font-size:12px; font-weight:500;
    padding:5px 12px; border-radius:20px; }
  .status-dot { width:7px; height:7px; border-radius:50%; background:var(--green); animation:pulse 2s infinite; }

  .btn { border:none; border-radius:var(--rs); font-family:var(--ff-dm); font-size:13px;
    cursor:pointer; transition:all .15s; padding:7px 14px; }
  .btn-ghost { background:var(--bg3); border:1px solid var(--border); color:var(--dim); }
  .btn-ghost:hover { background:var(--bg4); color:var(--text); }
  .btn-primary { background:var(--gold); color:#000; font-weight:600; border:none; }
  .btn-primary:hover { background:#E8BC50; }
  .btn-primary:disabled,.btn-viral:disabled { opacity:.55; cursor:not-allowed; }
  .btn-viral { background:linear-gradient(90deg,#FF416C,#FF4B2B); color:#fff; font-weight:700; border:none;
    display:inline-flex; align-items:center; gap:6px; }
  .btn-viral:hover { transform:scale(1.03); box-shadow:0 4px 20px rgba(255,65,108,.3); }
  .btn-full { width:100%; padding:12px; font-size:14px; font-weight:600; }
  .avatar { width:34px; height:34px; border-radius:50%; background:linear-gradient(135deg,#D4A843,#8B6914);
    display:flex; align-items:center; justify-content:center; font-weight:700; font-size:13px; color:#000; cursor:pointer; }

  .content { flex:1; overflow-y:auto; padding:24px; scrollbar-width:thin; scrollbar-color:var(--bg4) transparent; }
  .content::-webkit-scrollbar { width:5px; }
  .content::-webkit-scrollbar-thumb { background:var(--bg4); border-radius:3px; }

  .card { background:var(--bg2); border:1px solid var(--border); border-radius:var(--r); padding:20px; transition:border-color .2s; }
  .card:hover { border-color:rgba(255,255,255,.1); }
  .card-gold { background:linear-gradient(135deg,rgba(212,168,67,.1),rgba(212,168,67,.03)); border-color:var(--gold-border); }

  .grid-4 { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:20px; }
  .grid-3 { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin-bottom:20px; }
  .grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:20px; }
  .grid-2-1 { display:grid; grid-template-columns:2fr 1fr; gap:16px; margin-bottom:20px; }

  .sec-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:14px; }
  .sec-title { font-family:var(--ff-syne); font-weight:700; font-size:15px; }
  .sec-link { font-size:12px; color:var(--gold); cursor:pointer; }
  .sec-link:hover { text-decoration:underline; }

  .metric-card { background:var(--bg2); border:1px solid var(--border); border-radius:var(--r); padding:18px 20px; }
  .metric-label { font-size:12px; color:var(--dim); margin-bottom:8px; }
  .metric-val { font-family:var(--ff-syne); font-size:26px; font-weight:800; line-height:1; margin-bottom:6px; }
  .metric-change { font-size:12px; display:flex; align-items:center; gap:4px; }
  .metric-change.up { color:var(--green); } .metric-change.dn { color:var(--red); }
  .mini-bars { display:flex; align-items:flex-end; gap:4px; height:42px; margin-top:8px; }
  .mini-bar { flex:1; border-radius:3px 3px 0 0; background:var(--bg4); transition:background .2s; }
  .mini-bar:hover,.mini-bar.hi { background:var(--gold); }

  .toggle { width:36px; height:20px; border-radius:10px; background:var(--bg4); position:relative;
    cursor:pointer; transition:background .2s; flex-shrink:0; }
  .toggle.on { background:var(--green); }
  .toggle::after { content:''; position:absolute; width:14px; height:14px; background:#fff;
    border-radius:50%; top:3px; left:3px; transition:transform .2s; box-shadow:0 1px 3px rgba(0,0,0,.3); }
  .toggle.on::after { transform:translateX(16px); }

  .auto-item { display:flex; align-items:center; gap:14px; padding:12px 0; border-bottom:1px solid var(--border); }
  .auto-item:last-child { border-bottom:none; }
  .auto-icon { width:36px; height:36px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:16px; flex-shrink:0; }
  .auto-name { font-size:13.5px; font-weight:500; margin-bottom:2px; }
  .auto-sub { font-size:12px; color:var(--dim); }

  .act-item { display:flex; gap:12px; padding:10px 0; border-bottom:1px solid var(--border); }
  .act-item:last-child { border-bottom:none; }
  .act-dot { width:8px; height:8px; border-radius:50%; margin-top:5px; flex-shrink:0; }
  .act-text { font-size:13px; color:var(--dim); line-height:1.5; }
  .act-text strong { color:var(--text); }
  .act-time { font-size:11px; color:var(--muted); margin-top:2px; }

  .pipeline { display:flex; gap:12px; overflow-x:auto; padding-bottom:8px; }
  .pipeline::-webkit-scrollbar { height:4px; }
  .pipeline::-webkit-scrollbar-thumb { background:var(--bg4); border-radius:2px; }
  .pipe-col { min-width:170px; }
  .pipe-hdr { font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:.8px;
    color:var(--dim); padding:6px 10px; margin-bottom:8px; display:flex; align-items:center; justify-content:space-between; }
  .pipe-count { background:var(--bg4); color:var(--dim); font-size:10px; padding:1px 6px; border-radius:10px; }
  .lead-card { background:var(--bg3); border:1px solid var(--border); border-radius:9px; padding:11px 12px;
    margin-bottom:8px; cursor:pointer; transition:all .15s; }
  .lead-card:hover { background:var(--bg4); border-color:var(--gold-border); }
  .lead-name { font-size:13px; font-weight:500; margin-bottom:3px; }
  .lead-svc { font-size:11px; color:var(--dim); margin-bottom:6px; }
  .lead-val { font-size:12px; color:var(--gold); font-weight:600; }

  .score-ring { font-family:var(--ff-syne); font-size:64px; font-weight:800; line-height:1; text-align:center;
    background:linear-gradient(135deg,var(--gold),#F0C060); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
  .score-ring-lbl { color:var(--dim); font-size:12px; margin-top:8px; text-align:center; }
  .prog-wrap { display:flex; flex-direction:column; gap:8px; margin-top:14px; }
  .prog-row { display:flex; justify-content:space-between; font-size:11px; color:var(--dim); margin-bottom:4px; }
  .progress-bar { height:5px; background:var(--bg4); border-radius:3px; overflow:hidden; }
  .progress-fill { height:100%; border-radius:3px; transition:width .5s ease; }

  .tag { display:inline-flex; align-items:center; gap:4px; font-size:11px; padding:3px 8px; border-radius:5px; font-weight:500; }
  .tag-green { background:var(--green-dim); color:var(--green); }

  .chat-wrap { display:flex; flex-direction:column; height:calc(100vh - 60px); overflow:hidden; }
  .chat-statbar { padding:12px 24px; background:var(--bg2); border-bottom:1px solid var(--border);
    display:flex; gap:12px; overflow-x:auto; }
  .stat-pill { display:flex; gap:8px; align-items:center; flex-shrink:0; padding:6px 14px;
    background:var(--bg3); border-radius:8px; border:1px solid var(--border); }
  .stat-dot { width:7px; height:7px; border-radius:50%; }
  .stat-lbl { font-size:12px; color:var(--dim); }
  .stat-val { font-size:12px; font-weight:600; }
  .chat-msgs { flex:1; overflow-y:auto; padding:24px; display:flex; flex-direction:column; gap:16px;
    scrollbar-width:thin; scrollbar-color:var(--bg4) transparent; }
  .chat-msgs::-webkit-scrollbar { width:4px; }
  .chat-msgs::-webkit-scrollbar-thumb { background:var(--bg4); }
  .msg { display:flex; gap:12px; max-width:680px; }
  .msg.user { flex-direction:row-reverse; align-self:flex-end; }
  .msg-av { width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:14px; flex-shrink:0; }
  .msg-av.ai { background:linear-gradient(135deg,var(--gold),#A87E2A); color:#000; font-weight:700; font-size:12px; }
  .msg-av.user { background:var(--bg4); color:var(--dim); }
  .bubble { padding:12px 16px; border-radius:14px; font-size:14px; line-height:1.6; max-width:580px; white-space:pre-wrap; }
  .bubble.ai { background:var(--bg3); border:1px solid var(--border); border-radius:4px 14px 14px 14px; }
  .bubble.user { background:var(--gold); color:#000; font-weight:500; border-radius:14px 4px 14px 14px; }
  .msg-time { font-size:10px; color:var(--muted); margin-top:5px; }
  .msg.user .msg-time { text-align:right; }
  .typing { display:flex; gap:5px; padding:14px 16px; background:var(--bg3);
    border:1px solid var(--border); border-radius:4px 14px 14px 14px; width:fit-content; }
  .tdot { width:7px; height:7px; border-radius:50%; background:var(--dim); animation:bounce 1.2s infinite; }
  .tdot:nth-child(2){animation-delay:.2s;} .tdot:nth-child(3){animation-delay:.4s;}
  .chips { display:flex; gap:8px; flex-wrap:wrap; padding:0 24px 12px; }
  .chip { background:var(--bg3); border:1px solid var(--border); color:var(--dim); font-size:12.5px;
    padding:7px 14px; border-radius:20px; cursor:pointer; transition:all .15s; font-family:var(--ff-dm); }
  .chip:hover { background:var(--gold-glow); border-color:var(--gold-border); color:var(--gold); }
  .chat-input-bar { padding:16px 24px; background:var(--bg2); border-top:1px solid var(--border); }
  .chat-row { display:flex; gap:10px; background:var(--bg3); border:1px solid var(--border);
    border-radius:12px; padding:4px 4px 4px 16px; align-items:flex-end; transition:border-color .15s; }
  .chat-row:focus-within { border-color:var(--gold-border); }
  .chat-ta { flex:1; background:none; border:none; outline:none; color:var(--text); font-family:var(--ff-dm);
    font-size:14px; resize:none; min-height:24px; max-height:120px; padding:8px 0; scrollbar-width:none; }
  .chat-ta::placeholder { color:var(--muted); }
  .send-btn { width:38px; height:38px; background:var(--gold); color:#000; border:none; border-radius:9px;
    font-size:16px; cursor:pointer; display:flex; align-items:center; justify-content:center;
    transition:all .15s; flex-shrink:0; }
  .send-btn:hover:not(:disabled) { background:#E8BC50; transform:scale(1.05); }
  .send-btn:disabled { opacity:.5; cursor:not-allowed; }

  .tab-row { display:flex; gap:6px; margin-bottom:18px; flex-wrap:wrap; }
  .tab { padding:7px 14px; border-radius:8px; font-size:13px; cursor:pointer;
    border:1px solid var(--border); background:var(--bg3); color:var(--dim); transition:all .15s; font-family:var(--ff-dm); }
  .tab.active { background:var(--gold-glow); border-color:var(--gold-border); color:var(--gold); font-weight:500; }
  .output-box { background:var(--bg3); border:1px solid var(--border); border-radius:var(--r); padding:20px; min-height:180px; }
  .output-text { font-size:14px; line-height:1.7; white-space:pre-wrap; }
  .output-empty { color:var(--muted); font-size:13px; text-align:center; padding-top:40px; }
  .skel-line { height:14px; border-radius:7px; background:var(--bg4); animation:pulse 1.5s infinite; }
  .cal-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:10px; }
  .cal-day { background:var(--bg3); border-radius:10px; padding:12px 10px; text-align:center;
    border:1px solid var(--border); cursor:pointer; transition:border-color .15s; }
  .cal-day:hover { border-color:var(--gold-border); }

  .wf-icon { width:44px; height:44px; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; }
  .wf-name { font-weight:600; font-size:14px; margin-bottom:4px; }
  .wf-desc { font-size:12px; color:var(--dim); }
  .wf-stat-val { font-family:var(--ff-syne); font-weight:700; font-size:20px; }
  .wf-stat-lbl { font-size:11px; color:var(--muted); }

  .set-title { font-family:var(--ff-syne); font-weight:700; font-size:14px; margin-bottom:14px;
    color:var(--dim); text-transform:uppercase; letter-spacing:.5px; }
  .set-row { display:flex; align-items:center; justify-content:space-between; padding:14px 0; border-bottom:1px solid var(--border); }
  .set-row:last-child { border-bottom:none; }
  .set-row-lbl { font-size:14px; font-weight:500; margin-bottom:2px; }
  .set-row-sub { font-size:12px; color:var(--dim); }
  .input-field { background:var(--bg3); border:1px solid var(--border); color:var(--text); padding:8px 12px;
    border-radius:var(--rs); font-size:13.5px; outline:none; transition:border-color .15s;
    font-family:var(--ff-dm); width:200px; }
  .input-field:focus { border-color:var(--gold-border); }
  .sub-banner { background:var(--gold-glow); border:1px solid var(--gold-border); border-radius:12px;
    padding:16px 20px; display:flex; align-items:center; justify-content:space-between; }

  .plan-card { position:relative; }
  .plan-badge { position:absolute; top:-10px; left:50%; transform:translateX(-50%);
    font-size:11px; font-weight:700; padding:3px 12px; border-radius:20px; white-space:nowrap; }
  .plan-feat { display:flex; gap:8px; align-items:center; font-size:13px; color:var(--dim); }
  .feat-check { color:var(--green); flex-shrink:0; }

  .toast-stack { position:fixed; top:20px; right:20px; z-index:200; display:flex; flex-direction:column; gap:10px; pointer-events:none; }
  .toast { background:var(--bg2); border:1px solid var(--border); border-radius:12px; padding:14px 18px;
    min-width:280px; max-width:340px; box-shadow:0 8px 32px rgba(0,0,0,.4);
    display:flex; gap:12px; align-items:center; animation:slideIn .25s ease; }
  .toast-icon { font-size:18px; flex-shrink:0; }
  .toast-title { font-size:13px; font-weight:600; }

  .onboard-overlay { position:fixed; inset:0; background:rgba(8,10,14,.96); z-index:100;
    display:flex; align-items:center; justify-content:center; }
  .onboard-card { background:var(--bg2); border:1px solid var(--gold-border); border-radius:20px;
    padding:48px; max-width:500px; width:90%; text-align:center; box-shadow:0 0 80px rgba(212,168,67,.1); }
  .onboard-logo { width:64px; height:64px; background:linear-gradient(135deg,var(--gold),#A87E2A);
    border-radius:18px; display:flex; align-items:center; justify-content:center; font-size:30px;
    margin:0 auto 24px; box-shadow:0 8px 32px rgba(212,168,67,.3); }
  .onboard-title { font-family:var(--ff-syne); font-size:28px; font-weight:800; margin-bottom:10px; }
  .onboard-title span { color:var(--gold); }
  .onboard-sub { color:var(--dim); font-size:15px; margin-bottom:32px; line-height:1.6; }
  .onboard-steps { text-align:left; margin-bottom:32px; display:flex; flex-direction:column; gap:16px; }
  .onboard-step { display:flex; gap:14px; align-items:flex-start; }
  .step-num { width:26px; height:26px; border-radius:50%; background:var(--gold-glow);
    border:1px solid var(--gold-border); color:var(--gold); font-size:12px; font-weight:700;
    display:flex; align-items:center; justify-content:center; flex-shrink:0; margin-top:1px; }
  .step-text { font-size:14px; color:var(--dim); line-height:1.5; }
  .step-text strong { color:var(--text); }
  .onboard-btn { width:100%; background:var(--gold); color:#000; font-weight:700; font-size:15px;
    padding:14px; border-radius:12px; border:none; cursor:pointer; transition:all .15s; font-family:var(--ff-dm); }
  .onboard-btn:hover { background:#E8BC50; transform:translateY(-1px); box-shadow:0 8px 24px rgba(212,168,67,.3); }

  @keyframes pulse  { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.6;transform:scale(.85)} }
  @keyframes bounce { 0%,80%,100%{transform:translateY(0);opacity:.4} 40%{transform:translateY(-6px);opacity:1} }
  @keyframes slideIn { from{transform:translateX(100%);opacity:0} to{transform:translateX(0);opacity:1} }
  @keyframes fadeIn  { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
  .fade-in { animation:fadeIn .3s ease; }
`;

// ─── API (proxied to Vercel serverless: /api/chat) ─────────────────────────────
async function callClaude({ system, messages, signal, maxTokens = 1000 }) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({ system, messages, maxTokens }),
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    /* non-JSON body */
  }
  if (!res.ok) throw new Error(data.error || `API ${res.status}`);
  return data.text ?? "";
}

// ─── HOOKS ────────────────────────────────────────────────────────────────────
function useToasts() {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);
  const notify = useCallback((title, icon = "✨") => {
    const id = ++idRef.current;
    setToasts(p => [...p, { id, title, icon }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000);
  }, []);
  return [toasts, notify];
}

function useToggle(initial) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn(v => !v), []);
  return [on, toggle];
}

// ─── PRIMITIVES ───────────────────────────────────────────────────────────────
const Toggle = memo(({ on, onToggle }) => (
  <div className={`toggle${on ? " on" : ""}`} onClick={onToggle} />
));

const SkeletonLines = memo(() => (
  <div style={{ display:"flex", flexDirection:"column", gap:10, padding:"8px 0" }}>
    {[100,85,92,70,80].map((w,i) => (
      <div key={i} className="skel-line" style={{ width:`${w}%`, animationDelay:`${i*.1}s` }} />
    ))}
  </div>
));

// ─── DASHBOARD DATA ───────────────────────────────────────────────────────────
const METRICS = [
  { label:"Revenue (This Month)", value:"$3,847", change:"+18.2%",       color:"var(--gold)"  },
  { label:"Leads Captured",        value:"142",   change:"+34 this week", color:"var(--text)"  },
  { label:"Automations Run",       value:"1,289", change:"47 active",     color:"var(--green)" },
  { label:"Client Retention",      value:"91%",   change:"+3% vs last mo",color:"var(--text)"  },
];
const BARS = [30,50,40,70,55,80,65,90,72,88,60,95];

const AUTOMATIONS_DATA = [
  { icon:"📱", bg:"rgba(83,82,237,.15)",  name:"Missed Call Text-Back",   sub:"Replied to 8 missed calls today",  on:true  },
  { icon:"📅", bg:"rgba(212,168,67,.15)", name:"Appointment Reminders",   sub:"23 reminders sent this week",      on:true  },
  { icon:"💌", bg:"rgba(46,213,115,.15)", name:"3-Day Follow-Up",         sub:"12 follow-ups queued",             on:true  },
  { icon:"⭐", bg:"rgba(168,85,247,.15)", name:"Review Request Campaign", sub:"Last triggered 2 hours ago",       on:true  },
  { icon:"🔄", bg:"rgba(255,71,87,.15)",  name:"Win-Back Campaign",       sub:"Targeting 31 inactive clients",    on:false },
  { icon:"📣", bg:"rgba(45,212,191,.15)", name:"Friday Haircut Blast",    sub:"Scheduled for tomorrow 10am",      on:true  },
];

const SCORE_BARS = [
  { label:"Lead Pipeline",      pct:82, color:"var(--gold)"   },
  { label:"Client Retention",   pct:91, color:"var(--green)"  },
  { label:"Marketing Activity", pct:67, color:"var(--purple)" },
  { label:"Revenue Growth",     pct:74, color:"var(--blue)"   },
];

const PIPELINE_COLS = [
  { stage:"New Leads", color:"var(--blue)",  count:12, leads:[{n:"Jordan M.",s:"Fade + Lineup",v:"$45"},{n:"Darius K.",s:"Beard Trim",v:"$30"},{n:"Nico B.",s:"Full Cut",v:"$55"}] },
  { stage:"Contacted", color:"var(--gold)",  count:8,  leads:[{n:"Leon W.",s:"Monthly Package",v:"$120"},{n:"Trey A.",s:"Braids",v:"$80"}] },
  { stage:"Booked",    color:"var(--green)", count:15, leads:[{n:"James R.",s:"Fade",v:"$45"},{n:"Chris T.",s:"Haircut",v:"$40"},{n:"Devon S.",s:"VIP Session",v:"$150"}] },
  { stage:"Completed", color:"var(--muted)", count:44, leads:[{n:"Marcus P.",s:"Fade",v:"$45"},{n:"Kyle H.",s:"Beard",v:"$30"}] },
];

const ACTIVITY = [
  { text:<><strong>Marcus J.</strong> booked a fade for Friday 2pm</>,  time:"2m ago",  color:"var(--green)"  },
  { text:<><strong>AI</strong> sent follow-up to 5 clients</>,          time:"8m ago",  color:"var(--gold)"   },
  { text:<><strong>New lead</strong> from Instagram DM</>,              time:"15m ago", color:"var(--purple)" },
  { text:<><strong>AI</strong> collected $65 Stripe payment</>,         time:"32m ago", color:"var(--green)"  },
];

const AutoItem = memo(({ icon, bg, name, sub, on, onToggle }) => {
  const [active, toggle] = useToggle(on);
  const handle = useCallback(() => { toggle(); onToggle(name, active); }, [toggle, onToggle, name, active]);
  return (
    <div className="auto-item">
      <div className="auto-icon" style={{ background:bg }}>{icon}</div>
      <div style={{ flex:1 }}>
        <div className="auto-name">{name}</div>
        <div className="auto-sub">{sub}</div>
      </div>
      <Toggle on={active} onToggle={handle} />
    </div>
  );
});

const Dashboard = memo(({ onNotify }) => {
  const handleToggle = useCallback((name, wasOn) => {
    onNotify(`${wasOn?"Paused":"Activated"}: ${name}`, wasOn?"⏸️":"✅");
  }, [onNotify]);

  return (
    <div className="content fade-in">
      <div className="grid-4">
        {METRICS.map((m,i) => (
          <div className="metric-card card-gold" key={i}>
            <div className="metric-label">{m.label}</div>
            <div className="metric-val" style={{ color:m.color }}>{m.value}</div>
            <div className="metric-change up">▲ {m.change}</div>
            <div className="mini-bars">
              {BARS.map((h,j) => (
                <div key={j} className={`mini-bar${j===BARS.length-1?" hi":""}`} style={{ height:`${h}%` }} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2-1">
        <div className="card">
          <div className="sec-header">
            <div className="sec-title">⚡ Active Automations</div>
            <div className="sec-link">Manage all →</div>
          </div>
          {AUTOMATIONS_DATA.map((a,i) => <AutoItem key={i} {...a} onToggle={handleToggle} />)}
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <div className="card" style={{ flex:1 }}>
            <div className="sec-header"><div className="sec-title">🧠 AI Daily Score</div></div>
            <div className="score-ring">87</div>
            <div className="score-ring-lbl">Business Health Score</div>
            <div className="prog-wrap">
              {SCORE_BARS.map((p,i) => (
                <div key={i}>
                  <div className="prog-row"><span>{p.label}</span><span style={{ color:p.color }}>{p.pct}%</span></div>
                  <div className="progress-bar"><div className="progress-fill" style={{ width:`${p.pct}%`, background:p.color }} /></div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding:"16px 20px" }}>
            <div className="sec-title" style={{ marginBottom:12 }}>🔔 Live Activity</div>
            {ACTIVITY.map((a,i) => (
              <div className="act-item" key={i}>
                <div className="act-dot" style={{ background:a.color }} />
                <div><div className="act-text">{a.text}</div><div className="act-time">{a.time}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="sec-header">
          <div className="sec-title">🎯 Lead Pipeline</div>
          <div className="sec-link">Full CRM →</div>
        </div>
        <div className="pipeline">
          {PIPELINE_COLS.map((col,i) => (
            <div className="pipe-col" key={i}>
              <div className="pipe-hdr">
                <span style={{ color:col.color }}>{col.stage}</span>
                <span className="pipe-count">{col.count}</span>
              </div>
              {col.leads.map((l,j) => (
                <div className="lead-card" key={j}>
                  <div className="lead-name">{l.n}</div>
                  <div className="lead-svc">{l.s}</div>
                  <div className="lead-val">{l.v}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

// ─── AI AGENT ─────────────────────────────────────────────────────────────────
const AGENT_SYSTEM = `You are CutFlow AI — a premium AI business automation agent for ${BIZ}, a barbershop in Cleveland, Ohio. Act like an AI COO/employee running the business. Be confident, direct, action-oriented, and knowledgeable about barbershop operations. Help with: booking automation, client follow-up, lead generation, marketing, CRM, revenue optimization, and business growth. Keep responses concise (2-4 paragraphs). Reference ${BIZ} specifically when relevant.`;

const INIT_MSG = { role:"ai", content:`Hey! I'm your CutFlow AI agent — actively running 12 automations for ${BIZ}. 🔥\n\nI've sent 8 appointment reminders, replied to 3 missed calls, and captured 2 new leads from Instagram today.\n\nWhat would you like me to do next?`, time:"Just now" };

const STAT_PILLS = [
  { label:"Running now",  val:"12 automations", color:"var(--green)"  },
  { label:"Today leads",  val:"7 captured",     color:"var(--gold)"   },
  { label:"Msgs sent",    val:"34 today",       color:"var(--purple)" },
  { label:"Revenue",      val:"$210 today",     color:"var(--green)"  },
];

const SUGGESTIONS = [
  ["📅","Book all missed calls into appointments"],
  ["💌","Follow up with every client after 3 days"],
  ["📣","Send haircut reminders every Friday"],
  ["📊","Show me my business growth report"],
  ["🎯","Generate more barber clients near me"],
  ["⚡","What automations should I add?"],
];

const AIAgent = memo(({ onNotify }) => {
  const [messages, setMessages] = useState([INIT_MSG]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const abortRef  = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, loading]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput("");
    const userMsg = { role:"user", content:msg, time:"Just now" };
    setMessages(p => [...p, userMsg]);
    setLoading(true);
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    try {
      const history = [...messages, userMsg].map(m => ({ role:m.role==="ai"?"assistant":"user", content:m.content }));
      const reply = await callClaude({ system:AGENT_SYSTEM, messages:history, signal:abortRef.current.signal });
      setMessages(p => [...p, { role:"ai", content:reply, time:"Just now" }]);
      onNotify("AI responded", "🧠");
    } catch(e) {
      if (e.name !== "AbortError")
        setMessages(p => [...p, { role:"ai", content:"Hit a snag — try again!", time:"Just now" }]);
    }
    setLoading(false);
  }, [input, loading, messages, onNotify]);

  const handleKey = useCallback(e => { if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();} }, [send]);

  return (
    <div className="chat-wrap">
      <div className="chat-statbar">
        {STAT_PILLS.map((s,i) => (
          <div className="stat-pill" key={i}>
            <div className="stat-dot" style={{ background:s.color }} />
            <span className="stat-lbl">{s.label}:</span>
            <span className="stat-val" style={{ color:s.color }}>{s.val}</span>
          </div>
        ))}
      </div>

      <div className="chat-msgs">
        {messages.map((m,i) => (
          <div key={i} className={`msg ${m.role}`}>
            <div className={`msg-av ${m.role}`}>{m.role==="ai"?"CF":"J"}</div>
            <div>
              <div className={`bubble ${m.role}`}>{m.content}</div>
              <div className="msg-time">{m.time}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="msg ai">
            <div className="msg-av ai">CF</div>
            <div className="typing"><div className="tdot"/><div className="tdot"/><div className="tdot"/></div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {messages.length < 3 && (
        <div className="chips">
          {SUGGESTIONS.map(([icon, text],i) => (
            <div key={i} className="chip" onClick={() => send(text)}>{icon} {text}</div>
          ))}
        </div>
      )}

      <div className="chat-input-bar">
        <div className="chat-row">
          <textarea className="chat-ta" placeholder="Ask your AI agent anything…"
            value={input} onChange={e=>setInput(e.target.value)} onKeyDown={handleKey} rows={1} />
          <button className="send-btn" onClick={()=>send()} disabled={!input.trim()||loading}>
            {loading?"⏳":"↑"}
          </button>
        </div>
      </div>
    </div>
  );
});

// ─── CONTENT GENERATOR ────────────────────────────────────────────────────────
const CONTENT_TABS = [
  { id:"instagram", label:"📸 Instagram" },
  { id:"sms",       label:"💬 SMS Blast" },
  { id:"email",     label:"📧 Email"     },
  { id:"ad",        label:"🎯 Ad Copy"   },
  { id:"reel",      label:"🎬 Reel Script" },
];
const TAB_DEFAULTS = {
  instagram:"Post about a fresh fade transformation to attract new clients",
  sms:      "Friday promotion — $5 off any haircut",
  email:    "Monthly newsletter + rebooking campaign",
  ad:       "Facebook ad targeting men 18-35 in Cleveland",
  reel:     "Before/after haircut transformation reel",
};
const QUICK_IDEAS = ["Before/after transformation","Holiday promo","New client special","Loyalty reward","Team spotlight"];
const CAL_DAYS    = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const CAL_ITEMS   = [["📸","IG Post"],["💬","SMS"],["📧","Email"],["📸","Reel"],["🔥","Promo"]];

const ContentGen = memo(({ onNotify }) => {
  const [tab,     setTab    ] = useState("instagram");
  const [topic,   setTopic  ] = useState("");
  const [output,  setOutput ] = useState("");
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const generate = useCallback(async (viral = false) => {
    if (loading) return;
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setLoading(true); setOutput("");
    try {
      const system = `You are CutFlow AI's content engine for ${BIZ}, a premium barbershop in Cleveland, Ohio. Generate high-converting ${tab} content that sounds authentic and bold.${viral?" Make it extremely viral and shareable.":""} Return ONLY the content — no commentary. Instagram: caption + 10 hashtags. SMS: ≤160 chars. Email: include subject. Ad: headline + body. Reel: hook, middle, CTA.`;
      const text = await callClaude({ system, messages:[{ role:"user", content:topic||TAB_DEFAULTS[tab] }], signal:abortRef.current.signal });
      setOutput(text);
      onNotify(viral?"🔥 Viral content generated!":"✅ Content ready", viral?"🔥":"✅");
    } catch(e) {
      if (e.name !== "AbortError") setOutput("Connection error. Try again.");
    }
    setLoading(false);
  }, [loading, tab, topic, onNotify]);

  const copy = useCallback(() => { navigator.clipboard.writeText(output); onNotify("Copied!","📋"); }, [output, onNotify]);

  return (
    <div className="content fade-in">
      <div style={{ marginBottom:20 }}>
        <div style={{ fontFamily:"var(--ff-syne)", fontWeight:800, fontSize:22, marginBottom:6 }}>✍️ AI Content Generator</div>
        <div style={{ color:"var(--dim)", fontSize:14 }}>Generate on-brand content for every channel in seconds</div>
      </div>

      <div className="tab-row">
        {CONTENT_TABS.map(t => (
          <button key={t.id} className={`tab${tab===t.id?" active":""}`} onClick={()=>setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ marginBottom:12, fontWeight:600, fontSize:14 }}>Topic / Brief</div>
          <textarea style={{ background:"var(--bg3)", border:"1px solid var(--border)", borderRadius:10,
            padding:"12px 14px", width:"100%", height:90, resize:"none", outline:"none",
            color:"var(--text)", fontSize:14, fontFamily:"var(--ff-dm)" }}
            placeholder={TAB_DEFAULTS[tab]} value={topic} onChange={e=>setTopic(e.target.value)} />
          <div style={{ marginTop:14, display:"flex", gap:8, flexWrap:"wrap" }}>
            <button className="btn btn-primary" onClick={()=>generate(false)} disabled={loading}>
              {loading?"Generating…":"✨ Generate"}
            </button>
            <button className="btn btn-viral" onClick={()=>generate(true)} disabled={loading}>🔥 Viral Mode</button>
          </div>
          <div style={{ marginTop:16 }}>
            <div style={{ fontSize:12, color:"var(--dim)", marginBottom:8 }}>Quick Ideas</div>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              {QUICK_IDEAS.map(q => <div key={q} className="chip" style={{ fontSize:11 }} onClick={()=>setTopic(q)}>{q}</div>)}
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ marginBottom:12, fontWeight:600, fontSize:14, display:"flex", alignItems:"center", gap:8 }}>
            Output {output && <span className="tag tag-green">✓ Ready</span>}
          </div>
          <div className="output-box">
            {loading   ? <SkeletonLines /> :
             output    ? <div className="output-text">{output}</div> :
                         <div className="output-empty">✨ Generated content appears here</div>}
          </div>
          {output && (
            <div style={{ display:"flex", gap:8, marginTop:14 }}>
              <button className="btn btn-ghost" onClick={copy}>📋 Copy</button>
              <button className="btn btn-ghost" onClick={()=>generate(false)}>🔄 Regen</button>
              <button className="btn btn-primary" onClick={()=>onNotify("Scheduled!","📅")}>📅 Schedule</button>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="sec-header">
          <div className="sec-title">📅 Content Calendar</div>
          <button className="btn btn-primary" style={{ fontSize:12 }} onClick={()=>onNotify("AI filling calendar…","🤖")}>🤖 Auto-Fill Week</button>
        </div>
        <div className="cal-grid">
          {CAL_DAYS.map((d,i) => (
            <div className="cal-day" key={i} onClick={()=>onNotify(`Added post for ${d}`,"📸")}>
              <div style={{ fontSize:11, color:"var(--muted)", marginBottom:6 }}>{d}</div>
              {i < 5 ? (
                <>
                  <div style={{ fontSize:16, marginBottom:4 }}>{CAL_ITEMS[i][0]}</div>
                  <div style={{ fontSize:10, color:"var(--gold)", fontWeight:600 }}>{CAL_ITEMS[i][1]}</div>
                </>
              ) : <div style={{ fontSize:20, color:"var(--muted)", marginTop:4 }}>+</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

// ─── AUTOMATIONS ──────────────────────────────────────────────────────────────
const WORKFLOWS = [
  { icon:"📱", color:"var(--blue)",   name:"Missed Call Text-Back",   trigger:"Missed call received",    action:"Send SMS within 60s",            runs:342, success:97  },
  { icon:"🎉", color:"var(--gold)",   name:"New Client Welcome",       trigger:"First booking confirmed", action:"Send welcome SMS + offer",        runs:89,  success:100 },
  { icon:"💌", color:"var(--green)",  name:"3-Day Follow-Up",          trigger:"Service completed",       action:"Send thank you + rebooking link", runs:256, success:94  },
  { icon:"⭐", color:"var(--purple)", name:"Review Request",           trigger:"5 days after service",    action:"Send Google review request",      runs:198, success:88  },
  { icon:"📅", color:"#FF7043",       name:"Appointment Reminder",     trigger:"24hr before booking",     action:"SMS + email confirmation",        runs:477, success:99  },
  { icon:"🔄", color:"var(--red)",    name:"Win-Back Campaign",        trigger:"45+ days inactive",       action:"Send special offer",              runs:67,  success:42  },
];
const INTEGRATIONS = [
  {name:"Google Calendar",icon:"📅",on:true},{name:"Stripe",icon:"💳",on:true},
  {name:"Gmail",icon:"📧",on:true},{name:"Instagram",icon:"📸",on:true},{name:"Twilio SMS",icon:"💬",on:true},
  {name:"Square",icon:"🟦",on:false},{name:"Calendly",icon:"🗓️",on:false},{name:"Zapier",icon:"⚡",on:false},
  {name:"QuickBooks",icon:"📊",on:false},{name:"TikTok",icon:"🎵",on:false},
];

const Automations = memo(({ onNotify }) => (
  <div className="content fade-in">
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
      <div>
        <div style={{ fontFamily:"var(--ff-syne)", fontWeight:800, fontSize:22, marginBottom:4 }}>⚡ Automation Builder</div>
        <div style={{ color:"var(--dim)", fontSize:14 }}>12 running · 47 tasks today</div>
      </div>
      <button className="btn btn-primary" onClick={()=>onNotify("Opening builder…","⚡")}>+ New Automation</button>
    </div>

    <div className="grid-3" style={{ marginBottom:20 }}>
      {[["⚡ Total","12","var(--gold)"],["▶️ Today","47","var(--green)"],["⏱️ Hrs Saved","23","var(--purple)"]].map(([l,v,c],i)=>(
        <div className="metric-card card-gold" key={i}>
          <div className="metric-label">{l}</div>
          <div className="metric-val" style={{ color:c }}>{v}</div>
        </div>
      ))}
    </div>

    <div style={{ display:"flex", flexDirection:"column", gap:12, marginBottom:24 }}>
      {WORKFLOWS.map((w,i) => (
        <div className="card" key={i}>
          <div style={{ display:"flex", alignItems:"center", gap:16 }}>
            <div className="wf-icon" style={{ background:`${w.color}22` }}>{w.icon}</div>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
                <span className="wf-name">{w.name}</span>
                <span className="tag tag-green">Active</span>
              </div>
              <div className="wf-desc">
                <span style={{ color:"var(--muted)" }}>TRIGGER</span> {w.trigger} →{" "}
                <span style={{ color:"var(--muted)" }}>ACTION</span> {w.action}
              </div>
            </div>
            <div style={{ textAlign:"center", minWidth:80 }}>
              <div className="wf-stat-val" style={{ color:w.color }}>{w.success}%</div>
              <div className="wf-stat-lbl">Success</div>
            </div>
            <div style={{ textAlign:"center", minWidth:60 }}>
              <div style={{ fontWeight:600, fontSize:15 }}>{w.runs}</div>
              <div className="wf-stat-lbl">Runs</div>
            </div>
            <button className="btn btn-ghost" style={{ fontSize:12 }} onClick={()=>onNotify(`Editing: ${w.name}`,"✏️")}>Edit</button>
          </div>
        </div>
      ))}
    </div>

    <div className="card">
      <div className="sec-header">
        <div className="sec-title">🔌 Connected Integrations</div>
        <div className="sec-link">+ Add Integration</div>
      </div>
      <div style={{ display:"flex", flexWrap:"wrap", gap:10 }}>
        {INTEGRATIONS.map((int,i) => (
          <div key={i} className="chip" style={{
            background: int.on?"rgba(46,213,115,.08)":"var(--bg3)",
            borderColor: int.on?"rgba(46,213,115,.2)":"var(--border)",
            color: int.on?"var(--text)":"var(--muted)",
          }} onClick={()=>onNotify(int.on?`${int.name} settings`:`Connecting ${int.name}…`,int.icon)}>
            {int.icon} {int.name} {int.on?"✓":"+"}
          </div>
        ))}
      </div>
    </div>
  </div>
));

// ─── PRICING ──────────────────────────────────────────────────────────────────
const PLANS = [
  { id:"starter", name:"Starter", price:"$12.99", hl:false, badge:"",             features:["AI Business Agent","5 Active Automations","CRM (250 contacts)","Content Generator","Email + SMS Campaigns","2 Integrations","Email Support","Mobile App"] },
  { id:"growth",  name:"Growth",  price:"$39",    hl:true,  badge:"Most Popular", features:["Everything in Starter","Unlimited Automations","Full CRM (unlimited)","AI Voice Receptionist","25 Integrations","Lead Scoring + AI Predictions","Priority Support","Team Members (3)","Advanced Analytics"] },
  { id:"scale",   name:"Scale",   price:"$99",    hl:false, badge:"Best Value",   features:["Everything in Growth","Multi-location support","White-label option","Custom AI training","Unlimited team members","Dedicated success manager","API access","Custom integrations","SLA guarantee"] },
];

async function startStripeCheckout(planKey) {
  try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planKey }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.url) {
      window.location.href = data.url;
      return;
    }
    window.alert(data.error || "Checkout is not available yet. Add Stripe keys in the server environment.");
  } catch {
    window.alert("Could not reach billing API. Use vercel dev or deploy to Vercel for /api routes.");
  }
}

const Pricing = memo(() => (
  <div className="content fade-in">
    <div style={{ textAlign:"center", marginBottom:40 }}>
      <div style={{ fontFamily:"var(--ff-syne)", fontWeight:800, fontSize:28, marginBottom:8 }}>
        Simple, Powerful <span style={{ color:"var(--gold)" }}>Pricing</span>
      </div>
      <div style={{ color:"var(--dim)", fontSize:15 }}>Your AI employee — for less than $1/day</div>
    </div>
    <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20, maxWidth:900, margin:"0 auto" }}>
      {PLANS.map((p,i) => (
        <div key={i} className={`card plan-card${p.hl?" card-gold":""}`}
          style={{ border:p.hl?"1px solid var(--gold)":undefined }}>
          {p.badge && (
            <div className="plan-badge" style={{ background:p.hl?"var(--gold)":"var(--bg4)", color:p.hl?"#000":"var(--dim)" }}>{p.badge}</div>
          )}
          <div style={{ fontSize:13, color:"var(--dim)", marginBottom:6 }}>{p.name}</div>
          <div style={{ display:"flex", alignItems:"baseline", gap:2, marginBottom:20 }}>
            <span style={{ fontFamily:"var(--ff-syne)", fontWeight:800, fontSize:36, color:p.hl?"var(--gold)":"var(--text)" }}>{p.price}</span>
            <span style={{ color:"var(--muted)", fontSize:13 }}>/mo</span>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:24 }}>
            {p.features.map((f,j) => (
              <div className="plan-feat" key={j}><span className="feat-check">✓</span><span>{f}</span></div>
            ))}
          </div>
          <button
            type="button"
            className={`btn ${p.hl?"btn-primary":"btn-ghost"} btn-full`}
            onClick={() => startStripeCheckout(p.id)}
          >
            {p.hl?"Start Free Trial":"Get Started"}
          </button>
        </div>
      ))}
    </div>
    <div style={{ textAlign:"center", marginTop:32, color:"var(--dim)", fontSize:13 }}>
      🔒 14-day free trial · No credit card required · Cancel anytime
    </div>
  </div>
));

// ─── SETTINGS ─────────────────────────────────────────────────────────────────
const NOTIF_ROWS = [
  { label:"AI Activity Alerts",    sub:"When automations run or leads are captured", on:true  },
  { label:"Daily Business Report", sub:"Morning summary of yesterday's performance", on:true  },
  { label:"Revenue Milestones",    sub:"Celebrate wins with AI notifications",       on:true  },
  { label:"Weekly Growth Score",   sub:"Weekly AI-generated business health report", on:false },
];

function NotifRow({ label, sub, on, onNotify }) {
  const [active, toggle] = useToggle(on);
  const handle = useCallback(() => { toggle(); onNotify(`${label} ${active?"disabled":"enabled"}`,"🔔"); }, [toggle, onNotify, label, active]);
  return (
    <div className="set-row">
      <div style={{ flex:1 }}>
        <div className="set-row-lbl">{label}</div>
        <div className="set-row-sub">{sub}</div>
      </div>
      <Toggle on={active} onToggle={handle} />
    </div>
  );
}

const Settings = memo(({ onNotify }) => {
  const [bizName, setBizName] = useState(BIZ);
  const [phone,   setPhone  ] = useState("+1 (216) 555-0100");
  const [email,   setEmail  ] = useState("supremesportsnfades@gmail.com");

  return (
    <div className="content fade-in" style={{ maxWidth:700 }}>
      <div style={{ fontFamily:"var(--ff-syne)", fontWeight:800, fontSize:22, marginBottom:24 }}>⚙️ Settings</div>

      <div className="card" style={{ marginBottom:16 }}>
        <div className="set-title">Business Profile</div>
        {[
          { label:"Business Name", sub:"Shown in all AI communications",    val:bizName, set:setBizName },
          { label:"Phone Number",  sub:"For SMS automations",               val:phone,   set:setPhone   },
          { label:"Email Address", sub:"For email campaigns",               val:email,   set:setEmail   },
        ].map((r,i) => (
          <div className="set-row" key={i}>
            <div style={{ flex:1 }}>
              <div className="set-row-lbl">{r.label}</div>
              <div className="set-row-sub">{r.sub}</div>
            </div>
            <input className="input-field" value={r.val} onChange={e=>r.set(e.target.value)} />
          </div>
        ))}
        <div style={{ marginTop:16 }}>
          <button className="btn btn-primary" onClick={()=>onNotify("Settings saved!","✅")}>Save Changes</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom:16 }}>
        <div className="set-title">Subscription</div>
        <div className="sub-banner">
          <div>
            <div style={{ fontFamily:"var(--ff-syne)", fontWeight:700, fontSize:16, color:"var(--gold)" }}>Starter Plan — $12.99/mo</div>
            <div style={{ fontSize:12, color:"var(--dim)", marginTop:4 }}>Next billing: June 11, 2026 · 14-day trial active</div>
          </div>
          <button className="btn btn-primary">Upgrade to Growth →</button>
        </div>
      </div>

      <div className="card">
        <div className="set-title">Notifications</div>
        {NOTIF_ROWS.map((r,i) => <NotifRow key={i} {...r} onNotify={onNotify} />)}
      </div>
    </div>
  );
});

// ─── ONBOARDING ───────────────────────────────────────────────────────────────
const ONBOARD_STEPS = [
  ["Activate AI Agent",     "Ready to handle bookings, follow-ups, and lead generation automatically"],
  ["Connect your channels", "SMS, Email, Instagram, and Google Calendar synced"],
  ["Launch 6 automations",  "Missed calls, reminders, reviews, follow-ups — running in minutes"],
  ["Start growing today",   "I'll analyze your business and suggest improvements daily"],
];

const Onboarding = memo(({ onDone }) => (
  <div className="onboard-overlay">
    <div className="onboard-card">
      <div className="onboard-logo">✂️</div>
      <div className="onboard-title">Welcome to <span>CutFlow AI</span></div>
      <div className="onboard-sub">Your AI employee is ready to run {BIZ}. Here's what I'm setting up:</div>
      <div className="onboard-steps">
        {ONBOARD_STEPS.map(([title, desc], i) => (
          <div className="onboard-step" key={i}>
            <div className="step-num">{i+1}</div>
            <div className="step-text"><strong>{title}</strong><br/>{desc}</div>
          </div>
        ))}
      </div>
      <button className="onboard-btn" onClick={onDone}>🚀 Launch My AI Agent</button>
      <div style={{ marginTop:12, fontSize:12, color:"var(--muted)" }}>14-day free trial · No credit card needed</div>
    </div>
  </div>
));

// ─── TOAST STACK ──────────────────────────────────────────────────────────────
const ToastStack = memo(({ toasts }) => (
  <div className="toast-stack">
    {toasts.map(t => (
      <div key={t.id} className="toast">
        <div className="toast-icon">{t.icon}</div>
        <div className="toast-title">{t.title}</div>
      </div>
    ))}
  </div>
));

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const Sidebar = memo(({ view, setView }) => (
  <div className="sidebar">
    <div className="logo">
      <div className="logo-icon">✂️</div>
      <div className="logo-text">Cut<span>Flow</span> AI</div>
    </div>
    <div className="nav-section">
      <div className="nav-label">Main</div>
      {NAV_ITEMS.map(n => (
        <div key={n.id} className={`nav-item${view===n.id?" active":""}`} onClick={()=>setView(n.id)}>
          <span className="nav-icon">{n.icon}</span>
          <span>{n.label}</span>
          {n.badge && <span className="nav-badge">{n.badge}</span>}
        </div>
      ))}
    </div>
    <div className="sidebar-footer">
      <div className="score-card">
        <div className="score-label">🧠 AI Business Score</div>
        <div className="score-val">87</div>
        <div className="score-sub">▲ +4 from last week</div>
      </div>
      <div className="user-row">
        <div className="avatar">J</div>
        <div style={{ flex:1 }}>
          <div className="user-name">Supreme Cuts</div>
          <div className="user-plan">Starter Plan</div>
        </div>
        <div className="upgrade-link" onClick={()=>setView("pricing")}>↑ Upgrade</div>
      </div>
    </div>
  </div>
));

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [view,        setView       ] = useState(() => {
    if (typeof window === "undefined") return "dashboard";
    const v = new URLSearchParams(window.location.search).get("view");
    return v && VIEW_TITLES[v] ? v : "dashboard";
  });
  const [showOnboard, setShowOnboard] = useState(true);
  const [toasts,      notify        ] = useToasts();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get("checkout");
    if (!checkout) return;
    const dedupe = `cutflow_checkout_${checkout}`;
    if (sessionStorage.getItem(dedupe)) return;
    sessionStorage.setItem(dedupe, "1");
    if (checkout === "success") {
      notify("Subscription checkout completed.", "✨");
      window.history.replaceState({}, "", window.location.pathname);
    } else if (checkout === "canceled") {
      notify("Checkout canceled — pick a plan anytime.", "ℹ️");
      window.history.replaceState({}, "", `${window.location.pathname}?view=pricing`);
    }
  }, [notify]);

  const handleOnboardDone = useCallback(() => {
    setShowOnboard(false);
    setTimeout(() => notify("🔥 12 automations activated! Welcome to CutFlow AI.", "🤖"), 600);
  }, [notify]);

  const goAgent    = useCallback(() => setView("agent"),    []);
  const goSettings = useCallback(() => setView("settings"), []);
  const goReport   = useCallback(() => notify("Daily report generated!", "📊"), [notify]);

  // Memoize the active view so switching tabs doesn't re-create every component
  const activeView = useMemo(() => {
    switch (view) {
      case "dashboard":   return <Dashboard    onNotify={notify} />;
      case "agent":       return <AIAgent      onNotify={notify} />;
      case "automations": return <Automations  onNotify={notify} />;
      case "content":     return <ContentGen   onNotify={notify} />;
      case "pricing":     return <Pricing />;
      case "settings":    return <Settings     onNotify={notify} />;
      default:            return null;
    }
  }, [view, notify]);

  return (
    <>
      <style>{STYLE}</style>
      <div className="app">
        <div className="bg-glow bg-glow-1" />
        <div className="bg-glow bg-glow-2" />

        {showOnboard && <Onboarding onDone={handleOnboardDone} />}

        <Sidebar view={view} setView={setView} />

        <div className="main">
          <div className="topbar">
            <div className="topbar-title">{VIEW_TITLES[view]}</div>
            <div className="topbar-right">
              <div className="status-pill"><div className="status-dot" /> AI Active</div>
              <button className="btn btn-ghost" onClick={goReport}>📊 Daily Report</button>
              <button className="btn btn-primary" onClick={goAgent}>+ Ask AI</button>
              <div className="avatar" onClick={goSettings}>J</div>
            </div>
          </div>
          {activeView}
        </div>

        <ToastStack toasts={toasts} />
      </div>
    </>
  );
}