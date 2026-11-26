// HomeLedger router: six hash routes, one event listener for the whole app.
// Routes live in the hash so every page is a link and the back button works:
// #/ dashboard, #/planner, #/transactions, #/bills, #/goals, #/reports.
// All controls are handled by delegation on document, keyed off data-action,
// so a re-render never leaves a button unwired.

import { dashboardPage, plannerPage, transactionsPage, billsPage, goalsPage, reportsPage } from './views.js';
import {
  addGoal,
  addTransaction,
  loadState,
  money,
  removeTransaction,
  resetState,
  saveState,
  sendBufferToEmergencyFund,
  setBillPaid,
  topUpGoal,
} from './store.js';

const ROUTES = {
  '/': { title: 'Dashboard', render: dashboardPage },
  '/planner': { title: 'Planner', render: plannerPage },
  '/transactions': { title: 'Transactions', render: transactionsPage },
  '/bills': { title: 'Bills', render: billsPage },
  '/goals': { title: 'Goals', render: goalsPage },
  '/reports': { title: 'Reports', render: reportsPage },
};

const NAV = [
  { path: '#/', label: 'Dashboard' },
  { path: '#/planner', label: 'Planner' },
  { path: '#/transactions', label: 'Transactions' },
  { path: '#/bills', label: 'Bills' },
  { path: '#/goals', label: 'Goals' },
  { path: '#/reports', label: 'Reports' },
];

let state = loadState();
let txFilter = 'all';

function currentPath() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1) || '/';
  return ROUTES[path] ? path : '/';
}

function render() {
  const path = currentPath();
  const route = ROUTES[path];
  const app = document.getElementById('app');
  app.innerHTML = path === '/transactions' ? route.render(state, txFilter) : route.render(state);
  document.querySelectorAll('.site-nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === `#${path}`);
    if (a.getAttribute('href') === `#${path}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = `${route.title} — HomeLedger`;
  window.scrollTo(0, 0);
}

// --- planner live math -------------------------------------------------------

function refreshPlanner() {
  const incomeInput = document.getElementById('pl-income');
  const needsRange = document.getElementById('pl-needs-range');
  const savingsRange = document.getElementById('pl-savings-range');
  if (!incomeInput || !needsRange || !savingsRange) return;
  const income = Math.max(Number(incomeInput.value) || 0, 0);
  let needs = Number(needsRange.value);
  let saving = Number(savingsRange.value);
  if (needs + saving > 100) {
    saving = Math.max(100 - needs, 0);
    savingsRange.value = String(saving);
  }
  const wants = Math.max(100 - needs - saving, 0);
  state.income = income;
  state.needsPct = needs;
  state.savingsPct = saving;
  saveState(state);
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set('pl-needs-pct', `${needs}%`);
  set('pl-savings-pct', `${saving}%`);
  set('pl-needs-amt', money((income * needs) / 100));
  set('pl-wants-amt', money((income * wants) / 100));
  set('pl-savings-amt', money((income * saving) / 100));
  set('pl-wants-pct', `${wants}% of pay`);
  const verdict = document.getElementById('pl-verdict');
  if (verdict) {
    verdict.textContent =
      needs > 60
        ? 'Needs over 60% is a tight month — the Alvarez family is there too, because rent alone is a third of their pay.'
        : saving >= 20
          ? 'A 20% savings share or better is the habit that builds the emergency fund.'
          : 'Try lifting savings to 20% — even $50 a month changes the year.';
  }
}

// --- events ------------------------------------------------------------------

function onClick(event) {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.getAttribute('data-action');
  const id = target.getAttribute('data-id');

  if (action === 'delete-tx') {
    if (removeTransaction(state, id)) render();
  } else if (action === 'toggle-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (bill && setBillPaid(state, id, !bill.paid)) render();
  } else if (action === 'topup-goal') {
    if (topUpGoal(state, id, Number(target.getAttribute('data-amount')))) render();
  } else if (action === 'send-buffer') {
    if (sendBufferToEmergencyFund(state)) render();
  } else if (action === 'reset-all') {
    state = resetState();
    txFilter = 'all';
    render();
  }
}

function onSubmit(event) {
  const form = event.target;
  if (form.id === 'tx-form') {
    event.preventDefault();
    const data = new FormData(form);
    const added = addTransaction(state, {
      date: data.get('date'),
      category: data.get('category'),
      amount: data.get('amount'),
      note: data.get('note'),
    });
    if (added) render();
  } else if (form.id === 'goal-form') {
    event.preventDefault();
    const data = new FormData(form);
    const added = addGoal(state, {
      label: data.get('label'),
      target: data.get('target'),
      note: data.get('note'),
    });
    if (added) render();
  }
}

function onInput(event) {
  const el = event.target;
  if (el.id === 'tx-filter') {
    txFilter = el.value;
    render();
    const again = document.getElementById('tx-filter');
    if (again) again.focus();
    return;
  }
  if (el.id === 'pl-income' || el.id === 'pl-needs-range' || el.id === 'pl-savings-range') {
    refreshPlanner();
  }
}

export function startApp() {
  const nav = document.getElementById('site-nav');
  if (nav) {
    nav.innerHTML = NAV.map((n) => `<a href="${n.path}">${n.label}</a>`).join('');
  }
  document.addEventListener('click', onClick);
  document.addEventListener('submit', onSubmit);
  document.addEventListener('input', onInput);
  window.addEventListener('hashchange', render);
  render();
}

// Exposed for the browser tests: read-only access to the live state.
export function getState() {
  return state;
}
