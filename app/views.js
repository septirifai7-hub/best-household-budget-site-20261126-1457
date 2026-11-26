// HomeLedger views: one function per page, each returning an HTML string for
// the current state. The router drops the string into #app and wires the
// controls; the views themselves never touch the DOM.

import { HABITS, HOUSEHOLD, MONTHS, PLAN } from './data.js';
import { donutChart, monthBars, planBars } from './charts.js';
import {
  alvarezSplit,
  leftAfterSavings,
  leftToSpend,
  money,
  pct,
  planColor,
  planLabel,
  plannedTotal,
  savingsRate,
  shortDate,
  spentByCategory,
  totalSpent,
  unpaidBills,
  unpaidTotal,
  wholeDollars,
} from './store.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pageHead(title, sub) {
  return `<div class="page-head"><h1>${title}</h1><p>${sub}</p></div>`;
}

function kpi(label, value, note, tone = '') {
  return `<article class="kpi ${tone}"><span class="kpi-label">${label}</span><strong class="kpi-value">${value}</strong><span class="kpi-note">${note}</span></article>`;
}

// --- Dashboard ---------------------------------------------------------------

export function dashboardPage(state) {
  const spent = totalSpent(state);
  const left = leftToSpend(state);
  const due = unpaidBills(state);
  const dueTotal = unpaidTotal(state);
  const fund = state.goals.find((g) => g.id === 'g1');
  const fundPct = fund ? Math.min((fund.saved / fund.target) * 100, 100) : 0;
  const byCat = spentByCategory(state);
  const slices = PLAN.map((p) => ({ label: p.label, value: byCat.get(p.id) ?? 0, color: p.color }));
  const rows = PLAN.map((p) => ({
    label: p.label,
    planned: p.planned,
    actual: byCat.get(p.id) ?? 0,
    color: p.color,
  }));

  const dueList =
    due.length === 0
      ? '<li class="all-paid">Every bill is paid. Nothing is due before December.</li>'
      : due
          .map(
            (b) =>
              `<li><span>${esc(b.label)}</span><span class="due-date">due ${shortDate(b.due)}</span><b>${money(b.amount)}</b><a class="mini-link" href="#/bills">Pay</a></li>`,
          )
          .join('');

  return `
  ${pageHead('November at a glance', 'The Alvarez household — four people, one paycheque, every dollar given a job.')}
  <section class="kpi-row" aria-label="November totals">
    ${kpi('Paycheque', money(state.income), 'after tax, paid monthly')}
    ${kpi('Spent so far', money(spent), `of ${money(plannedTotal())} planned`, spent > plannedTotal() ? 'bad' : '')}
    ${kpi('To savings', money(state.savingsPlan), `${pct(savingsRate(state))} saved so far`, 'good')}
    ${kpi('Left to spend', money(left), 'after spending and savings', left < 0 ? 'bad' : 'good')}
  </section>

  <section class="card">
    <h2>Where the money went</h2>
    <p class="card-sub">Spending by bucket, against the plan the family set on the 1st.</p>
    ${donutChart(slices, spent)}
  </section>

  <section class="card">
    <h2>Plan against actual</h2>
    <p class="card-sub">The pale track is the plan, the filled bar is what was spent, the dark tick is the budget line. A brick-red bar is over budget.</p>
    ${planBars(rows)}
  </section>

  <div class="two-col">
    <section class="card">
      <h2>Bills still to pay</h2>
      <p class="card-sub">${due.length} ${due.length === 1 ? 'bill' : 'bills'} open — ${money(dueTotal)} in total.</p>
      <ul class="bill-list">${dueList}</ul>
      <p><a class="button" href="#/bills">See all bills</a></p>
    </section>

    <section class="card">
      <h2>Emergency fund</h2>
      <p class="card-sub">${money(fund.saved)} saved of a ${money(fund.target)} goal — ${Math.round(fundPct)}% there.</p>
      <div class="progress"><span style="width:${fundPct}%"></span></div>
      ${
        state.bufferSent
          ? '<p class="done-note">The $250 buffer is already in the fund this month.</p>'
          : `<p>This month has a ${money(state.buffer)} unassigned buffer. Send it to the fund now, before the month spends it.</p>
             <button class="button primary" data-action="send-buffer">Send ${money(state.buffer)} buffer to emergency fund</button>`
      }
      <p><a class="button" href="#/goals">See all goals</a></p>
    </section>
  </div>

  <p class="reset-line"><button class="link-button" data-action="reset-all">Start over with the original November figures</button></p>`;
}

