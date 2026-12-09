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
      'Create the main database to store every product, category, measurement unit, currency, and city region in one clean structure.',
    whyItMatters:
      'Without one shared product list, sellers write different names for the same item and buyers cannot compare prices accurately.',
    howItWorks: [
      'Every item gets a unique product code (SKU), category, and standard unit like kg, box, or liter.',
      'Warehouses and buyer locations link to city and region zones for distance calculation.',
      'Database migrations create tables automatically so every developer has the exact same setup.',
    ],
    includes: [
      'Product & category database tables',
      'Unit & currency conversion lookup',
      'Region & city zone directory',
      'Sample test catalog with starter items',
    ],
    whoUsesIt: ['Backend Team', 'Sellers', 'Buyers'],
    example:
      'Example: Both "25kg Flour Bag" and "1kg Sugar Pack" share clear product codes, units, and city regions so prices compare cleanly.',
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
      'Add secure sign-in, company accounts, and separate screens and permissions for Buyers, Sellers, and Admins.',
    whyItMatters:
      'Buyers and sellers must never see each other’s private orders, pricing contracts, or bank details.',
    howItWorks: [
      'Users sign in with email and password or company invite link and receive a short-lived secure token.',
      'The server checks the user role (Buyer, Seller, or Admin) before loading any page or API data.',
      'Every login, password reset, and permission change is recorded in an activity log.',
    ],
    includes: [
      'Sign-up, login, and password reset screens',
      'Company workspace & team member invites',
      'Server-side permission checks for every API route',
      'Security activity log for admins',
    ],
    whoUsesIt: ['Buyers', 'Sellers', 'Admins'],
    example:
      'Example: A Seller sees stock & order tools, while a Buyer only sees product search, quotes, and their own orders.',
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
      'Build a step-by-step onboarding portal where sellers submit business documents, warehouse addresses, and delivery zones for admin verification.',
    whyItMatters:
      'Buyers only trust a marketplace when every seller is verified as a real business with real warehouses.',
    howItWorks: [
      'Seller fills out company info, tax ID, and uploads business verification documents.',
      'Seller pins their warehouse locations on a map and sets how far they deliver (e.g. 50 km or nationwide).',
      'Admin reviews the application and clicks Approve or Request Changes with a clear reason.',
    ],
    includes: [
      'Multi-step Seller onboarding wizard with auto-save drafts',
      'Document upload & status tracker (Pending / Approved)',
      'Warehouse map pin & delivery radius editor',
      'Admin verification review queue',
    ],
    whoUsesIt: ['Sellers', 'Admins'],
    example:
      'Example: A new supplier uploads their business license, marks a 50 km delivery radius, and gets approved within 24 hours.',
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
      'Keep seller inventory accurate in real time through API sync and spreadsheet uploads, with automatic stock locks during checkout.',
    whyItMatters:
      'If stock numbers are outdated, buyers order items that are already sold out, causing cancellations and lost trust.',
    howItWorks: [
      'Sellers update stock either live from their warehouse software (API) or by uploading a CSV spreadsheet.',
      'The validator checks every row and highlights exact line errors before saving.',
      'When a buyer starts checkout, those units are reserved for 10 minutes so two buyers cannot buy the last unit.',
    ],
    includes: [
      'Live inventory sync endpoint with duplicate-safe keys',
      'CSV / Excel bulk stock uploader with row error report',
      'Temporary checkout stock hold & auto-release timer',
      'Seller low-stock dashboard indicator',
    ],
    whoUsesIt: ['Sellers', 'System'],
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
      'Allow sellers to set minimum order quantities, volume discount brackets, shipping fees, and daily dispatch cutoff times.',
    whyItMatters:
      'Wholesale buyers buy in different quantities and need exact unit prices and delivery dates before placing an order.',
    howItWorks: [
      'Sellers define price tiers (e.g. 1–49 boxes = $20, 50–199 = $18, 200+ = $16).',
      'Sellers set same-day dispatch cutoff times (e.g. order before 2 PM for today’s truck) and holidays.',
      'When a buyer changes quantity, the exact unit price, tax, shipping, and delivery date recalculate instantly.',
    ],
    includes: [
      'Tiered volume pricing rules editor',
      'Minimum order quantity (MOQ) checks',
      'Delivery calendar & daily cutoff time calculator',
      'Live price simulator preview for sellers',
    ],
    whoUsesIt: ['Sellers', 'Buyers'],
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
      'Build fast, location-aware search where buyers find available stock nearby and compare sellers side by side.',
    whyItMatters:
      'Buyers leave quickly if search is slow or shows out-of-stock products from warehouses too far away.',
    howItWorks: [
      'Buyer types a product name (even with small typos) and shares their delivery city or postal code.',
      'Search ranks nearby sellers who have enough stock right now, showing total price and estimated delivery date.',
      'Buyer uses filters (price range, delivery speed, verified rating) and compares up to 3 sellers side by side.',
    ],
    includes: [
      'Typo-tolerant search bar with instant suggestions',
      'Geo-distance sorting & delivery time badges',
      'Stock, price, and seller rating filters',
      'Side-by-side seller comparison drawer',
    ],
    whoUsesIt: ['Buyers'],
    example:
      'Example: A buyer searches "steel pipes" and filters for "In stock today" within 30 km to see top 3 sellers.',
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
      'Give buyers a quick form to ask multiple sellers for custom prices, delivery schedules, or recurring weekly orders.',
    whyItMatters:
      'Large or repeat orders often need custom pricing—and logging unmet requests reveals exactly what new supply to add.',
    howItWorks: [
      'Buyer picks items, quantities, target budget, and desired delivery dates in a short quote form.',
      'Optional company spending limits route high-value requests to a manager for 1-click approval.',
      'Matching sellers receive the request and send back binding quotes; missing searches are logged as demand gaps.',
    ],
    includes: [
      'Multi-item Quote Request (RFQ) builder',
      'Manager budget approval workflow',
      'Seller quote reply inbox',
      'Unmet demand log for marketplace growth',
    ],
    whoUsesIt: ['Buyers', 'Sellers', 'Ops Team'],
    example:
      'Example: A buyer asks for 500 units every Monday for 3 months and receives competing offers from 4 verified sellers.',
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
      'Let buyers save watchlists and receive instant alerts when out-of-stock items return or prices drop below their target.',
    whyItMatters:
      'When supply is tight, buyers who get notified first convert immediately instead of buying from competitors.',
    howItWorks: [
      'Buyer clicks "Notify me" on an out-of-stock product or sets a target price threshold.',
      'When a seller updates stock or lowers a price, the event queue triggers matching alerts within seconds.',
      'The email or in-app alert includes a direct "Reserve now" button to lock stock in one click.',
    ],
    includes: [
      'Saved watchlists & price-target rules',
      'Background notification queue & spam-grouping',
      'Email, in-app, and webhook alert delivery',
      'One-click reserve link inside each alert',
    ],
    whoUsesIt: ['Buyers'],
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
      'Automatically connect buyer demand with the best combination of sellers based on total price, distance, stock, and on-time score.',
    whyItMatters:
      'This is the heart of a Demand & Supply platform—filling big orders fast even when no single warehouse has all the stock.',
    howItWorks: [
      'The matching engine scores every eligible seller by landed cost, distance, delivery time, and reliability.',
      'If one seller only has 70% of the requested quantity, the engine automatically splits the remaining 30% to the next best nearby seller.',
      'The buyer sees a clear breakdown explaining why each seller was chosen before confirming.',
    ],
    includes: [
      'Weighted supply-demand scoring algorithm',
      'Automatic multi-seller split-order planner',
      'Explainable match summary ("Lowest cost", "Nearest")',
      'Fallback manual selection if buyer prefers another seller',
    ],
    whoUsesIt: ['Buyers', 'Sellers', 'System'],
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
      'Hold buyer payments safely in escrow until delivery is confirmed, generate invoices automatically, and track shipments live.',
    whyItMatters:
      'Both sides feel safe trading online when buyers know money is held until delivery and sellers know funds are already secured.',
    howItWorks: [
      'Buyer pays once at checkout; funds are held safely in an escrow account and PDF purchase orders are generated.',
      'Seller dispatches the shipment and carrier tracking updates appear live on the order timeline.',
      'Once delivery proof is confirmed, funds release automatically to the seller’s bank account.',
    ],
    includes: [
      'Escrow payment checkout & payout ledger',
      'Automatic PDF invoices & purchase orders',
      'Live shipment tracking & delivery confirmation',
      'Dispute & refund resolution workflow',
    ],
    whoUsesIt: ['Buyers', 'Sellers', 'Finance'],
    example:
      'Example: Buyer pays once, money stays safe until delivery is confirmed, then the seller gets paid automatically.',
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
      'Show regional heatmaps of supply shortages vs. high buyer demand, predict upcoming surges, and grade seller on-time reliability.',
    whyItMatters:
      'Instead of reacting after items run out, sellers get early restock warnings and ops teams know where to recruit new suppliers.',
    howItWorks: [
      'Analytics combines past orders, open quotes, and unmet searches by city and product category.',
      'A regional map highlights where demand is outpacing stock so nearby sellers can restock ahead of time.',
      'Each seller gets an automated reliability score based on on-time delivery and order fill rate.',
    ],
    includes: [
      'City-by-city demand vs. supply deficit heatmap',
      'Weekly demand forecast & restock alerts for sellers',
      'Seller on-time delivery & fill-rate scorecard',
      'Ops team supply-gap report export',
    ],
    whoUsesIt: ['Sellers', 'Ops Team', 'Admins'],
    example:
      'Example: Map turns orange in City X when orders spike 40%, nudging nearby sellers to restock 200 extra units early.',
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
      'Harden the whole website with 5x traffic load tests, real-time error alerts, security checks, and a zero-downtime public launch.',
    whyItMatters:
      'Launch day brings heavy traffic spikes—testing 5x normal load beforehand ensures checkout and search never go down.',
    howItWorks: [
      'Automated stress scripts simulate thousands of concurrent buyers searching and placing orders at once.',
      'Live monitoring dashboards track page speed, API errors, and payment health with instant alerts.',
      'Zero-downtime deployment switches public traffic onto the production site with an instant rollback plan.',
    ],
    includes: [
      '5x peak traffic load & stress test suite',
      'Real-time error tracking & uptime alerts',
      'Global CDN caching for fast page loads',
      'Launch checklist & 1-click rollback plan',
    ],
    whoUsesIt: ['Launch Team', 'All Users'],
    example:
      'Example: Simulate 5x normal buyer traffic before launch day to confirm zero slowdowns or checkout errors.',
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
