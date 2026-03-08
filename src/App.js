import { useState, useEffect } from "react";
import { db, auth, collection, doc, setDoc, deleteDoc, onSnapshot, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "./firebase";

const ROLES = {
  "sunil@chit.com": "admin",
  "ganesh@chit.com": "admin",
  "test@chit.com": "guest",
};

const COLORS = {
  bg: "#0f1117", card: "#1a1d27", cardBorder: "#2a2d3e",
  accent: "#f0c040", accentSoft: "#f0c04022",
  green: "#4ade80", greenSoft: "#4ade8022",
  red: "#f87171", redSoft: "#f8717122",
  text: "#f1f5f9", muted: "#64748b",
};

const CHIT_COLORS = ["#f0c040", "#4ade80", "#60a5fa", "#f87171", "#a78bfa", "#fb923c"];
const avatarColors = ["#f0c040","#4ade80","#60a5fa","#f87171","#a78bfa","#fb923c","#34d399","#f472b6"];

const months = Array.from({ length: 24 }, (_, i) => {
  const today = new Date();
  const d = new Date(today.getFullYear(), today.getMonth() - 6 + i);
  return d.toISOString().slice(0, 7);
});

function fmt(m) {
  const [y, mo] = m.split("-");
  return new Date(y, mo - 1).toLocaleString("default", { month: "short", year: "numeric" });
}

const s = {
  app: { background: COLORS.bg, minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", color: COLORS.text, maxWidth: 430, margin: "0 auto", position: "relative", paddingBottom: 90 },
  header: { background: COLORS.card, borderBottom: `1px solid ${COLORS.cardBorder}`, padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  body: { padding: "16px 14px 0" },
  card: { background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`, borderRadius: 16, padding: 16, marginBottom: 12 },
  cardTitle: { fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 },
  statRow: { display: "flex", gap: 10, marginBottom: 12 },
  stat: { flex: 1, background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`, borderRadius: 14, padding: "12px 14px" },
  statVal: { fontSize: 18, fontWeight: 700, color: COLORS.accent },
  statLabel: { fontSize: 11, color: COLORS.muted, marginTop: 3 },
  badge: (color) => ({ display: "inline-block", background: color + "33", color, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600 }),
  row: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${COLORS.cardBorder}` },
  avatar: (color) => ({ width: 34, height: 34, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0 }),
  btn: (bg, color) => ({ background: bg, color: color || "#fff", border: "none", borderRadius: 10, padding: "8px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer" }),
  input: { background: "#0f1117", border: `1px solid ${COLORS.cardBorder}`, borderRadius: 10, padding: "10px 14px", color: COLORS.text, fontSize: 14, width: "100%", boxSizing: "border-box", marginBottom: 10 },
  navBar: { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: COLORS.card, borderTop: `1px solid ${COLORS.cardBorder}`, display: "flex", zIndex: 100 },
  navItem: (active) => ({ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "10px 0", cursor: "pointer", color: active ? COLORS.accent : COLORS.muted, fontSize: 10, fontWeight: active ? 700 : 400, gap: 3 }),
  modal: { position: "fixed", inset: 0, background: "#000b", display: "flex", alignItems: "flex-end", zIndex: 200 },
  modalBox: { background: COLORS.card, borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 430, margin: "0 auto", maxHeight: "85vh", overflowY: "auto" },
};

// ─── Login ──────────────────────────────────────────────────
function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    if (!email || !password) { setError("Please enter email and password"); return; }
    setLoading(true); setError("");
    try { await signInWithEmailAndPassword(auth, email, password); }
    catch { setError("❌ Invalid email or password"); }
    setLoading(false);
  }

  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <div style={{ fontSize: 52, marginBottom: 12 }}>💰</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.accent, marginBottom: 4 }}>ChitTracker</div>
      <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 32 }}>Sign in to continue</div>
      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`, borderRadius: 20, padding: 32, width: "100%", maxWidth: 360 }}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>🔐 Login</div>
        <input style={s.input} placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
        <input style={s.input} placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} />
        {error && <div style={{ color: COLORS.red, fontSize: 13, marginBottom: 12 }}>{error}</div>}
        <button onClick={handleLogin} disabled={loading} style={{ background: COLORS.accent, color: "#000", border: "none", borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer", width: "100%", opacity: loading ? 0.7 : 1 }}>
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </div>
    </div>
  );
}

// ─── Home Screen (Chit Cards) ───────────────────────────────
function HomeScreen({ chits, isAdmin, onSelectChit, onAddChit, onLogout, user, saving }) {
  const allCollected = chits.reduce((s, c) => s + (c.payments||[]).filter(p => p.paid).reduce((ss, p) => ss + p.amount, 0), 0);
  const allPaidOut = chits.reduce((s, c) => s + (c.payouts||[]).reduce((ss, p) => ss + p.amount, 0), 0);
  const currentMonth = new Date().toISOString().slice(0, 7);

  return (
    <div style={s.app}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      {saving && <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 3, background: COLORS.accent, zIndex: 400 }} />}

      {/* Header */}
      <div style={s.header}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.accent }}>💰 ChitTracker
            <span style={{ fontSize: 10, background: isAdmin ? "#f0c04033" : "#60a5fa33", color: isAdmin ? COLORS.accent : COLORS.muted, borderRadius: 6, padding: "2px 6px", marginLeft: 8 }}>
              {isAdmin ? "👑 Admin" : "👁 Guest"}
            </span>
          </div>
          <div style={{ fontSize: 11, color: COLORS.muted }}>{user?.email}</div>
        </div>
        <button onClick={onLogout} style={{ ...s.btn(COLORS.redSoft, COLORS.red), fontSize: 12, padding: "6px 10px" }}>🚪 Logout</button>
      </div>

      <div style={s.body}>
        {/* Overall Summary */}
        <div style={s.card}>
          <div style={s.cardTitle}>Overall Summary</div>
          <div style={s.statRow}>
            <div style={s.stat}><div style={s.statVal}>{chits.length}</div><div style={s.statLabel}>Total Chits</div></div>
            <div style={s.stat}><div style={{ ...s.statVal, color: COLORS.green }}>₹{allCollected.toLocaleString()}</div><div style={s.statLabel}>Collected</div></div>
            <div style={s.stat}><div style={{ ...s.statVal, color: balance => balance >= 0 ? COLORS.green : COLORS.red }}> ₹{(allCollected - allPaidOut).toLocaleString()}</div><div style={s.statLabel}>Balance</div></div>
          </div>
        </div>

        {/* Chit Cards */}
        <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 10, fontWeight: 600 }}>YOUR CHITS</div>

        {chits.length === 0 && (
          <div style={{ ...s.card, textAlign: "center", padding: 40 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>💰</div>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>No Chits Yet</div>
            <div style={{ color: COLORS.muted, fontSize: 13, marginBottom: 20 }}>{isAdmin ? "Tap below to create your first chit" : "No chits available. Contact admin."}</div>
            {isAdmin && <button onClick={onAddChit} style={{ ...s.btn(COLORS.accent, "#000"), padding: "12px 24px" }}>+ Create First Chit</button>}
          </div>
        )}

        {chits.map((chit, idx) => {
          const color = CHIT_COLORS[chit.colorIdx];
          const members = (chit.members||[]).filter(m => m.active);
          const collected = (chit.payments||[]).filter(p => p.paid).reduce((s, p) => s + p.amount, 0);
          const paidOut = (chit.payouts||[]).reduce((s, p) => s + p.amount, 0);
          const bal = collected - paidOut;
          const monthPaid = (chit.payments||[]).filter(p => p.month === currentMonth && p.paid).length;
          const progress = members.length ? (monthPaid / members.length) * 100 : 0;
          const lastPayout = (chit.payouts||[]).slice(-1)[0];

          return (
            <div key={chit.id} onClick={() => onSelectChit(chit.id)}
              style={{ background: COLORS.card, border: `2px solid ${color}44`, borderRadius: 20, padding: 18, marginBottom: 14, cursor: "pointer", position: "relative", overflow: "hidden" }}>

              {/* Color accent bar */}
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: color, borderRadius: "20px 20px 0 0" }} />

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 700, color }}>{chit.name}</div>
                  <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>₹{chit.amount}/month · {chit.duration} months · {members.length} members</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: COLORS.muted }}>Balance</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: bal >= 0 ? COLORS.green : COLORS.red }}>₹{bal.toLocaleString()}</div>
                </div>
              </div>

              {/* Stats row */}
              <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                <div style={{ flex: 1, background: COLORS.bg, borderRadius: 10, padding: "8px 10px" }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.green }}>₹{collected.toLocaleString()}</div>
                  <div style={{ fontSize: 10, color: COLORS.muted }}>Collected</div>
                </div>
                <div style={{ flex: 1, background: COLORS.bg, borderRadius: 10, padding: "8px 10px" }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.red }}>₹{paidOut.toLocaleString()}</div>
                  <div style={{ fontSize: 10, color: COLORS.muted }}>Paid Out</div>
                </div>
                <div style={{ flex: 1, background: COLORS.bg, borderRadius: 10, padding: "8px 10px" }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.accent }}>{members.length}</div>
                  <div style={{ fontSize: 10, color: COLORS.muted }}>Members</div>
                </div>
              </div>

              {/* This month progress */}
              <div style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 11, color: COLORS.muted }}>This month: {monthPaid}/{members.length} paid</span>
                  <span style={{ fontSize: 11, color }}>{Math.round(progress)}%</span>
                </div>
                <div style={{ background: COLORS.cardBorder, borderRadius: 6, height: 6 }}>
                  <div style={{ background: color, height: "100%", width: `${progress}%`, borderRadius: 6, transition: "width 0.4s" }} />
                </div>
              </div>

              {lastPayout && (
                <div style={{ fontSize: 11, color: COLORS.muted }}>
                  🏆 Last payout: <b style={{ color }}>{(chit.members||[]).find(m => m.id === lastPayout.memberId)?.name || "—"}</b> · {fmt(lastPayout.month)}
                </div>
              )}

              <div style={{ position: "absolute", right: 16, bottom: 16, fontSize: 20, opacity: 0.3 }}>→</div>
            </div>
          );
        })}

        {isAdmin && chits.length > 0 && (
          <button onClick={onAddChit} style={{ ...s.btn(COLORS.accent, "#000"), width: "100%", padding: 14, fontSize: 15, marginTop: 4 }}>+ Add New Chit</button>
        )}
      </div>
    </div>
  );
}

