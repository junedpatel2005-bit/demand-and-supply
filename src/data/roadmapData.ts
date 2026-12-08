import type { RoadmapMilestone, RoadmapPhase } from '../types/roadmap';

/**
 * Five simple build stages for a Demand & Supply website.
 */
export const ROADMAP_PHASES: readonly RoadmapPhase[] = [
  {
    id: 'foundation',
    index: 1,
    name: 'Setup & Core Basics',
    shortLabel: 'Setup',
    colorHex: '#38bdf8',
    quarterRange: 'Weeks 1–4',
    description: 'Set up the main database, product list, and user accounts.',
  },
  {
    id: 'supply',
    index: 2,
    name: 'Seller Tools & Stock',
    shortLabel: 'Sellers',
    colorHex: '#10b981',
    quarterRange: 'Weeks 5–8',
    description: 'Let verified sellers add products, live stock counts, and prices.',
  },
  {
    id: 'demand',
    index: 3,
    name: 'Buyer Search & Requests',
    shortLabel: 'Buyers',
    colorHex: '#f59e0b',
    quarterRange: 'Weeks 9–12',
    description: 'Help buyers find nearby stock, compare sellers, and request quotes.',
  },
  {
    id: 'matching',
    index: 4,
    name: 'Auto-Matching & Payments',
    shortLabel: 'Matching',
    colorHex: '#fb7185',
    quarterRange: 'Weeks 13–17',
    description:
      'Automatically match buyer demand with the best sellers and handle safe payments.',
  },
  {
    id: 'intelligence',
    index: 5,
    name: 'Forecasts & Launch',
    shortLabel: 'Launch',
    colorHex: '#2dd4bf',
    quarterRange: 'Weeks 18–22',
    description: 'Predict future demand, spot shortages early, and launch smoothly.',
  },
] as const;

