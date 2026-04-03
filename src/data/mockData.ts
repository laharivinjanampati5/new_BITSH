export type Priority = 'critical' | 'high' | 'medium' | 'low';
export type Status = 'open' | 'in-progress' | 'resolved' | 'escalated';

export interface Exception {
  id: string;
  shipmentId: string;
  containerId: string;
  priority: Priority;
  priorityScore: number;
  issueType: string;
  region: string;
  terminal: string;
  customerTier: string;
  timeToSLA: string;
  recommendedAction: string;
  owner: string;
  status: Status;
  cost: number;
  createdAt: string;
}

export interface KPIData {
  criticalExceptions: number;
  atRiskShipments: { region: string; count: number }[];
  slaBreachTrend: { day: string; breaches: number; resolved: number }[];
  demurrageRisk: number;
  systemHealth: { name: string; status: 'healthy' | 'degraded' | 'down'; latency: number }[];
}

export interface Recommendation {
  id: string;
  label: string;
  confidence: number;
  costImpact: number;
  timeImpact: string;
  slaImpact: string;
  explanation: string;
  dataSources: string[];
  requiredOwner: string;
  dueBy: string;
}

export interface Task {
  id: string;
  title: string;
  assignee: string;
  dueTime: string;
  status: 'pending' | 'in-progress' | 'completed' | 'escalated';
  relatedShipment: string;
  priority: Priority;
}

export const exceptions: Exception[] = [
  { id: 'EXC-001', shipmentId: 'DPW-987654', containerId: 'MEDU1234567', priority: 'critical', priorityScore: 98, issueType: 'Customs Hold', region: 'Middle East', terminal: 'Jebel Ali', customerTier: 'Platinum', timeToSLA: '2h 15m', recommendedAction: 'Reroute via alternative carrier', owner: 'Ahmed K.', status: 'open', cost: 45000, createdAt: '2025-04-03T08:30:00Z' },
  { id: 'EXC-002', shipmentId: 'DPW-876543', containerId: 'TGHU7654321', priority: 'critical', priorityScore: 95, issueType: 'Vessel Delay', region: 'Europe', terminal: 'London Gateway', customerTier: 'Gold', timeToSLA: '4h 30m', recommendedAction: 'Expedite truck dispatch', owner: 'Sarah M.', status: 'open', cost: 32000, createdAt: '2025-04-03T07:15:00Z' },
  { id: 'EXC-003', shipmentId: 'DPW-765432', containerId: 'CMAU9876543', priority: 'critical', priorityScore: 92, issueType: 'Port Congestion', region: 'Asia Pacific', terminal: 'Nhava Sheva', customerTier: 'Platinum', timeToSLA: '1h 45m', recommendedAction: 'Divert to alternate berth', owner: 'Raj P.', status: 'in-progress', cost: 28000, createdAt: '2025-04-03T06:00:00Z' },
  { id: 'EXC-004', shipmentId: 'DPW-654321', containerId: 'HLBU5432198', priority: 'high', priorityScore: 85, issueType: 'Documentation Gap', region: 'Americas', terminal: 'Santos', customerTier: 'Silver', timeToSLA: '6h 00m', recommendedAction: 'Auto-generate missing BoL', owner: 'Maria L.', status: 'open', cost: 15000, createdAt: '2025-04-03T09:00:00Z' },
  { id: 'EXC-005', shipmentId: 'DPW-543210', containerId: 'EISU3210987', priority: 'high', priorityScore: 82, issueType: 'Reefer Temp Deviation', region: 'Africa', terminal: 'Dakar', customerTier: 'Gold', timeToSLA: '3h 20m', recommendedAction: 'Dispatch maintenance crew', owner: 'Jean D.', status: 'open', cost: 22000, createdAt: '2025-04-03T08:45:00Z' },
  { id: 'EXC-006', shipmentId: 'DPW-432109', containerId: 'MSCU2109876', priority: 'medium', priorityScore: 68, issueType: 'Yard Congestion', region: 'Middle East', terminal: 'Jebel Ali', customerTier: 'Silver', timeToSLA: '8h 00m', recommendedAction: 'Reallocate yard block', owner: 'Ahmed K.', status: 'in-progress', cost: 8000, createdAt: '2025-04-03T05:30:00Z' },
  { id: 'EXC-007', shipmentId: 'DPW-321098', containerId: 'OOLU1098765', priority: 'medium', priorityScore: 62, issueType: 'Truck No-Show', region: 'Europe', terminal: 'Rotterdam', customerTier: 'Gold', timeToSLA: '10h 00m', recommendedAction: 'Assign backup carrier', owner: 'Hans V.', status: 'open', cost: 5500, createdAt: '2025-04-03T07:00:00Z' },
  { id: 'EXC-008', shipmentId: 'DPW-210987', containerId: 'ZIMU0987654', priority: 'low', priorityScore: 45, issueType: 'Weight Discrepancy', region: 'Asia Pacific', terminal: 'Singapore', customerTier: 'Silver', timeToSLA: '24h 00m', recommendedAction: 'Request re-weigh', owner: 'Li W.', status: 'open', cost: 2000, createdAt: '2025-04-03T04:00:00Z' },
];