// ─── Chit Detail Page ───────────────────────────────────────
function ChitDetailPage({ chit, isAdmin, onBack, onSave, onDelete, showToast }) {
  const [tab, setTab] = useState("dashboard");
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [showAddMember, setShowAddMember] = useState(false);
  const [showAddPayout, setShowAddPayout] = useState(false);
  const [showEditChit, setShowEditChit] = useState(false);
  const [newMember, setNewMember] = useState({ name: "", phone: "" });
  const [newPayout, setNewPayout] = useState({ memberId: "", month: new Date().toISOString().slice(0,7), amount: "", notes: "" });
  const [editChitData, setEditChitData] = useState(null);

  const color = CHIT_COLORS[chit.colorIdx];
  const chitMembers = (chit.members||[]).filter(m => m.active);
  const totalCollected = (chit.payments||[]).filter(p => p.paid).reduce((s, p) => s + p.amount, 0);
  const totalPaidOut = (chit.payouts||[]).reduce((s, p) => s + p.amount, 0);
  const balance = totalCollected - totalPaidOut;
  const monthPayments = (chit.payments||[]).filter(p => p.month === selectedMonth);
  const paidThisMonth = monthPayments.filter(p => p.paid).length;
  const unpaidThisMonth = chitMembers.filter(m => {
    const p = (chit.payments||[]).find(p => p.memberId === m.id && p.month === selectedMonth);
    return !p || !p.paid;
  });

  function getMemberName(id) {
    return (chit.members||[]).find(m => m.id === id)?.name || "Unknown";
  }

  async function addMember() {
    if (!newMember.name.trim()) return;
    const m = { id: Date.now(), name: newMember.name, phone: newMember.phone, joinDate: new Date().toISOString().split("T")[0], active: true };
    await onSave({ ...chit, members: [...(chit.members||[]), m] });
    setNewMember({ name: "", phone: "" });
    setShowAddMember(false);
    showToast("✅ Member added!");
  }

  async function deleteMember(memberId) {
    if (!window.confirm("Delete this member?")) return;
    await onSave({ ...chit, members: (chit.members||[]).filter(m => m.id !== memberId), payments: (chit.payments||[]).filter(p => p.memberId !== memberId) });
    showToast("🗑 Member deleted!");
  }

  async function togglePayment(memberId, month) {
    const existing = (chit.payments||[]).find(p => p.memberId === memberId && p.month === month);
    let payments;
    if (existing) {
      payments = (chit.payments||[]).map(p => p.memberId === memberId && p.month === month ? { ...p, paid: !p.paid, date: !p.paid ? new Date().toISOString().split("T")[0] : null } : p);
    } else {
      payments = [...(chit.payments||[]), { id: Date.now(), memberId, month, amount: chit.amount, paid: true, date: new Date().toISOString().split("T")[0] }];
    }
    await onSave({ ...chit, payments });
    showToast("💳 Payment updated!");
  }

  async function addPayout() {
    if (!newPayout.memberId || !newPayout.amount) return;
    const p = { id: Date.now(), memberId: parseInt(newPayout.memberId), month: newPayout.month, amount: parseInt(newPayout.amount), date: new Date().toISOString().split("T")[0], notes: newPayout.notes };
    await onSave({ ...chit, payouts: [...(chit.payouts||[]), p] });
    setShowAddPayout(false);
    setNewPayout({ memberId: "", month: new Date().toISOString().slice(0,7), amount: "", notes: "" });
    showToast("🏆 Payout recorded!");
  }

  async function updateChit() {
    await onSave({ ...editChitData, amount: parseInt(editChitData.amount), duration: parseInt(editChitData.duration) });
    setShowEditChit(false);
    showToast("✅ Chit updated!");
  }

  return (
    <div style={s.app}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ ...s.header, borderBottom: `3px solid ${color}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={onBack} style={{ ...s.btn(COLORS.cardBorder, COLORS.muted), padding: "6px 10px", fontSize: 16 }}>←</button>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color }}>{chit.name}</div>
            <div style={{ fontSize: 11, color: COLORS.muted }}>₹{chit.amount}/month · {chit.duration} months · {chitMembers.length} members</div>
          </div>
        </div>
        {isAdmin && (
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => { setEditChitData({ ...chit }); setShowEditChit(true); }} style={{ ...s.btn(COLORS.cardBorder, COLORS.muted), padding: "5px 10px", fontSize: 12 }}>✏️</button>
            <button onClick={() => { if (window.confirm(`Delete ${chit.name}?`)) onDelete(chit.id); }} style={{ ...s.btn(COLORS.redSoft, COLORS.red), padding: "5px 10px", fontSize: 12 }}>🗑</button>
          </div>
        )}
      </div>

      <div style={s.body}>

        {/* DASHBOARD */}
        {tab === "dashboard" && (
          <>
            <div style={s.statRow}>
              <div style={s.stat}><div style={s.statVal}>₹{totalCollected.toLocaleString()}</div><div style={s.statLabel}>Collected</div></div>
              <div style={s.stat}><div style={{ ...s.statVal, color: COLORS.red }}>₹{totalPaidOut.toLocaleString()}</div><div style={s.statLabel}>Paid Out</div></div>
              <div style={s.stat}><div style={{ ...s.statVal, color: balance >= 0 ? COLORS.green : COLORS.red }}>₹{balance.toLocaleString()}</div><div style={s.statLabel}>Balance</div></div>
            </div>

            <div style={s.card}>
              <div style={s.cardTitle}>This Month — {fmt(selectedMonth)}</div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: COLORS.muted }}>{paidThisMonth} of {chitMembers.length} paid</span>
                <span style={s.badge(COLORS.green)}>₹{monthPayments.filter(p=>p.paid).reduce((ss,p)=>ss+p.amount,0).toLocaleString()}</span>
              </div>
              <div style={{ background: COLORS.cardBorder, borderRadius: 6, height: 8, overflow: "hidden" }}>
                <div style={{ background: color, height: "100%", width: `${chitMembers.length ? (paidThisMonth / chitMembers.length) * 100 : 0}%`, borderRadius: 6, transition: "width 0.4s" }} />
              </div>
            </div>

            {unpaidThisMonth.length > 0 && (
              <div style={s.card}>
                <div style={s.cardTitle}>⚠️ Pending Payments</div>
                {unpaidThisMonth.map((member, i) => (
                  <div key={member.id} style={s.row}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={s.avatar(avatarColors[i % avatarColors.length])}>{member.name[0]}</div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{member.name}</div>
                        <div style={{ fontSize: 12, color: COLORS.muted }}>₹{chit.amount} due</div>
                      </div>
                    </div>
                    {isAdmin && <button onClick={() => showToast(`🔔 Reminder noted for ${member.name}!`)} style={s.btn(COLORS.accentSoft, COLORS.accent)}>🔔 Remind</button>}
                  </div>
                ))}
              </div>
            )}

            <div style={s.card}>
              <div style={s.cardTitle}>Recent Payouts</div>
              {(chit.payouts||[]).length === 0 && <div style={{ color: COLORS.muted, fontSize: 13 }}>No payouts yet</div>}
              {(chit.payouts||[]).slice(-3).reverse().map(p => (
                <div key={p.id} style={s.row}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ fontSize: 22 }}>🏆</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{getMemberName(p.memberId)}</div>
                      <div style={{ fontSize: 12, color: COLORS.muted }}>{fmt(p.month)}{p.notes ? ` · ${p.notes}` : ""}</div>
                    </div>
                  </div>
                  <span style={s.badge(COLORS.green)}>₹{p.amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* PAYMENTS */}
        {tab === "payments" && (
          <>
            <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8, marginBottom: 12 }}>
              {months.map(m => (
                <button key={m} onClick={() => setSelectedMonth(m)} style={{ ...s.btn(selectedMonth === m ? color : COLORS.card, selectedMonth === m ? "#000" : COLORS.muted), border: `1px solid ${COLORS.cardBorder}`, whiteSpace: "nowrap", flexShrink: 0, fontSize: 12 }}>{fmt(m)}</button>
              ))}
            </div>
            <div style={s.card}>
              <div style={s.cardTitle}>Payments — {fmt(selectedMonth)}</div>
              {chitMembers.length === 0 && <div style={{ color: COLORS.muted, fontSize: 13 }}>No members yet.</div>}
              {chitMembers.map((member, i) => {
                const payment = (chit.payments||[]).find(p => p.memberId === member.id && p.month === selectedMonth);
                const paid = payment?.paid || false;
                return (
                  <div key={member.id} style={s.row}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 20, fontSize: 12, color: COLORS.muted, fontWeight: 700 }}>{i+1}.</div>
                      <div style={s.avatar(avatarColors[i % avatarColors.length])}>{member.name[0]}</div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{member.name}</div>
                        <div style={{ fontSize: 12, color: COLORS.muted }}>{paid ? `Paid on ${payment.date}` : "Not paid"}</div>
                      </div>
                    </div>
                    {isAdmin
                      ? <button onClick={() => togglePayment(member.id, selectedMonth)} style={s.btn(paid ? COLORS.greenSoft : COLORS.redSoft, paid ? COLORS.green : COLORS.red)}>{paid ? "✓ Paid" : "Mark Paid"}</button>
                      : <span style={s.badge(paid ? COLORS.green : COLORS.red)}>{paid ? "✓ Paid" : "Pending"}</span>
                    }
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* MEMBERS */}
        {tab === "members" && (
          <>
            <div style={s.card}>
              <div style={s.cardTitle}>Members ({chitMembers.length} active)</div>
              {(chit.members||[]).length === 0 && <div style={{ color: COLORS.muted, fontSize: 13 }}>No members yet.</div>}
              {(chit.members||[]).filter(m => m.active).map((member, i) => {
                const mp = (chit.payments||[]).filter(p => p.memberId === member.id && p.paid);
                const hasPayout = (chit.payouts||[]).find(p => p.memberId === member.id);
                return (
                  <div key={member.id} style={s.row}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 20, fontSize: 12, color: COLORS.muted, fontWeight: 700 }}>{i+1}.</div>
                      <div style={s.avatar(avatarColors[i % avatarColors.length])}>{member.name[0]}</div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{member.name}</div>
                        <div style={{ fontSize: 12, color: COLORS.muted }}>📞 {member.phone || "—"} · {mp.length} months paid</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      {hasPayout && <span style={s.badge(COLORS.accent)}>🏆</span>}
                      {isAdmin && <button onClick={() => deleteMember(member.id)} style={{ ...s.btn(COLORS.redSoft, COLORS.red), fontSize: 11, padding: "4px 8px" }}>🗑</button>}
                    </div>
                  </div>
                );
              })}
            </div>
            {isAdmin && <button onClick={() => setShowAddMember(true)} style={{ ...s.btn(color, "#000"), width: "100%", padding: 14, fontSize: 15 }}>+ Add Member</button>}
          </>
        )}

        {/* REPORTS */}
        {tab === "reports" && (
          <>
            <div style={s.card}>
              <div style={s.cardTitle}>Month-wise Summary</div>
              {months.filter(m => (chit.payments||[]).some(p => p.month === m) || (chit.payouts||[]).some(p => p.month === m)).length === 0 && <div style={{ color: COLORS.muted, fontSize: 13 }}>No data yet.</div>}
              {months.filter(m => (chit.payments||[]).some(p => p.month === m) || (chit.payouts||[]).some(p => p.month === m)).map(m => {
                const mP = (chit.payments||[]).filter(p => p.month === m);
                const collected = mP.filter(p => p.paid).reduce((ss, p) => ss + p.amount, 0);
                const payout = (chit.payouts||[]).find(p => p.month === m);
                const pending = mP.filter(p => !p.paid).length;
                return (
                  <div key={m} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${COLORS.cardBorder}` }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{fmt(m)}</div>
                      <div style={{ fontSize: 11, color: COLORS.muted }}>{pending > 0 ? `${pending} pending` : "All paid ✓"}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      {collected > 0 && <div style={{ fontSize: 13, color: COLORS.green, fontWeight: 600 }}>+₹{collected.toLocaleString()}</div>}
                      {payout && <div style={{ fontSize: 11, color: COLORS.red }}>−₹{payout.amount.toLocaleString()} payout</div>}
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={s.card}>
              <div style={s.cardTitle}>Payout History</div>
              {(chit.payouts||[]).length === 0 && <div style={{ color: COLORS.muted, fontSize: 13, marginBottom: 12 }}>No payouts recorded.</div>}
              {(chit.payouts||[]).map(p => (
                <div key={p.id} style={s.row}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{getMemberName(p.memberId)}</div>
                    <div style={{ fontSize: 12, color: COLORS.muted }}>{fmt(p.month)}{p.notes ? ` · ${p.notes}` : ""}</div>
                  </div>
                  <span style={s.badge(COLORS.green)}>₹{p.amount.toLocaleString()}</span>
                </div>
              ))}
              {isAdmin && <button onClick={() => setShowAddPayout(true)} style={{ ...s.btn(color, "#000"), width: "100%", padding: 12, marginTop: 10 }}>+ Record Payout</button>}
            </div>
          </>
        )}
      </div>

      {/* Bottom Nav */}
      <div style={s.navBar}>
        {[{ id: "dashboard", icon: "🏠", label: "Dashboard" }, { id: "payments", icon: "💳", label: "Payments" }, { id: "members", icon: "👥", label: "Members" }, { id: "reports", icon: "📊", label: "Reports" }].map(n => (
          <div key={n.id} onClick={() => setTab(n.id)} style={s.navItem(tab === n.id)}>
            <span style={{ fontSize: 20 }}>{n.icon}</span>
            {n.label}
          </div>
        ))}
      </div>

      {/* Modals */}
      {isAdmin && showAddMember && (<div style={s.modal} onClick={() => setShowAddMember(false)}><div style={s.modalBox} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Add Member</div>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 16 }}>Adding to: <b style={{ color }}>{chit.name}</b></div>
        <input style={s.input} placeholder="Full Name *" value={newMember.name} onChange={e => setNewMember(p => ({ ...p, name: e.target.value }))} />
        <input style={s.input} placeholder="Phone Number" value={newMember.phone} onChange={e => setNewMember(p => ({ ...p, phone: e.target.value }))} />
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => setShowAddMember(false)} style={{ ...s.btn(COLORS.cardBorder, COLORS.muted), flex: 1, padding: 12 }}>Cancel</button>
          <button onClick={addMember} style={{ ...s.btn(COLORS.accent, "#000"), flex: 2, padding: 12 }}>Add Member</button>
        </div>
      </div></div>)}

      {isAdmin && showAddPayout && (<div style={s.modal} onClick={() => setShowAddPayout(false)}><div style={s.modalBox} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Record Payout</div>
        <select style={s.input} value={newPayout.memberId} onChange={e => setNewPayout(p => ({ ...p, memberId: e.target.value }))}>
          <option value="">Select Member *</option>
          {chitMembers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <select style={s.input} value={newPayout.month} onChange={e => setNewPayout(p => ({ ...p, month: e.target.value }))}>
          {months.map(m => <option key={m} value={m}>{fmt(m)}</option>)}
        </select>
        <input style={s.input} placeholder="Payout Amount (₹) *" type="number" value={newPayout.amount} onChange={e => setNewPayout(p => ({ ...p, amount: e.target.value }))} />
        <input style={s.input} placeholder="Notes (optional)" value={newPayout.notes} onChange={e => setNewPayout(p => ({ ...p, notes: e.target.value }))} />
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => setShowAddPayout(false)} style={{ ...s.btn(COLORS.cardBorder, COLORS.muted), flex: 1, padding: 12 }}>Cancel</button>
          <button onClick={addPayout} style={{ ...s.btn(COLORS.accent, "#000"), flex: 2, padding: 12 }}>Save Payout</button>
        </div>
      </div></div>)}

      {isAdmin && showEditChit && editChitData && (<div style={s.modal} onClick={() => setShowEditChit(false)}><div style={s.modalBox} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Edit Chit</div>
        <input style={s.input} placeholder="Chit Name" value={editChitData.name} onChange={e => setEditChitData(p => ({ ...p, name: e.target.value }))} />
        <input style={s.input} placeholder="Monthly Amount (₹)" type="number" value={editChitData.amount} onChange={e => setEditChitData(p => ({ ...p, amount: e.target.value }))} />
        <input style={s.input} placeholder="Duration (months)" type="number" value={editChitData.duration} onChange={e => setEditChitData(p => ({ ...p, duration: e.target.value }))} />
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => setShowEditChit(false)} style={{ ...s.btn(COLORS.cardBorder, COLORS.muted), flex: 1, padding: 12 }}>Cancel</button>
          <button onClick={updateChit} style={{ ...s.btn(COLORS.accent, "#000"), flex: 2, padding: 12 }}>Save Changes</button>
        </div>
      </div></div>)}
    </div>
  );
}