// --- Planner -----------------------------------------------------------------

export function plannerPage(state) {
  const needs = state.needsPct;
  const saving = state.savingsPct;
  const wants = Math.max(100 - needs - saving, 0);
  const income = state.income;
  const needsAmt = (income * needs) / 100;
  const wantsAmt = (income * wants) / 100;
  const savingAmt = (income * saving) / 100;
  const split = alvarezSplit(state);
  const rentShare = (1450 / income) * 100;

  return `
  ${pageHead('The 50 / 30 / 20 planner', 'Slide the needs and savings shares; wants takes what is left. The table underneath shows how the Alvarez plan compares.')}
  <section class="card">
    <h2>Your split</h2>
    <label class="field">
      <span>Monthly take-home pay</span>
      <span class="money-input">$ <input id="pl-income" type="number" min="0" step="10" value="${income}" inputmode="numeric"></span>
    </label>
    <label class="field">
      <span>Needs — rent, groceries, bills, transport <b id="pl-needs-pct">${needs}%</b></span>
      <input id="pl-needs-range" type="range" min="20" max="80" step="1" value="${needs}">
    </label>
    <label class="field">
      <span>Savings — goals and the emergency fund <b id="pl-savings-pct">${saving}%</b></span>
      <input id="pl-savings-range" type="range" min="0" max="50" step="1" value="${saving}">
    </label>
    <div class="split-result" aria-live="polite">
      <div class="split-box"><span>Needs</span><strong id="pl-needs-amt">${money(needsAmt)}</strong><em>${needs}% of pay</em></div>
      <div class="split-box"><span>Wants</span><strong id="pl-wants-amt">${money(wantsAmt)}</strong><em id="pl-wants-pct">${wants}% of pay</em></div>
      <div class="split-box good"><span>Savings</span><strong id="pl-savings-amt">${money(savingAmt)}</strong><em>${saving}% of pay</em></div>
    </div>
    <p id="pl-verdict" class="verdict">${
      needs > 60
        ? 'Needs over 60% is a tight month — the Alvarez family is there too, because rent alone is a third of their pay.'
        : saving >= 20
          ? 'A 20% savings share or better is the habit that builds the emergency fund.'
          : 'Try lifting savings to 20% — even $50 a month changes the year.'
    }</p>
  </section>

  <section class="card">
    <h2>How the Alvarez plan compares</h2>
    <p class="card-sub">Their real November plan, split the same way. Rent is ${money(1450)} — ${Math.round(rentShare)}% of pay on its own.</p>
    <table class="compare">
      <thead><tr><th>Bucket</th><th>Alvarez plan</th><th>Share of pay</th><th>Your 50 / 30 / 20</th></tr></thead>
      <tbody>
        <tr><td>Needs</td><td>${money(split.needs.amount)}</td><td>${Math.round(split.needs.pct)}%</td><td>${money(needsAmt)}</td></tr>
        <tr><td>Wants</td><td>${money(split.wants.amount)}</td><td>${Math.round(split.wants.pct)}%</td><td>${money(wantsAmt)}</td></tr>
        <tr><td>Savings</td><td>${money(split.saving.amount)}</td><td>${Math.round(split.saving.pct)}%</td><td>${money(savingAmt)}</td></tr>
      </tbody>
    </table>
    <p class="card-sub">Their needs run high because four people live on one paycheque in a city where rent is ${Math.round(rentShare)}% of pay. Their wants stay low on purpose: dining out, fun and subscriptions together are only ${money(split.wants.amount)}.</p>
  </section>`;
}

// --- Transactions ------------------------------------------------------------

