// HomeLedger charts: hand-drawn SVG, no library. Three chart builders, each one
// a pure function from numbers to an SVG string: a spending donut, budget bars
// with a tick where the plan sits, and grouped bars for six months of income
// against spending.

import { money, wholeDollars } from './store.js';

function polar(cx, cy, radius, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
}

function arcPath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, rOuter, startDeg);
  const [x2, y2] = polar(cx, cy, rOuter, endDeg);
  const [x3, y3] = polar(cx, cy, rInner, endDeg);
  const [x4, y4] = polar(cx, cy, rInner, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    'Z',
  ].join(' ');
}

// A donut of where the money went, one slice per bucket that has spending.
// The centre names the total spent; the legend beside it lists every bucket.
export function donutChart(slices, total) {
  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = 138;
  const rInner = 88;
  let angle = 0;
  const paths = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const sweep = (s.value / total) * 360;
      const d = arcPath(cx, cy, rOuter, rInner, angle, angle + Math.max(sweep - 1.5, 0.5));
      angle += sweep;
      return `<path d="${d}" fill="${s.color}"><title>${s.label}: ${money(s.value)}</title></path>`;
    })
    .join('');
  const legend = slices
    .map(
      (s) =>
        `<li><span class="swatch" style="background:${s.color}"></span>${s.label}<b>${money(s.value)}</b></li>`,
    )
    .join('');
  return `
    <div class="donut-wrap">
      <svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category donut chart" class="donut">
        ${paths}
        <text x="${cx}" y="${cy - 8}" text-anchor="middle" class="donut-total">${wholeDollars(total)}</text>
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-caption">spent in November</text>
      </svg>
      <ul class="legend">${legend}</ul>
    </div>`;
}

// Horizontal bars: actual spending against the plan, one row per bucket.
// The pale track is the plan; the filled bar is what was actually spent; the
// short dark tick marks where the plan sits. A row over budget turns brick red.
export function planBars(rows) {
  const max = Math.max(...rows.map((r) => Math.max(r.planned, r.actual)), 1);
  const width = 560;
  const labelW = 150;
  const trackW = width - labelW - 90;
  const rowH = 34;
  const height = rows.length * rowH + 8;
  const body = rows
    .map((r, i) => {
      const y = 8 + i * rowH;
      const barY = y + 8;
      const trackX = labelW;
      const actualW = Math.max((r.actual / max) * trackW, r.actual > 0 ? 3 : 0);
      const tickX = trackX + (r.planned / max) * trackW;
      const over = r.actual > r.planned;
      return `
        <text x="0" y="${barY + 11}" class="bar-label">${r.label}</text>
        <rect x="${trackX}" y="${barY}" width="${trackW}" height="13" rx="6.5" class="bar-track" />
        <rect x="${trackX}" y="${barY}" width="${actualW.toFixed(1)}" height="13" rx="6.5" fill="${over ? '#c25e3f' : r.color}" />
        <line x1="${tickX.toFixed(1)}" y1="${barY - 4}" x2="${tickX.toFixed(1)}" y2="${barY + 17}" class="bar-tick" />
        <text x="${width - 4}" y="${barY + 11}" text-anchor="end" class="bar-value ${over ? 'over' : ''}">${money(r.actual)} / ${wholeDollars(r.planned)}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Budget against actual spending chart" class="plan-bars">${body}</svg>`;
}

// Grouped vertical bars: income (pine) beside spending (amber) for six months,
// with a dashed line at this month's income so the eye can compare at a glance.
export function monthBars(months) {
  const width = 640;
  const height = 300;
  const padL = 52;
  const padB = 30;
  const padT = 18;
  const plotW = width - padL - 12;
  const plotH = height - padT - padB;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent)), 1) * 1.08;
  const groupW = plotW / months.length;
  const barW = Math.min(30, groupW / 3.4);
  const yFor = (v) => padT + plotH - (v / max) * plotH;
  const incomeY = yFor(months[months.length - 1].income);
  const grid = [0.25, 0.5, 0.75, 1]
    .map((f) => {
      const y = padT + plotH - f * plotH;
      const label = wholeDollars(max * f);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - 12}" y2="${y.toFixed(1)}" class="grid-line" /><text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="grid-label">${label}</text>`;
    })
    .join('');
  const bars = months
    .map((m, i) => {
      const gx = padL + i * groupW + groupW / 2;
      const inH = (m.income / max) * plotH;
      const spH = (m.spent / max) * plotH;
      return `
        <rect x="${(gx - barW - 3).toFixed(1)}" y="${yFor(m.income).toFixed(1)}" width="${barW}" height="${inH.toFixed(1)}" rx="3" fill="#256b4a"><title>${m.label} income ${money(m.income)}</title></rect>
        <rect x="${(gx + 3).toFixed(1)}" y="${yFor(m.spent).toFixed(1)}" width="${barW}" height="${spH.toFixed(1)}" rx="3" fill="#d9a441"><title>${m.label} spending ${money(m.spent)}</title></rect>
        <text x="${gx.toFixed(1)}" y="${height - 10}" text-anchor="middle" class="month-label">${m.label}</text>`;
    })
    .join('');
  return `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income against spending for the last six months" class="month-bars">
      ${grid}
      <line x1="${padL}" y1="${incomeY.toFixed(1)}" x2="${width - 12}" y2="${incomeY.toFixed(1)}" class="income-line" />
      <text x="${width - 14}" y="${(incomeY - 6).toFixed(1)}" text-anchor="end" class="income-label">November income ${wholeDollars(months[months.length - 1].income)}</text>
      ${bars}
    </svg>
    <p class="chart-key"><span class="key-dot" style="background:#256b4a"></span>Income <span class="key-dot" style="background:#d9a441"></span>Spending</p>`;
}
