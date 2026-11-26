// HomeLedger data: the Alvarez family household budget for November 2026.
// Every figure is invented for this demo household and is internally consistent:
// income 4850 = planned spending 3800 + savings 800 + unassigned buffer 250,
// and the 27 transactions below add up to exactly 3031.54.

export const HOUSEHOLD = {
  family: 'Alvarez',
  members: 4,
  month: 'November 2026',
  monthShort: 'Nov 2026',
  income: 4850,
  savingsPlan: 800,
  buffer: 250,
  currency: 'USD',
};

// The monthly plan: twelve buckets that add up to 3800 of planned spending.
// kind: 'need' is money the household must spend, 'want' is money it chooses to spend.
export const PLAN = [
  { id: 'housing', label: 'Housing', planned: 1450, kind: 'need', color: '#256b4a' },
  { id: 'groceries', label: 'Groceries', planned: 620, kind: 'need', color: '#d9a441' },
  { id: 'utilities', label: 'Utilities', planned: 220, kind: 'need', color: '#5b8a72' },
  { id: 'transport', label: 'Transport', planned: 330, kind: 'need', color: '#7a6fb0' },
  { id: 'dining', label: 'Dining out', planned: 240, kind: 'want', color: '#c25e3f' },
  { id: 'fun', label: 'Fun & outings', planned: 200, kind: 'want', color: '#e07856' },
  { id: 'health', label: 'Health', planned: 140, kind: 'need', color: '#4a90a4' },
  { id: 'clothing', label: 'Clothing', planned: 100, kind: 'need', color: '#a471b0' },
  { id: 'home', label: 'Home & household', planned: 150, kind: 'need', color: '#8a7d5b' },
  { id: 'subscriptions', label: 'Subscriptions', planned: 90, kind: 'want', color: '#6b8e9e' },
  { id: 'personal', label: 'Personal & misc', planned: 160, kind: 'need', color: '#b08968' },
  { id: 'giving', label: 'Giving', planned: 100, kind: 'want', color: '#9db38a' },
];

// November spending so far: 27 transactions, 3031.54 in total.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', category: 'housing', amount: 1450.0, note: 'November rent — Alvarez apartment' },
  { id: 't02', date: '2026-11-02', category: 'groceries', amount: 188.2, note: 'Weekly shop — Market Street grocer' },
  { id: 't03', date: '2026-11-03', category: 'transport', amount: 92.0, note: 'Fuel — family car' },
  { id: 't04', date: '2026-11-04', category: 'home', amount: 72.3, note: 'Cleaning supplies and light bulbs' },
  { id: 't05', date: '2026-11-05', category: 'transport', amount: 35.0, note: 'Bus passes — two adults' },
  { id: 't06', date: '2026-11-05', category: 'subscriptions', amount: 12.99, note: 'Music streaming' },
  { id: 't07', date: '2026-11-06', category: 'dining', amount: 62.75, note: 'Friday pizza night' },
  { id: 't08', date: '2026-11-07', category: 'fun', amount: 24.99, note: 'Cinema tickets — family film' },
  { id: 't09', date: '2026-11-08', category: 'utilities', amount: 86.4, note: 'Electric bill — October usage' },
  { id: 't10', date: '2026-11-09', category: 'groceries', amount: 96.45, note: 'Weekly shop — Market Street grocer' },
  { id: 't11', date: '2026-11-09', category: 'subscriptions', amount: 9.99, note: 'Cloud storage' },
  { id: 't12', date: '2026-11-10', category: 'health', amount: 35.0, note: 'Pharmacy — cold medicine' },
  { id: 't13', date: '2026-11-11', category: 'dining', amount: 28.9, note: 'Lunch out — workday' },
  { id: 't14', date: '2026-11-12', category: 'utilities', amount: 54.25, note: 'Water bill' },
  { id: 't15', date: '2026-11-13', category: 'clothing', amount: 98.4, note: 'Winter coats — two children' },
  { id: 't16', date: '2026-11-14', category: 'transport', amount: 48.5, note: 'Fuel — family car' },
  { id: 't17', date: '2026-11-15', category: 'fun', amount: 85.0, note: 'Concert tickets — local band' },
  { id: 't18', date: '2026-11-16', category: 'groceries', amount: 121.8, note: 'Weekly shop and pantry restock' },
  { id: 't19', date: '2026-11-17', category: 'home', amount: 28.15, note: 'Laundry detergent and sponges' },
  { id: 't20', date: '2026-11-18', category: 'dining', amount: 35.6, note: 'Takeaway — busy evening' },
  { id: 't21', date: '2026-11-19', category: 'health', amount: 25.0, note: 'Clinic co-pay' },
  { id: 't22', date: '2026-11-20', category: 'personal', amount: 115.03, note: 'Haircuts — whole family' },
  { id: 't23', date: '2026-11-21', category: 'dining', amount: 18.25, note: 'Coffee and pastries' },
  { id: 't24', date: '2026-11-22', category: 'fun', amount: 16.5, note: 'Board game — second-hand shop' },
  { id: 't25', date: '2026-11-23', category: 'groceries', amount: 74.1, note: 'Top-up shop — fruit and bread' },
  { id: 't26', date: '2026-11-24', category: 'giving', amount: 100.0, note: 'Monthly gift — community food bank' },
  { id: 't27', date: '2026-11-01', category: 'subscriptions', amount: 15.99, note: 'Streaming bundle' },
];