export function transactionsPage(state, filter = 'all') {
  const spent = totalSpent(state);
  const options = ['all', ...PLAN.map((p) => p.id)];
  const shown = state.transactions
    .filter((t) => filter === 'all' || t.category === filter)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const rows = shown
    .map(
      (t) => `<tr>
        <td>${shortDate(t.date)}</td>
        <td><span class="dot" style="background:${planColor(t.category)}"></span>${esc(planLabel(t.category))}</td>
        <td>${esc(t.note)}</td>
        <td class="num">${money(t.amount)}</td>
        <td><button class="link-button danger" data-action="delete-tx" data-id="${esc(t.id)}">Delete</button></td>
      </tr>`,
    )
    .join('');

  return `
  ${pageHead('Transactions', `${state.transactions.length} entries — ${money(spent)} spent in November. Add one below and every total on the site moves with it.`)}
  <section class="card">
    <h2>Add a transaction</h2>
    <form id="tx-form" class="tx-form">
      <label><span>Date</span><input name="date" type="date" value="2026-11-26" required></label>
      <label><span>Bucket</span><select name="category">${PLAN.map((p) => `<option value="${p.id}">${esc(p.label)}</option>`).join('')}</select></label>
      <label><span>Amount ($)</span><input name="amount" type="number" min="0.01" step="0.01" placeholder="12.50" required></label>
      <label class="wide"><span>What was it?</span><input name="note" type="text" maxlength="80" placeholder="e.g. Weekly shop" required></label>
      <button class="button primary" type="submit">Add transaction</button>
    </form>
  </section>

  <section class="card">
    <h2>November spending</h2>
    <div class="filter-row">
      <label>Show
        <select id="tx-filter">
          ${options.map((o) => `<option value="${o}" ${o === filter ? 'selected' : ''}>${o === 'all' ? 'All buckets' : esc(planLabel(o))}</option>`).join('')}
        </select>
      </label>
      <span class="filter-count">Showing ${shown.length} of ${state.transactions.length} — ${money(shown.reduce((s, t) => s + t.amount, 0))}</span>
      <a class="button" href="./transactions.csv" download>Download CSV</a>
    </div>
    <div class="table-scroll">
      <table class="tx-table">
        <thead><tr><th>Date</th><th>Bucket</th><th>Note</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>${rows || '<tr><td colspan="5">Nothing in this bucket yet.</td></tr>'}</tbody>
      </table>
    </div>
  </section>`;
}

// --- Bills -------------------------------------------------------------------

export function billsPage(state) {
  const paid = state.bills.filter((b) => b.paid);
  const due = unpaidBills(state);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const rows = [...state.bills]
    .sort((a, b) => (a.due < b.due ? -1 : 1))
    .map(
      (b) => `<tr class="${b.paid ? 'paid' : 'unpaid'}">
        <td>${esc(b.label)}</td>
        <td>${shortDate(b.due)}</td>
        <td class="num">${money(b.amount)}</td>
        <td>${b.paid ? '<span class="badge paid">Paid</span>' : '<span class="badge due">Due</span>'}</td>
        <td><button class="button small" data-action="toggle-bill" data-id="${esc(b.id)}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
      </tr>`,
    )
    .join('');

  return `
  ${pageHead('Bills', 'Eight bills this month. Mark one paid and the dashboard totals move with it.')}
  <section class="kpi-row">
    ${kpi('Paid', money(paidTotal), `${paid.length} of ${state.bills.length} bills`, 'good')}
    ${kpi('Still to pay', money(unpaidTotal(state)), `${due.length} ${due.length === 1 ? 'bill' : 'bills'} open`, due.length ? '' : 'good')}
    ${kpi('Biggest open bill', due.length ? money(Math.max(...due.map((b) => b.amount))) : '$0.00', due.length ? esc(due.reduce((m, b) => (b.amount > m.amount ? b : m)).label) : 'none open')}
  </section>
  <section class="card">
    <h2>November bills</h2>
    <div class="table-scroll">
      <table class="tx-table">
        <thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <p class="card-sub">Paying the four open bills — ${money(unpaidTotal(state))} — leaves the month with ${money(leftAfterSavings(state) - unpaidTotal(state))} after savings and bills.</p>
  </section>`;
}

// --- Goals -------------------------------------------------------------------