// ─── Add Chit Modal ─────────────────────────────────────────
function AddChitModal({ chits, onAdd, onClose }) {
  const [newChit, setNewChit] = useState({ name: "", amount: "", duration: "", startMonth: new Date().toISOString().slice(0,7) });

  async function handleAdd() {
    if (!newChit.name.trim() || !newChit.amount) return;
    const c = { id: Date.now(), name: newChit.name, amount: parseInt(newChit.amount), duration: parseInt(newChit.duration) || 12, startMonth: newChit.startMonth, members: [], payments: [], payouts: [], colorIdx: chits.length % CHIT_COLORS.length, createdAt: Date.now() };
    await onAdd(c);
    onClose();
  }

  return (
    <div style={s.modal} onClick={onClose}>
      <div style={s.modalBox} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Create New Chit</div>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 16 }}>Saves to Firebase automatically ☁️</div>
        <input style={s.input} placeholder="Chit Name * (e.g. Chit 1)" value={newChit.name} onChange={e => setNewChit(p => ({ ...p, name: e.target.value }))} />
        <input style={s.input} placeholder="Monthly Amount (₹) *" type="number" value={newChit.amount} onChange={e => setNewChit(p => ({ ...p, amount: e.target.value }))} />
        <input style={s.input} placeholder="Duration (months, e.g. 12)" type="number" value={newChit.duration} onChange={e => setNewChit(p => ({ ...p, duration: e.target.value }))} />
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>Start Month</div>
        <input style={s.input} type="month" value={newChit.startMonth} onChange={e => setNewChit(p => ({ ...p, startMonth: e.target.value }))} />
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ ...s.btn(COLORS.cardBorder, COLORS.muted), flex: 1, padding: 12 }}>Cancel</button>
          <button onClick={handleAdd} style={{ ...s.btn(COLORS.accent, "#000"), flex: 2, padding: 12 }}>Create Chit ☁️</button>
        </div>
      </div>
    </div>
  );
}