export const kpiData: KPIData = {
  criticalExceptions: 3,
  atRiskShipments: [
    { region: 'Middle East', count: 12 },
    { region: 'Europe', count: 8 },
    { region: 'Asia Pacific', count: 15 },
    { region: 'Americas', count: 5 },
    { region: 'Africa', count: 3 },
  ],
  slaBreachTrend: [
    { day: 'Mon', breaches: 5, resolved: 12 },
    { day: 'Tue', breaches: 8, resolved: 15 },
    { day: 'Wed', breaches: 3, resolved: 18 },
    { day: 'Thu', breaches: 6, resolved: 14 },
    { day: 'Fri', breaches: 4, resolved: 20 },
    { day: 'Sat', breaches: 2, resolved: 10 },
    { day: 'Sun', breaches: 7, resolved: 16 },
  ],
  demurrageRisk: 127500,
  systemHealth: [
    { name: 'TOS', status: 'healthy', latency: 45 },
    { name: 'TMS', status: 'healthy', latency: 62 },
    { name: 'WMS', status: 'degraded', latency: 180 },
    { name: 'Customs', status: 'healthy', latency: 95 },
    { name: 'Visibility', status: 'healthy', latency: 38 },
    { name: 'ERP', status: 'healthy', latency: 72 },
  ],
};

export const getRecommendations = (exceptionId: string): Recommendation[] => [
  {
    id: `${exceptionId}-A`, label: 'Option A: Reroute via Alternative Carrier', confidence: 92,
    costImpact: -12000, timeImpact: '+4 hours', slaImpact: 'SLA Met (95% confidence)',
    explanation: 'Analysis of TOS yard occupancy (87%) combined with Customs clearance delay (est. 6h) and TMS truck ETA mismatch suggests rerouting through Khalifa Port with carrier MSC will avoid demurrage and meet delivery SLA.',
    dataSources: ['TOS Yard Occupancy', 'Customs Clearance System', 'TMS Truck Scheduling', 'Vessel AIS Data'],
    requiredOwner: 'Operations Manager', dueBy: '2h from now',
  },
  {
    id: `${exceptionId}-B`, label: 'Option B: Expedite Current Route', confidence: 78,
    costImpact: -5000, timeImpact: '+1 hour', slaImpact: 'SLA At Risk (65% confidence)',
    explanation: 'Fast-tracking customs documentation and pre-staging truck at gate could reduce delay. However, yard congestion at 87% creates bottleneck risk. Historical data shows 35% failure rate in similar conditions.',
    dataSources: ['TOS Yard Occupancy', 'Customs Clearance System', 'Historical Exception Data'],
    requiredOwner: 'Terminal Planner', dueBy: '1h from now',
  },
  {
    id: `${exceptionId}-C`, label: 'Option C: Hold & Monitor', confidence: 45,
    costImpact: 0, timeImpact: '+8 hours', slaImpact: 'SLA Breach Likely (80% probability)',
    explanation: 'No immediate action. Wait for customs resolution and reassess. Risk: demurrage charges accumulate at $2,500/day. Customer notification required if delay exceeds 12h threshold.',
    dataSources: ['Customs Clearance System', 'Contract SLA Terms', 'Demurrage Rate Schedule'],
    requiredOwner: 'Control Tower Manager', dueBy: '4h from now',
  },
];

export const tasks: Task[] = [
  { id: 'TSK-001', title: 'Contact MSC for alternative vessel booking', assignee: 'Ahmed K.', dueTime: '10:30 AM', status: 'in-progress', relatedShipment: 'DPW-987654', priority: 'critical' },
  { id: 'TSK-002', title: 'Submit expedited customs clearance request', assignee: 'Sarah M.', dueTime: '11:00 AM', status: 'pending', relatedShipment: 'DPW-876543', priority: 'critical' },
  { id: 'TSK-003', title: 'Coordinate berth reallocation with terminal ops', assignee: 'Raj P.', dueTime: '09:45 AM', status: 'in-progress', relatedShipment: 'DPW-765432', priority: 'critical' },
  { id: 'TSK-004', title: 'Generate replacement Bill of Lading', assignee: 'Maria L.', dueTime: '12:00 PM', status: 'pending', relatedShipment: 'DPW-654321', priority: 'high' },
  { id: 'TSK-005', title: 'Dispatch reefer maintenance team', assignee: 'Jean D.', dueTime: '10:00 AM', status: 'pending', relatedShipment: 'DPW-543210', priority: 'high' },
  { id: 'TSK-006', title: 'Notify customer of potential delay', assignee: 'Hans V.', dueTime: '02:00 PM', status: 'completed', relatedShipment: 'DPW-321098', priority: 'medium' },
];

export const kpiChartData = {
  exceptionsByType: [
    { type: 'Customs Hold', count: 24 },
    { type: 'Vessel Delay', count: 18 },
    { type: 'Port Congestion', count: 15 },
    { type: 'Doc Gap', count: 12 },
    { type: 'Reefer Issue', count: 8 },
    { type: 'Truck No-Show', count: 6 },
  ],
  resolutionTime: [
    { month: 'Jan', avgHours: 8.2 },
    { month: 'Feb', avgHours: 7.5 },
    { month: 'Mar', avgHours: 6.8 },
    { month: 'Apr', avgHours: 5.2 },
  ],
  costAvoided: [
    { month: 'Jan', avoided: 120000 },
    { month: 'Feb', avoided: 185000 },
    { month: 'Mar', avoided: 245000 },
    { month: 'Apr', avoided: 310000 },
  ],
  acceptanceRate: [
    { month: 'Jan', accepted: 72, success: 88 },
    { month: 'Feb', accepted: 78, success: 91 },
    { month: 'Mar', accepted: 85, success: 93 },
    { month: 'Apr', accepted: 89, success: 95 },
  ],
};

export const roles = [
  { id: 'ctm', label: 'Control Tower Manager', access: 'full' },
  { id: 'tp', label: 'Terminal Planner', access: 'subset' },
  { id: 'ops', label: 'Operations Analyst', access: 'read-only' },
] as const;
