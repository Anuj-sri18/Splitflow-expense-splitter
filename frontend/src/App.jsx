import { useState, useEffect } from 'react';
import './App.css';

const API = 'https://splitflow-api-shsn.onrender.com/api';

const AVATAR_COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6'];
const getColor = (name) =>
  AVATAR_COLORS[name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % AVATAR_COLORS.length];

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [result, setResult] = useState({ settlements: [], rawTransactionCount: 0, simplifiedCount: 0 });
  const [members, setMembers] = useState(['Aman', 'Riya', 'Kabir']);
  const [newMember, setNewMember] = useState('');
  const [form, setForm] = useState({ title: '', paidBy: 'Aman', amount: '', splitBetween: ['Aman', 'Riya', 'Kabir'] });
  const [copied, setCopied] = useState(false);

  const loadData = async () => {
    const [expRes, settleRes] = await Promise.all([
      fetch(`${API}/expenses`).then(r => r.json()),
      fetch(`${API}/settle`).then(r => r.json())
    ]);
    setExpenses(expRes);
    setResult(settleRes);

    const existingNames = new Set(members);
    expRes.forEach(e => {
      existingNames.add(e.paidBy);
      e.splitBetween.forEach(p => existingNames.add(p));
    });
    setMembers(Array.from(existingNames));
  };

  useEffect(() => { loadData(); }, []);

  const addMember = () => {
    const trimmed = newMember.trim();
    if (trimmed && !members.includes(trimmed)) {
      setMembers([...members, trimmed]);
      setForm(f => ({ ...f, splitBetween: [...f.splitBetween, trimmed] }));
    }
    setNewMember('');
  };

  const toggleSplitMember = (person) => {
    setForm(f => ({
      ...f,
      splitBetween: f.splitBetween.includes(person)
        ? f.splitBetween.filter(p => p !== person)
        : [...f.splitBetween, person]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.splitBetween.length) return alert('Select at least one person to split with!');
    await fetch(`${API}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: form.title,
        paidBy: form.paidBy,
        amount: Number(form.amount),
        splitBetween: form.splitBetween
      })
    });
    setForm(f => ({ ...f, title: '', amount: '' }));
    loadData();
  };

  const handleReset = async () => {
    await fetch(`${API}/reset`, { method: 'DELETE' });
    loadData();
  };

  const copySummary = () => {
    const text = result.settlements.map(s => `${s.from} pays ${s.to}: ₹${s.amount}`).join('\n');
    navigator.clipboard.writeText(text || 'All settled up!');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalSpend = expenses.reduce((sum, e) => sum + e.amount, 0);
  const savedTx = Math.max(0, result.rawTransactionCount - result.simplifiedCount);

  return (
    <div className="page">
      <header className="header">
        <div>
          <span className="badge">DSA • Greedy Max-Heap Engine</span>
          <h1 className="title">SPLITFLOW</h1>
          <p className="subtitle">Minimum Cash-Flow Group Expense Simplifier</p>
        </div>
        <button onClick={handleReset} className="reset-btn">Reset All</button>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Group Spend</span>
          <span className="stat-value">₹{totalSpend.toLocaleString()}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Optimized Transfers</span>
          <span className="stat-value green">
            {result.simplifiedCount} <small className="stat-muted">/ {result.rawTransactionCount} raw</small>
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Transactions Eliminated</span>
          <span className="stat-value indigo">{savedTx} saved</span>
        </div>
      </div>

      <div className="main-grid">
        <section className="card">
          <h2 className="card-title">+ Add New Expense</h2>

          <div className="member-section">
            <label className="label">Group Members</label>
            <div className="chip-row">
              {members.map(m => (
                <span key={m} className="member-pill" style={{ borderColor: getColor(m) }}>
                  <span className="dot" style={{ background: getColor(m) }} />
                  {m}
                </span>
              ))}
            </div>
            <div className="add-member-row">
              <input
                placeholder="Add person (e.g., Neha)"
                value={newMember}
                onChange={e => setNewMember(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addMember())}
                className="input add-member-input"
              />
              <button type="button" onClick={addMember} className="secondary-btn">+ Add</button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="form-grid">
            <div>
              <label className="label">Expense Title</label>
              <input
                placeholder="e.g., Dinner at Barbeque Nation"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className="input"
                required
              />
            </div>

            <div className="two-col-inputs">
              <div>
                <label className="label">Paid By</label>
                <select
                  value={form.paidBy}
                  onChange={e => setForm({ ...form, paidBy: e.target.value })}
                  className="input"
                >
                  {members.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  placeholder="1500"
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  className="input"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Split Between (Click to toggle)</label>
              <div className="chip-row">
                {members.map(person => {
                  const active = form.splitBetween.includes(person);
                  return (
                    <button
                      type="button"
                      key={person}
                      onClick={() => toggleSplitMember(person)}
                      className={`toggle-chip ${active ? 'active' : ''}`}
                    >
                      {active ? '✓ ' : '+ '}{person}
                    </button>
                  );
                })}
              </div>
            </div>

            <button type="submit" className="primary-btn">Add Expense & Recalculate</button>
          </form>
        </section>

        <div className="right-col">
          <section className="card highlight">
            <div className="card-header-row">
              <h2 className="card-title">⚡ Optimized Settlements</h2>
              <button onClick={copySummary} className="copy-btn">
                {copied ? '✓ Copied!' : 'Copy Summary'}
              </button>
            </div>

            {result.settlements.length === 0 ? (
              <p className="empty-text">Everyone is settled up! Add an expense to see simplified debts.</p>
            ) : (
              <div className="list-stack">
                {result.settlements.map((s, i) => (
                  <div key={i} className="settlement-row">
                    <div className="person-tag">
                      <span className="avatar" style={{ background: getColor(s.from) }}>{s.from[0]}</span>
                      <b>{s.from}</b>
                    </div>

                    <div className="flow-arrow">
                      <span className="amount-pill">pays ₹{s.amount}</span>
                      <span className="arrow-line">────────▶</span>
                    </div>

                    <div className="person-tag">
                      <span className="avatar" style={{ background: getColor(s.to) }}>{s.to[0]}</span>
                      <b>{s.to}</b>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h2 className="card-title">🧾 Expense Log ({expenses.length})</h2>
            {expenses.length === 0 ? (
              <p className="empty-text">No expenses recorded yet.</p>
            ) : (
              <div className="list-stack expense-scroll">
                {expenses.slice().reverse().map(e => (
                  <div key={e.id} className="expense-item">
                    <div>
                      <div className="expense-title">{e.title}</div>
                      <div className="expense-meta">
                        Paid by <b>{e.paidBy}</b> • Split among {e.splitBetween.join(', ')}
                      </div>
                    </div>
                    <div className="expense-amount">₹{e.amount}</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}