export const ROADMAP_MILESTONES: readonly RoadmapMilestone[] = [
  {
    id: 'm-01-ontology',
    code: 'M-01',
    phaseId: 'foundation',
    title: 'Product List & Database',
    summary:
      'Create the main database to store products, units, prices, and warehouse locations.',
    example:
      'Example: Both "25kg Flour Bag" and "1kg Sugar Pack" share clear product codes, units, and city regions.',
    tools: ['PostgreSQL', 'Prisma / SQL', 'Docker'],
    riskTip:
      'Keep units consistent early (kg, box, liter) so prices are easy to compare later.',
    defaultStatus: 'completed',
    timeframe: 'Week 1–2',
    ownerTeam: 'Backend Team',
    roadProgress: 0.05,
    sideOffset: -1,
    deliverables: [
      { id: 'm01-d1', label: 'Product categories and item table', defaultDone: true },
      { id: 'm01-d2', label: 'Price, unit, and location setup', defaultDone: true },
      { id: 'm01-d3', label: 'Sample test data for development', defaultDone: true },
    ],
    successMetrics: [
      'Product lookup in under 15ms',
      'Clean, repeatable database setup',
    ],
    dependencies: [],
  },
  {
    id: 'm-02-auth-rbac',
    code: 'M-02',
    phaseId: 'foundation',
    title: 'User Login & Roles',
    summary:
      'Add safe sign-in and separate screens for Buyers, Sellers, and Admins.',
    example:
      'Example: A Seller sees stock & order tools, while a Buyer only sees search, quotes, and orders.',
    tools: ['JWT Auth', 'Role Rules', 'Audit Log'],
    riskTip:
      'Always check permissions on the server, never only in the browser UI.',
    defaultStatus: 'completed',
    timeframe: 'Week 3–4',
    ownerTeam: 'Security Team',
    roadProgress: 0.13,
    sideOffset: 1,
    deliverables: [
      { id: 'm02-d1', label: 'Safe login and session handling', defaultDone: true },
      { id: 'm02-d2', label: 'Separate permissions for Buyer, Seller, and Admin', defaultDone: true },
      { id: 'm02-d3', label: 'Activity log for important account changes', defaultDone: true },
    ],
    successMetrics: [
      'Users only see their own company data',
      'Every login and role change is saved',
    ],
    dependencies: ['m-01-ontology'],
  },
  {
    id: 'm-03-supplier-portal',
    code: 'M-03',
    phaseId: 'supply',
    title: 'Seller Sign-Up & Checks',
    summary:
      'Easy sign-up flow for sellers to add their business details, warehouse address, and documents.',
    example:
      'Example: A new supplier uploads their business license, marks a 50 km delivery radius, and gets approved.',
    tools: ['React Forms', 'File Storage', 'Maps API'],
    riskTip:
      'Save draft progress at each step so sellers do not lose data if they close the page.',
    defaultStatus: 'completed',
    timeframe: 'Week 5–6',
    ownerTeam: 'Seller Team',
    roadProgress: 0.22,
    sideOffset: -1,
    deliverables: [
      { id: 'm03-d1', label: 'Step-by-step seller sign-up form', defaultDone: true },
      { id: 'm03-d2', label: 'Warehouse location and delivery area map', defaultDone: true },
      { id: 'm03-d3', label: 'Admin review list to approve or reject sellers', defaultDone: true },
    ],
    successMetrics: [
      'Approve new sellers in under 24 hours',
      '95% of sellers finish sign-up on their own',
    ],
    dependencies: ['m-02-auth-rbac'],
  },
  {
    id: 'm-04-inventory-feeds',
    code: 'M-04',
    phaseId: 'supply',
    title: 'Live Stock Updates',
    summary:
      'Keep stock numbers updated in real time so buyers never order out-of-stock items.',
    example:
      'Example: A warehouse sells 200 boxes offline and uploads a quick CSV; the website updates stock in 2 seconds.',
    tools: ['REST API', 'CSV Parser', 'Redis Locks'],
    riskTip:
      'Lock stock briefly during checkout so two buyers cannot buy the same last item.',
    defaultStatus: 'in_progress',
    timeframe: 'Week 7–8',
    ownerTeam: 'Seller Team',
    roadProgress: 0.31,
    sideOffset: 1,
    deliverables: [
      { id: 'm04-d1', label: 'Live stock update API connection', defaultDone: true },
      { id: 'm04-d2', label: 'Bulk CSV spreadsheet upload with clear error tips', defaultDone: true },
      { id: 'm04-d3', label: 'Hold items during checkout so stock is never oversold', defaultDone: false },
    ],
    successMetrics: [
      'Zero double-selling during busy hours',
      'Stock updates show on site in under 2 seconds',
    ],
    dependencies: ['m-03-supplier-portal'],
  },
  {
    id: 'm-05-pricing-tiers',
    code: 'M-05',
    phaseId: 'supply',
    title: 'Bulk Prices & Delivery Time',
    summary:
      'Let sellers set minimum order sizes, bulk discounts, and how fast they can ship.',
    example:
      'Example: Order 10 boxes for $20 each, or 100+ boxes for $16 each with same-day dispatch before 2 PM.',
    tools: ['Pricing Rules', 'Timezones', 'Unit Tests'],
    riskTip:
      'Show the final total (tax + delivery) up front so buyers never get surprised at checkout.',
    defaultStatus: 'in_progress',
    timeframe: 'Week 8',
    ownerTeam: 'Seller Team',
    roadProgress: 0.39,
    sideOffset: -1,
    deliverables: [
      { id: 'm05-d1', label: 'Bulk discount rules by order size', defaultDone: true },
      { id: 'm05-d2', label: 'Shipping cutoff times and delivery days', defaultDone: false },
      { id: 'm05-d3', label: 'Live price preview inside seller dashboard', defaultDone: false },
    ],
    successMetrics: [
      'Instant price calculation under 10ms',
      'Supports taxes and shipping fees',
    ],
    dependencies: ['m-04-inventory-feeds'],
  },
  {
    id: 'm-06-buyer-discovery',
    code: 'M-06',
    phaseId: 'demand',
    title: 'Smart Search & Filters',
    summary:
      'Fast search that shows nearby sellers first, sorted by stock, price, and delivery speed.',
    example:
      'Example: A buyer searches "steel pipes" and filters for "In stock today" within 30 km.',
    tools: ['Search Index', 'Geo Distance', 'Filters UI'],
    riskTip:
      'Handle typos and partial words so buyers still find items when they misspell a name.',
    defaultStatus: 'in_progress',
    timeframe: 'Week 9–10',
    ownerTeam: 'Buyer Team',
    roadProgress: 0.49,
    sideOffset: 1,
    deliverables: [
      { id: 'm06-d1', label: 'Search by product name and nearby distance', defaultDone: true },
      { id: 'm06-d2', label: 'Filters for stock status, price, and delivery date', defaultDone: false },
      { id: 'm06-d3', label: 'Compare sellers side by side', defaultDone: false },
    ],
    successMetrics: [
      'Search results load in under 80ms',
      '22% more buyers send quote requests',
    ],
    dependencies: ['m-04-inventory-feeds', 'm-05-pricing-tiers'],
  },
  {
    id: 'm-07-rfq-workflow',
    code: 'M-07',
    phaseId: 'demand',
    title: 'Request a Quote (RFQ)',
    summary:
      'Simple form for buyers to ask sellers for custom prices, delivery dates, and repeat orders.',
    example:
      'Example: A buyer asks for 500 units every Monday for 3 months and receives offers from 4 sellers.',
    tools: ['Quote Builder', 'Approval Flow', 'Demand Log'],
    riskTip:
      'Keep the form short—too many required boxes make buyers drop off before sending.',
    defaultStatus: 'planned',
    timeframe: 'Week 11',
    ownerTeam: 'Buyer Team',
    roadProgress: 0.58,
    sideOffset: -1,
    deliverables: [
      { id: 'm07-d1', label: 'Multi-item quote request form', defaultDone: false },
      { id: 'm07-d2', label: 'Buyer spending limits and team approval steps', defaultDone: false },
      { id: 'm07-d3', label: 'Save missing searches to spot demand gaps', defaultDone: false },
    ],
    successMetrics: [
      'Buyers send a quote request in under 90 seconds',
      '100% of unmet searches saved for supply planning',
    ],
    dependencies: ['m-06-buyer-discovery'],
  },
  {
    id: 'm-08-alerts-watchlists',
    code: 'M-08',
    phaseId: 'demand',
    title: 'Back-in-Stock Alerts',
    summary:
      'Send instant alerts when out-of-stock items return or prices drop to a buyer target.',
    example:
      'Example: A buyer sets an alert for "Packaging Boxes under $1.20" and gets an email the moment stock arrives.',
    tools: ['Event Queue', 'Email / Push', 'Webhooks'],
    riskTip:
      'Group rapid updates together so buyers do not get spammed with 10 alerts in one minute.',
    defaultStatus: 'planned',
    timeframe: 'Week 12',
    ownerTeam: 'Buyer Team',
    roadProgress: 0.66,
    sideOffset: 1,
    deliverables: [
      { id: 'm08-d1', label: 'Price drop and restock alert settings', defaultDone: false },
      { id: 'm08-d2', label: 'Email and in-app notifications', defaultDone: false },
      { id: 'm08-d3', label: 'One-click reserve button inside each alert', defaultDone: false },
    ],
    successMetrics: [
      'Alerts sent within 5 seconds of restock',
      'Over 35% of alerts lead to an order',
    ],
    dependencies: ['m-07-rfq-workflow'],
  },
  {
    id: 'm-09-matching-engine',
    code: 'M-09',
    phaseId: 'matching',
    title: 'Auto-Match Buyers & Sellers',
    summary:
      'Automatically match buyer requests with the best sellers based on distance, price, and stock.',
    example:
      'Example: Buyer needs 1,000 units; Seller A has 700 nearby and Seller B fills the last 300 automatically.',
    tools: ['Matching Rules', 'Scoring Engine', 'Split Orders'],
    riskTip:
      'Always show why a seller was picked (e.g. "Fastest delivery" or "Lowest total cost") to build trust.',
    defaultStatus: 'planned',
    timeframe: 'Week 13–15',
    ownerTeam: 'Matching Team',
    roadProgress: 0.75,
    sideOffset: -1,
    deliverables: [
      { id: 'm09-d1', label: 'Smart ranking by price, distance, and rating', defaultDone: false },
      { id: 'm09-d2', label: 'Split big orders across 2+ sellers if needed', defaultDone: false },
      { id: 'm09-d3', label: 'Clear reason shown for why each seller matched', defaultDone: false },
    ],
    successMetrics: [
      'Over 94% of requests matched automatically',
      'Matches ready in under 250ms',
    ],
    dependencies: ['m-05-pricing-tiers', 'm-07-rfq-workflow'],
  },
  {
    id: 'm-10-escrow-orders',
    code: 'M-10',
    phaseId: 'matching',
    title: 'Safe Payments & Tracking',
    summary:
      'Hold payments safely until delivery, create invoices automatically, and track shipments.',
    example:
      'Example: Buyer pays once, money stays safe until delivery is confirmed, then the seller gets paid.',
    tools: ['Stripe / Escrow', 'PDF Invoices', 'Tracking API'],
    riskTip:
      'Make payment steps idempotent so a double-click never charges a buyer twice.',
    defaultStatus: 'planned',
    timeframe: 'Week 16–17',
    ownerTeam: 'Payments Team',
    roadProgress: 0.83,
    sideOffset: 1,
    deliverables: [
      { id: 'm10-d1', label: 'Safe payment hold and payout records', defaultDone: false },
      { id: 'm10-d2', label: 'Auto-generated PDF invoices and orders', defaultDone: false },
      { id: 'm10-d3', label: 'Live delivery tracking and proof of receipt', defaultDone: false },
    ],
    successMetrics: [
      '100% accurate payment records',
      'Less than 0.5% failed payments',
    ],
    dependencies: ['m-09-matching-engine'],
  },
  {
    id: 'm-11-forecasting-heatmaps',
    code: 'M-11',
    phaseId: 'intelligence',
    title: 'Demand Map & Predictions',
    summary:
      'Visual map showing where demand is high and stock is low, plus early restock warnings.',
    example:
      'Example: Map turns orange in City X when orders spike 40%, nudging nearby sellers to restock early.',
    tools: ['Time Series', 'Heatmap UI', 'Analytics DB'],
    riskTip:
      'Keep charts simple—highlight clear actions ("Restock 200 units") instead of raw data dumps.',
    defaultStatus: 'planned',
    timeframe: 'Week 18–20',
    ownerTeam: 'Data Team',
    roadProgress: 0.9,
    sideOffset: -1,
    deliverables: [
      { id: 'm11-d1', label: 'Demand prediction by city and product', defaultDone: false },
      { id: 'm11-d2', label: 'Live map of supply shortages and high demand', defaultDone: false },
      { id: 'm11-d3', label: 'Seller on-time delivery scorecard', defaultDone: false },
    ],
    successMetrics: [
      'Accurate predictions on top products',
      '30% shorter out-of-stock delays',
    ],
    dependencies: ['m-08-alerts-watchlists', 'm-10-escrow-orders'],
  },
  {
    id: 'm-12-scale-launch',
    code: 'M-12',
    phaseId: 'intelligence',
    title: 'Speed Test & Public Launch',
    summary:
      'Final safety checks, heavy traffic testing, error alerts, and full public website launch.',
    example:
      'Example: Simulate 5x normal buyer traffic before launch day to confirm zero slowdowns or crashes.',
    tools: ['Load Testing', 'Monitoring', 'CDN / Cloud'],
    riskTip:
      'Always keep a quick rollback plan ready in case a launch change causes an issue.',
    defaultStatus: 'planned',
    timeframe: 'Week 21–22',
    ownerTeam: 'Launch Team',
    roadProgress: 0.96,
    sideOffset: 1,
    deliverables: [
      { id: 'm12-d1', label: 'Live error alerts and speed dashboards', defaultDone: false },
      { id: 'm12-d2', label: 'Stress test at 5x normal website traffic', defaultDone: false },
      { id: 'm12-d3', label: 'Smooth public launch with zero downtime', defaultDone: false },
    ],
    successMetrics: [
      '99.95% website uptime',
      'Fast response even at 5x peak traffic',
    ],
    dependencies: ['m-11-forecasting-heatmaps'],
  },
] as const;

export const PHASE_MAP: ReadonlyMap<RoadmapPhase['id'], RoadmapPhase> = new Map(
  ROADMAP_PHASES.map((phase) => [phase.id, phase]),
);
