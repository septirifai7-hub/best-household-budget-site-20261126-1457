// HomeLedger store: the household's live state, kept in the visitor's own browser.
// The seed comes from data.js; every change the visitor makes (a new transaction,
// a bill marked paid, a goal top-up) is saved to localStorage and survives a reload.
// Nothing leaves the browser: there is no account and no server call.

import { BILLS, GOALS, HOUSEHOLD, PLAN, TRANSACTIONS } from './data.js';

export const STORAGE_KEY = 'homeledger-state-v1';

// A deep copy of the seed, so the live state never mutates the imported data.
function seedState() {
  return {
    income: HOUSEHOLD.income,
    savingsPlan: HOUSEHOLD.savingsPlan,
    buffer: HOUSEHOLD.buffer,
    bufferSent: false,
    needsPct: 50,
    savingsPct: 20,
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
  };
}

function readStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.bills)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function loadState() {
  const stored = readStored();
  const fresh = seedState();
  if (!stored) return fresh;
  // Merge stored values over the seed so a new field added later still has a default.
  return {
    ...fresh,
    ...stored,
    transactions: stored.transactions,
    bills: stored.bills,
    goals: Array.isArray(stored.goals) ? stored.goals : fresh.goals,
  };
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // A browser that refuses storage still runs the site; the state just does not persist.
  }
}

export function resetState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to do: the seed is used again on the next load.
  }
  return seedState();
}

// --- lookups ---------------------------------------------------------------

export function planBucket(id) {
  return PLAN.find((p) => p.id === id) ?? null;
}

export function planLabel(id) {
  return planBucket(id)?.label ?? id;
}

export function planColor(id) {
  return planBucket(id)?.color ?? '#8a8f8c';
}

// --- derived totals --------------------------------------------------------

export function totalSpent(state) {
  return state.transactions.reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory(state) {
  const out = new Map(PLAN.map((p) => [p.id, 0]));
  for (const t of state.transactions) {
    out.set(t.category, (out.get(t.category) ?? 0) + t.amount);
  }
  return out;
}

export function plannedTotal() {
  return PLAN.reduce((sum, p) => sum + p.planned, 0);
}

export function leftToSpend(state) {
  return state.income - totalSpent(state) - state.savingsPlan;
}

export function leftAfterSavings(state) {
  return state.income - totalSpent(state);
}

export function unpaidBills(state) {
  return state.bills.filter((b) => !b.paid);
}

export function unpaidTotal(state) {
  return unpaidBills(state).reduce((sum, b) => sum + b.amount, 0);
}

export function savingsRate(state) {
  if (state.income <= 0) return 0;
  // A percentage (0-100), matching what pct() prints: 37.5 means 37.5% kept.
  return ((state.income - totalSpent(state)) / state.income) * 100;
}

// The Alvarez split of the paycheque, for the Planner comparison table:
// needs are the must-pay buckets, wants the choose-to-spend ones, savings is the
// savings plan plus the unassigned buffer.
export function alvarezSplit(state) {
  const needs = PLAN.filter((p) => p.kind === 'need').reduce((s, p) => s + p.planned, 0);
  const wants = PLAN.filter((p) => p.kind === 'want').reduce((s, p) => s + p.planned, 0);
  const saving = state.savingsPlan + state.buffer;
  const income = state.income || 1;
  return {
    needs: { amount: needs, pct: (needs / income) * 100 },
    wants: { amount: wants, pct: (wants / income) * 100 },
    saving: { amount: saving, pct: (saving / income) * 100 },
  };
}

// --- mutations -------------------------------------------------------------

export function addTransaction(state, fields) {
  const amount = Number(fields.amount);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const tx = {
    id: `u${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`,
    date: fields.date || '2026-11-26',
    category: planBucket(fields.category) ? fields.category : 'personal',
    amount: Math.round(amount * 100) / 100,
    note: (fields.note || 'Added transaction').trim() || 'Added transaction',
  };
  state.transactions.push(tx);
  saveState(state);
  return tx;
}

export function removeTransaction(state, id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (state.transactions.length !== before) saveState(state);
  return state.transactions.length !== before;
}

export function setBillPaid(state, id, paid) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return false;
  bill.paid = paid;
  saveState(state);
  return true;
}

export function topUpGoal(state, id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal || !Number.isFinite(amount) || amount <= 0) return false;
  goal.saved = Math.round((goal.saved + amount) * 100) / 100;
  saveState(state);
  return true;
}

export function addGoal(state, fields) {
  const target = Number(fields.target);
  if (!fields.label || !Number.isFinite(target) || target <= 0) return null;
  const goal = {
    id: `g${Date.now().toString(36)}`,
    label: fields.label.trim(),
    saved: 0,
    target: Math.round(target * 100) / 100,
    note: (fields.note || '').trim(),
  };
  state.goals.push(goal);
  saveState(state);
  return goal;
}

// Sends the unassigned buffer to the emergency fund, once. Returns false when
// it was already sent, so the button cannot double-pay.
export function sendBufferToEmergencyFund(state) {
  if (state.bufferSent) return false;
  const fund = state.goals.find((g) => g.id === 'g1');
  if (!fund) return false;
  fund.saved = Math.round((fund.saved + state.buffer) * 100) / 100;
  state.bufferSent = true;
  saveState(state);
  return true;
}

// --- formatting ------------------------------------------------------------

export function money(n) {
  const value = Number(n) || 0;
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function wholeDollars(n) {
  const value = Math.round(Number(n) || 0);
  return `$${value.toLocaleString('en-US')}`;
}

export function pct(n) {
  return `${(Math.round(n * 10) / 10).toLocaleString('en-US')}%`;
}

export function shortDate(iso) {
  const [, m, d] = iso.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[Number(m) - 1]} ${Number(d)}`;
}
