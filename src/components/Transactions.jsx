import { useEffect, useState } from 'react';
import { getTransactions, saveTransactions } from '../utils/storage';
import Sheet from './ui/Sheet';
import AnimatedNumber from './ui/AnimatedNumber';
import { useToast } from './ui/Toast';
import { formatINR } from './ui/hooks';

const FILTERS = ['All', 'Income', 'Expense'];
const EXPENSE_CATEGORIES = ['Food', 'Groceries', 'Transport', 'Bills', 'Shopping', 'Health', 'Entertainment', 'Other'];
const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Interest', 'Gift', 'Other'];
const EMPTY_TX = { description: '', amount: '', category: 'Food', type: 'Expense' };

const todayISO = () => new Date().toISOString().split('T')[0];

const dateLabel = (iso) => {
  const today = todayISO();
  const yesterday = new Date(Date.now() - 864e5).toISOString().split('T')[0];
  if (iso === today) return 'Today';
  if (iso === yesterday) return 'Yesterday';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

function Transactions({ profile }) {
  const toast = useToast();
  const [filter, setFilter] = useState('All');
  const [transactions, setTransactions] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTx, setNewTx] = useState(EMPTY_TX);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    const loaded = getTransactions();
    if (loaded && loaded.length > 0) {
      setTransactions(loaded);
    } else {
      const income = Number(profile?.income) || 50000;
      const initial = [{ id: Date.now(), date: todayISO(), description: 'Initial Balance', amount: income, category: 'Income' }];
      setTransactions(initial);
      saveTransactions(initial);
    }
  }, [profile]);

  const persist = (list) => {
    setTransactions(list);
    saveTransactions(list);
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const amountNum = Number(newTx.amount);
    if (!newTx.description.trim() || !amountNum) return;

    const tx = {
      id: Date.now(),
      date: todayISO(),
      description: newTx.description.trim(),
      amount: newTx.type === 'Expense' ? -Math.abs(amountNum) : Math.abs(amountNum),
      category: newTx.category,
    };
    persist([tx, ...transactions]);
    setIsAdding(false);
    setNewTx(EMPTY_TX);
    toast(`${newTx.type} of ${formatINR(Math.abs(amountNum))} added`, 'success');
  };

  const handleDelete = (id) => {
    setRemovingId(id);
    setTimeout(() => {
      setTransactions((list) => {
        const updated = list.filter((t) => t.id !== id);
        saveTransactions(updated);
        return updated;
      });
      setRemovingId(null);
    }, 260);
  };

  const setType = (type) =>
    setNewTx((tx) => ({ ...tx, type, category: type === 'Expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0] }));

  const filtered = transactions.filter((t) => {
    if (filter === 'Income') return t.amount > 0;
    if (filter === 'Expense') return t.amount < 0;
    return true;
  });

  const totalIn = transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalOut = transactions.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  // Group by date, preserving order
  const groups = [];
  filtered.forEach((t) => {
    const label = dateLabel(t.date);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(t);
    else groups.push({ label, items: [t] });
  });

  const categories = newTx.type === 'Expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <div className="stagger" style={{ paddingBottom: 24 }}>
      <header className="page-header flex justify-between items-end gap-3 flex-wrap">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">Review your recent activity.</p>
        </div>
        <button className="btn-primary btn-sm" style={{ padding: '0.6rem 1rem', fontSize: '0.9rem' }} onClick={() => setIsAdding(true)}>
          + Add
        </button>
      </header>

      <section className="grid-2 mb-4">
        <div className="card card-sm">
          <div className="eyebrow mb-1">Money in</div>
          <div className="font-bold text-lg text-success">
            <AnimatedNumber value={totalIn} format={(n) => formatINR(n)} />
          </div>
        </div>
        <div className="card card-sm">
          <div className="eyebrow mb-1">Money out</div>
          <div className="font-bold text-lg">
            <AnimatedNumber value={totalOut} format={(n) => formatINR(n)} />
          </div>
        </div>
      </section>

      <div
        className="segmented mb-4"
        role="tablist"
        aria-label="Filter transactions"
        style={{ '--count': FILTERS.length, '--index': FILTERS.indexOf(filter) }}
      >
        {FILTERS.map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? 'is-active' : ''} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      <section className="card" style={{ padding: '0.5rem' }} key={filter}>
        {groups.length === 0 ? (
          <div className="empty-state">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 4h16v16H4z" /><path d="M8 9h8M8 13h5" /></svg>
            <p className="m-0">No transactions found.</p>
          </div>
        ) : (
          groups.map((g) => (
            <div key={g.label}>
              <div className="list-group-label">{g.label}</div>
              <div className="stagger">
                {g.items.map((t) => {
                  const isIncome = t.amount > 0;
                  return (
                    <div key={t.id} className={`list-item ${removingId === t.id ? 'is-removing' : ''}`}>
                      <div className={`circle-icon ${isIncome ? 'tone-success' : 'tone-danger'}`}>
                        {isIncome ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M19 12l-7 7-7-7" /></svg>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="m-0 truncate" style={{ fontSize: '0.98rem' }}>{t.description}</h4>
                        <div className="text-sm text-muted">{t.category}</div>
                      </div>
                      <div className={`font-bold tabular ${isIncome ? 'text-success' : ''}`} style={{ whiteSpace: 'nowrap' }}>
                        {isIncome ? '+' : '−'}{formatINR(Math.abs(t.amount), 2)}
                      </div>
                      <button className="icon-btn danger" onClick={() => handleDelete(t.id)} aria-label={`Delete ${t.description}`} title="Delete">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </section>

      <Sheet open={isAdding} onClose={() => setIsAdding(false)} title="Add transaction">
        <form onSubmit={handleAddTransaction} className="flex-col gap-4">
          <div className="segmented" style={{ '--count': 2, '--index': newTx.type === 'Expense' ? 0 : 1 }}>
            {['Expense', 'Income'].map((type) => (
              <button type="button" key={type} className={newTx.type === type ? 'is-active' : ''} onClick={() => setType(type)}>
                {type}
              </button>
            ))}
          </div>
          <label className="field">
            <span className="field-label">Amount</span>
            <div className="input-prefix">
              <span>₹</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder="0"
                className="form-input form-input-lg"
                value={newTx.amount}
                onChange={(e) => setNewTx({ ...newTx, amount: e.target.value })}
                required
              />
            </div>
          </label>
          <label className="field">
            <span className="field-label">Description</span>
            <input
              type="text"
              placeholder={newTx.type === 'Expense' ? 'e.g. Groceries' : 'e.g. October salary'}
              className="form-input"
              value={newTx.description}
              onChange={(e) => setNewTx({ ...newTx, description: e.target.value })}
              required
            />
          </label>
          <div className="field">
            <span className="field-label">Category</span>
            <div className="chip-row">
              {categories.map((c) => (
                <button type="button" key={c} className={`chip ${newTx.category === c ? 'is-active' : ''}`} onClick={() => setNewTx({ ...newTx, category: c })}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="btn-primary btn-block mt-2">Save transaction</button>
        </form>
      </Sheet>
    </div>
  );
}

export default Transactions;