export function goalsPage(state) {
  const cards = state.goals
    .map((g) => {
      const progress = Math.min((g.saved / g.target) * 100, 100);
      const remaining = Math.max(g.target - g.saved, 0);
      return `<article class="goal-card">
        <h3>${esc(g.label)}</h3>
        <p class="goal-note">${esc(g.note || '')}</p>
        <p class="goal-figures"><strong>${money(g.saved)}</strong> of ${money(g.target)} <span>(${Math.round(progress)}%)</span></p>
        <div class="progress"><span style="width:${progress}%"></span></div>
        <p class="goal-remaining">${money(remaining)} to go</p>
        <div class="topup-row">
          <button class="button small" data-action="topup-goal" data-id="${esc(g.id)}" data-amount="50">Add $50</button>
          <button class="button small" data-action="topup-goal" data-id="${esc(g.id)}" data-amount="100">Add $100</button>
        </div>
      </article>`;
    })
    .join('');

  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  return `
  ${pageHead('Savings goals', `${money(totalSaved)} saved across ${state.goals.length} goals, of ${money(totalTarget)} in targets. Top up a goal and watch its bar move.`)}
  <section class="goal-grid">${cards}</section>
  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="tx-form">
      <label><span>Goal name</span><input name="label" type="text" maxlength="40" placeholder="e.g. New washing machine" required></label>
      <label><span>Target ($)</span><input name="target" type="number" min="1" step="1" placeholder="500" required></label>
      <label class="wide"><span>Why this goal? (optional)</span><input name="note" type="text" maxlength="80" placeholder="e.g. Ours is ten years old"></label>
      <button class="button primary" type="submit">Add goal</button>
    </form>
  </section>`;
}

// --- Reports -----------------------------------------------------------------

export function reportsPage(state) {
  const spent = totalSpent(state);
  const rate = savingsRate(state);
  const byCat = spentByCategory(state);
  const flexible = PLAN.filter((p) => p.kind === 'want')
    .map((p) => ({ label: p.label, actual: byCat.get(p.id) ?? 0, planned: p.planned }))
    .sort((a, b) => b.actual - a.actual)[0];
  const closest = PLAN.map((p) => ({
    label: p.label,
    ratio: (byCat.get(p.id) ?? 0) / p.planned,
  })).sort((a, b) => Math.abs(a.ratio - 1) - Math.abs(b.ratio - 1))[0];
  const avgSpent = MONTHS.slice(0, 5).reduce((s, m) => s + m.spent, 0) / 5;

  return `
  ${pageHead('Reports', 'Six months of income against spending, and what November is teaching the family.')}
  <section class="card">
    <h2>Income against spending — June to November</h2>
    <p class="card-sub">November is the cheapest month in half a year, and the first under ${wholeDollars(3100)} of spending.</p>
    ${monthBars(MONTHS)}
  </section>

  <section class="kpi-row">
    ${kpi('Savings rate', pct(rate), `${money(state.income - spent)} kept of ${money(state.income)}`, rate >= 0.2 ? 'good' : '')}
    ${kpi('Biggest flexible cost', money(flexible.actual), `${flexible.label} — ${money(flexible.planned)} planned`)}
    ${kpi('Closest to budget', closest.label, `${Math.round(closest.ratio * 100)}% of its plan spent`)}
    ${kpi('Six-month average spend', money(avgSpent), 'June to October, before November')}
  </section>

  <section class="card">
    <h2>What November says</h2>
    <ul class="insights">
      <li><b>Rent is the anchor.</b> At ${money(1450)} it is ${Math.round((1450 / state.income) * 100)}% of pay, so the family cannot save its way out of a tight month by skipping coffee — the big lever is the housing cost itself, and it is fixed until the lease ends.</li>
      <li><b>${flexible.label} leads the flexible spending</b> at ${money(flexible.actual)}. It is a want, not a need, so it is the first place to trim when a bill surprises the family.</li>
      <li><b>${closest.label} is the steadiest bucket</b> at ${Math.round(closest.ratio * 100)}% of its plan — proof the plan was written from real life, not from wishes.</li>
      <li><b>The savings rate is ${pct(rate)}.</b> Anything over 20% builds the emergency fund fast; at this rate the ${money(6000)} fund is full in about ${Math.max(1, Math.ceil((6000 - (state.goals.find((g) => g.id === 'g1')?.saved ?? 0)) / Math.max(state.income - spent, 1)))} more months like this one.</li>
    </ul>
  </section>

  <section class="card">
    <h2>Three habits worth keeping</h2>
    <ol class="habits">
      ${HABITS.map((h) => `<li><b>${esc(h.title)}</b><p>${esc(h.body)}</p></li>`).join('')}
    </ol>
    <p class="card-sub">Figures: the Alvarez household's own November records, ${HOUSEHOLD.month}. The family is fictional; the arithmetic is real.</p>
  </section>`;
}