// ─── Root App ────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [chits, setChits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedChitId, setSelectedChitId] = useState(null);
  const [showAddChit, setShowAddChit] = useState(false);
  const [toast, setToast] = useState(null);

  const role = user ? (ROLES[user.email] || "guest") : null;
  const isAdmin = role === "admin";
  const activeChit = chits.find(c => String(c.id) === String(selectedChitId));

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => { setUser(u); setAuthLoading(false); });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(collection(db, "chits"), snapshot => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      data.sort((a, b) => a.createdAt - b.createdAt);
      setChits(data);
      setLoading(false);
    }, () => setLoading(false));
    return () => unsub();
  }, [user]);

  function showToast(msg, color) {
    setToast({ msg, color: color || COLORS.green });
    setTimeout(() => setToast(null), 2500);
  }

  async function handleLogout() {
    await signOut(auth);
    setUser(null); setChits([]); setSelectedChitId(null);
  }

  async function saveChit(chitObj) {
    if (!isAdmin) return;
    setSaving(true);
    try { await setDoc(doc(db, "chits", String(chitObj.id)), chitObj); }
    catch { showToast("❌ Save failed!", COLORS.red); }
    setSaving(false);
  }

  async function addChit(c) {
    await saveChit(c);
    setSelectedChitId(String(c.id));
    showToast("✅ Chit created!");
  }

  async function deleteChit(id) {
    await deleteDoc(doc(db, "chits", String(id)));
    setSelectedChitId(null);
    showToast("🗑 Chit deleted!");
  }

  if (authLoading) return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>💰</div>
        <div style={{ color: COLORS.accent, fontWeight: 700 }}>Loading...</div>
      </div>
    </div>
  );

  if (!user) return <LoginScreen />;

  if (loading) return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🔥</div>
        <div style={{ color: COLORS.accent, fontWeight: 700 }}>Loading ChitTracker...</div>
      </div>
    </div>
  );

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      {toast && <div style={{ position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)", background: toast.color, color: "#000", borderRadius: 10, padding: "10px 20px", fontWeight: 600, fontSize: 13, zIndex: 500, whiteSpace: "nowrap", boxShadow: "0 4px 20px #0006" }}>{toast.msg}</div>}
      {saving && <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 3, background: COLORS.accent, zIndex: 400 }} />}

      {activeChit
        ? <ChitDetailPage chit={activeChit} isAdmin={isAdmin} onBack={() => setSelectedChitId(null)} onSave={saveChit} onDelete={deleteChit} showToast={showToast} />
        : <HomeScreen chits={chits} isAdmin={isAdmin} onSelectChit={id => setSelectedChitId(String(id))} onAddChit={() => setShowAddChit(true)} onLogout={handleLogout} user={user} saving={saving} />
      }

      {isAdmin && showAddChit && <AddChitModal chits={chits} onAdd={addChit} onClose={() => setShowAddChit(false)} />}
    </>
  );
}