// The month's eight bills. Four are still unpaid, 266.48 in total.
export const BILLS = [
  { id: 'b1', label: 'Rent', amount: 1450.0, due: '2026-11-01', paid: true },
  { id: 'b2', label: 'Electric', amount: 86.4, due: '2026-11-08', paid: true },
  { id: 'b3', label: 'Water', amount: 54.25, due: '2026-11-12', paid: true },
  { id: 'b4', label: 'Internet', amount: 59.99, due: '2026-11-15', paid: false },
  { id: 'b5', label: 'Phone plan', amount: 78.0, due: '2026-11-18', paid: false },
  { id: 'b6', label: 'Car insurance', amount: 112.5, due: '2026-11-20', paid: false },
  { id: 'b7', label: 'Gym', amount: 29.0, due: '2026-11-22', paid: true },
  { id: 'b8', label: 'Streaming bundle', amount: 15.99, due: '2026-11-25', paid: false },
];

// Three savings goals. The emergency fund is the one the buffer feeds.
export const GOALS = [
  { id: 'g1', label: 'Emergency fund', saved: 4200, target: 6000, note: 'Six months of must-pay bills, for a bad month.' },
  { id: 'g2', label: 'Family holiday', saved: 850, target: 1500, note: 'A week by the sea next summer.' },
  { id: 'g3', label: 'New laptop', saved: 320, target: 900, note: 'Replaces the one with the cracked screen.' },
];

// Six months of income against spending, for the Reports page.
export const MONTHS = [
  { label: 'Jun', income: 4850, spent: 3420 },
  { label: 'Jul', income: 4850, spent: 3180 },
  { label: 'Aug', income: 4920, spent: 3650 },
  { label: 'Sep', income: 4850, spent: 3310 },
  { label: 'Oct', income: 5050, spent: 3490 },
  { label: 'Nov', income: 4850, spent: 3031.54 },
];

// Three habits the Reports page suggests, written for this household.
export const HABITS = [
  {
    title: 'Shop with a list, once a week',
    body: 'Groceries are the biggest flexible cost at $480.55 so far. One planned shop a week, from a list written before leaving, keeps the top-up trips — and their impulse buys — away.',
  },
  {
    title: 'Pay the four open bills before Friday',
    body: 'Internet, phone, car insurance and streaming add up to $266.48. Clearing them in one sitting avoids late fees and frees the rest of the month from bill worry.',
  },
  {
    title: 'Move the buffer the day pay lands',
    body: 'The $250 unassigned buffer only helps if it leaves the spending account. Send it to the emergency fund on payday, before the month has a chance to spend it.',
  },
];
