import { Download, CloudRainWind, Sparkles, Ship, TrendingUp, type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

type MetricTone = 'default' | 'positive' | 'negative' | 'pending';

interface ScenarioMetric {
  label: string;
  value: string;
  tone?: MetricTone;
}

interface ScenarioCard {
  title: string;
  subtitle: string;
  badge: string;
  badgeClass: string;
  borderClass: string;
  headerClass: string;
  iconClass: string;
  icon: LucideIcon;
  summary: string;
  metrics: ScenarioMetric[];
}

interface ComparisonRow {
  metric: string;
  currentOperations: string;
  aiOptimizedRoutes: string;
  badWeatherImpact: string;
}

interface SensitivityRow {
  metric: string;
  base: string;
  variation: string;
  risk: 'Low' | 'Medium' | 'High' | 'Critical';
  downsideImpact: string;
  upsideImpact: string;
}

const scenarioCards: ScenarioCard[] = [
  {
    title: 'Current Operations',
    subtitle: 'Baseline scenario with current logistics strategy',
    badge: 'Baseline',
    badgeClass: 'border-slate-300 bg-slate-100 text-slate-700',
    borderClass: 'border-l-slate-500',
    headerClass: 'bg-gradient-to-br from-slate-50 to-slate-100/70',
    iconClass: 'bg-slate-900 text-white',
    icon: Ship,
    summary: 'Reference plan used for cost and delay comparisons.',
    metrics: [
      { label: 'Total Cost', value: '$2,850,000', tone: 'default' },
      { label: 'Vessels', value: '8' },
      { label: 'Avg Delay', value: '4.2h' },
      { label: 'Efficiency', value: '78%' },
    ],
  },
  {
    title: 'AI Optimized Routes',
    subtitle: 'Routes optimized using AI recommendations',
    badge: 'Recommended',
    badgeClass: 'border-emerald-300 bg-emerald-100 text-emerald-800',
    borderClass: 'border-l-emerald-500',
    headerClass: 'bg-gradient-to-br from-emerald-50 to-white',
    iconClass: 'bg-emerald-600 text-white',
    icon: Sparkles,
    summary: 'Delivers $330K savings, one fewer vessel, and an 11-point efficiency gain.',
    metrics: [
      { label: 'Total Cost', value: '$2,520,000', tone: 'positive' },
      { label: 'Vessels', value: '7' },
      { label: 'Avg Delay', value: '2.8h' },
      { label: 'Efficiency', value: '89%' },
    ],
  },
  {
    title: 'Bad Weather Impact',
    subtitle: 'Scenario simulating monsoon season delays',
    badge: 'High Risk',
    badgeClass: 'border-amber-300 bg-amber-100 text-amber-900',
    borderClass: 'border-l-amber-500',
    headerClass: 'bg-gradient-to-br from-amber-50 to-white',
    iconClass: 'bg-amber-600 text-white',
    icon: CloudRainWind,
    summary: 'Monsoon conditions add $470K and push average delay to 8.5 hours.',
    metrics: [
      { label: 'Total Cost', value: '$3,320,000', tone: 'negative' },
      { label: 'Vessels', value: '8' },
      { label: 'Avg Delay', value: '8.5h' },
      { label: 'Efficiency', value: '65%' },
    ],
  },
  {
    title: 'Increased Capacity',
    subtitle: 'What-if analysis with 25% more cargo volume',
    badge: 'Pending',
    badgeClass: 'border-sky-300 bg-sky-100 text-sky-800',
    borderClass: 'border-l-sky-500 border-dashed',
    headerClass: 'bg-gradient-to-br from-sky-50 to-white',
    iconClass: 'bg-sky-600 text-white',
    icon: TrendingUp,
    summary: 'Simulation is still running while the cost solver evaluates the higher volume case.',
    metrics: [
      { label: 'Total Cost', value: 'Pending', tone: 'pending' },
      { label: 'Vessels', value: 'Pending', tone: 'pending' },
      { label: 'Avg Delay', value: 'Pending', tone: 'pending' },
      { label: 'Efficiency', value: 'Pending', tone: 'pending' },
    ],
  },
];

const comparisonRows: ComparisonRow[] = [
  {
    metric: 'Total Cost',
    currentOperations: '$2,850,000',
    aiOptimizedRoutes: '$2,520,000',
    badWeatherImpact: '$3,320,000',
  },
  {
    metric: 'Cost Difference',
    currentOperations: 'Baseline',
    aiOptimizedRoutes: '-$330,000',
    badWeatherImpact: '+$470,000',
  },
  {
    metric: 'Vessels Used',
    currentOperations: '8',
    aiOptimizedRoutes: '7',
    badWeatherImpact: '8',
  },
  {
    metric: 'Average Delay',
    currentOperations: '4.2h',
    aiOptimizedRoutes: '2.8h',
    badWeatherImpact: '8.5h',
  },
  {
    metric: 'Efficiency',
    currentOperations: '78%',
    aiOptimizedRoutes: '89%',
    badWeatherImpact: '65%',
  },
];

const sensitivityRows: SensitivityRow[] = [
  {
    metric: 'Ocean Freight Rate',
    base: '$45/MT',
    variation: '±20%',
    risk: 'High',
    downsideImpact: '$-285,000',
    upsideImpact: '+$285,000',
  },
  {
    metric: 'Port Handling Cost',
    base: '$12/MT',
    variation: '±15%',
    risk: 'Medium',
    downsideImpact: '$-67,500',
    upsideImpact: '+$67,500',
  },
  {
    metric: 'Railway Freight',
    base: '$28/MT',
    variation: '±25%',
    risk: 'High',
    downsideImpact: '$-245,000',
    upsideImpact: '+$245,000',
  },
  {
    metric: 'Vessel Delay (hrs)',
    base: '4.2',
    variation: '±50%',
    risk: 'Critical',
    downsideImpact: '$-110,000',
    upsideImpact: '+$340,000',
  },
  {
    metric: 'Port Storage Days',
    base: '8',
    variation: '±30%',
    risk: 'Low',
    downsideImpact: '$-45,000',
    upsideImpact: '+$89,000',
  },
];

const summaryCards = [
  { label: 'Baseline cost', value: '$2.85M' },
  { label: 'AI savings', value: '-$330K' },
  { label: 'Weather exposure', value: '+$470K' },
  { label: 'Capacity test', value: 'Running' },
];

const riskClasses: Record<SensitivityRow['risk'], string> = {
  Low: 'border-emerald-300 bg-emerald-100 text-emerald-800',
  Medium: 'border-sky-300 bg-sky-100 text-sky-800',
  High: 'border-amber-300 bg-amber-100 text-amber-900',
  Critical: 'border-rose-300 bg-rose-100 text-rose-800',
};

const toneClasses: Record<MetricTone, string> = {
  default: 'text-foreground',
  positive: 'text-emerald-700',
  negative: 'text-rose-700',
  pending: 'text-muted-foreground',
};

const csvEscape = (value: string) => `"${value.replace(/"/g, '""')}"`;

const buildCsv = (rows: string[][]) => rows.map(row => row.map(csvEscape).join(',')).join('\n');

const downloadCsv = (filename: string, rows: string[][]) => {
  const blob = new Blob([buildCsv(rows)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const getDeltaClass = (value: string) => {
  if (value === 'Baseline') {
    return 'text-muted-foreground';
  }

  if (value.startsWith('-')) {
    return 'font-medium text-emerald-700';
  }

  if (value.startsWith('+')) {
    return 'font-medium text-rose-700';
  }

  return 'font-medium text-foreground';
};

export default function ScenarioAnalysisPage() {
  const exportResults = () => {
    const rows: string[][] = [
      ['Scenario Analysis Export'],
      ['What-if analysis and sensitivity testing'],
      [],
      ['Scenario Overview'],
      ['Scenario', 'Description', 'Total Cost', 'Vessels', 'Avg Delay', 'Efficiency'],
      ...scenarioCards.map(card => {
        const metrics = card.metrics.reduce<Record<string, string>>((acc, metric) => {
          acc[metric.label] = metric.value;
          return acc;
        }, {});

        return [
          card.title,
          card.summary,
          metrics['Total Cost'] ?? '',
          metrics['Vessels'] ?? '',
          metrics['Avg Delay'] ?? '',
          metrics['Efficiency'] ?? '',
        ];
      }),
      [],
      ['Scenario Comparison'],
      ['Metric', 'Current Operations', 'AI Optimized Routes', 'Bad Weather Impact'],
      ...comparisonRows.map(row => [row.metric, row.currentOperations, row.aiOptimizedRoutes, row.badWeatherImpact]),
      [],
      ['Sensitivity Analysis'],
      ['Metric', 'Base', 'Variation', 'Risk', 'Downside Impact', 'Upside Impact'],
      ...sensitivityRows.map(row => [row.metric, row.base, row.variation, row.risk, row.downsideImpact, row.upsideImpact]),
    ];

    downloadCsv('scenario-analysis-results.csv', rows);
  };

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-900 text-white shadow-xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(103,232,249,0.22),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.08),transparent_35%)]" />
        <div className="absolute -right-12 top-0 h-44 w-44 rounded-full bg-white/10 blur-3xl" />
        <CardHeader className="relative gap-5 space-y-0">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <Badge variant="outline" className="w-fit border-white/20 bg-white/10 text-white">
                Scenario Analysis
              </Badge>
              <div className="space-y-2">
                <CardTitle className="text-3xl font-bold tracking-tight md:text-4xl">
                  What-if analysis and sensitivity testing
                </CardTitle>
                <CardDescription className="max-w-2xl text-slate-200">
                  Compare the current logistics strategy with AI-optimized routing, weather disruption, and future capacity cases.
                </CardDescription>
              </div>
            </div>
            <Button
              onClick={exportResults}
              className="bg-white text-slate-950 hover:bg-slate-100"
            >
              <Download className="h-4 w-4" />
              Export Results
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map(card => (
              <div key={card.label} className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-300">{card.label}</p>
                <p className="mt-2 text-xl font-semibold text-white">{card.value}</p>
              </div>
            ))}
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        {scenarioCards.map(card => (
          <Card key={card.title} className={cn('overflow-hidden border-l-4 shadow-sm', card.borderClass)}>
            <CardHeader className={card.headerClass}>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <Badge variant="outline" className={card.badgeClass}>
                    {card.badge}
                  </Badge>
                  <div>
                    <CardTitle className="text-lg">{card.title}</CardTitle>
                    <CardDescription className="mt-1">{card.subtitle}</CardDescription>
                  </div>
                </div>
                <div className={cn('flex h-12 w-12 items-center justify-center rounded-2xl', card.iconClass)}>
                  <card.icon className="h-5 w-5" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-2 gap-3">
                {card.metrics.map(metric => (
                  <div key={metric.label} className="rounded-xl border bg-background/70 p-3">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{metric.label}</p>
                    <p className={cn('mt-1 text-lg font-semibold', toneClasses[metric.tone ?? 'default'])}>
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">{card.summary}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="text-lg">Scenario Comparison</CardTitle>
            <CardDescription>
              Side-by-side comparison of the baseline plan, AI recommendation, and monsoon disruption.
            </CardDescription>
          </div>
          <Badge variant="outline" className="w-fit">
            Current vs AI vs Weather
          </Badge>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">Metric</TableHead>
                <TableHead>Current Operations</TableHead>
                <TableHead>AI Optimized Routes</TableHead>
                <TableHead>Bad Weather Impact</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comparisonRows.map(row => (
                <TableRow key={row.metric}>
                  <TableCell className="font-medium">{row.metric}</TableCell>
                  <TableCell className={getDeltaClass(row.currentOperations)}>{row.currentOperations}</TableCell>
                  <TableCell className={getDeltaClass(row.aiOptimizedRoutes)}>{row.aiOptimizedRoutes}</TableCell>
                  <TableCell className={getDeltaClass(row.badWeatherImpact)}>{row.badWeatherImpact}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Sensitivity Analysis</CardTitle>
          <CardDescription>
            Cost exposure under changes to the most influential operational drivers.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-2">
          {sensitivityRows.map(row => (
            <div key={row.metric} className="rounded-2xl border bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-semibold">{row.metric}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Base: {row.base} | Variation: {row.variation}
                  </p>
                </div>
                <Badge variant="outline" className={riskClasses[row.risk]}>
                  {row.risk}
                </Badge>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-emerald-50 p-3">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-emerald-700">Downside Impact</p>
                  <p className="mt-1 text-lg font-semibold text-emerald-700">{row.downsideImpact}</p>
                </div>
                <div className="rounded-xl bg-rose-50 p-3">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-rose-700">Upside Impact</p>
                  <p className="mt-1 text-lg font-semibold text-rose-700">{row.upsideImpact}</p>
                </div>
              </div>

              <div className="mt-4 h-2 rounded-full bg-muted overflow-hidden">
                <div className="h-full w-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
