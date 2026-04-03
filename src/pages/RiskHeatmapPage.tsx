import { useEffect, useMemo, useState } from 'react';
import { Download, MapPinned, Radar, Route, Ship, Wind } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type FocusBand = 'all' | 'critical' | 'high' | 'medium' | 'low';
type RiskBand = Exclude<FocusBand, 'all'>;
type Trend = 'rising' | 'steady' | 'cooling';

interface PortHotspot {
  id: string;
  name: string;
  region: string;
  x: number;
  y: number;
  score: number;
  congestion: number;
  delayHours: number;
  exposure: number;
  driver: string;
  trend: Trend;
}

interface CorridorHotspot {
  id: string;
  origin: string;
  destination: string;
  name: string;
  score: number;
  congestion: number;
  delayHours: number;
  exposure: number;
  driver: string;
}

interface RegionSummary {
  region: string;
  portCount: number;
  avgScore: number;
  avgDelay: number;
  exposure: number;
  topDriver: string;
  band: RiskBand;
}

interface SignalItem {
  kind: 'port' | 'lane';
  label: string;
  sublabel: string;
  detail: string;
  score: number;
  band: RiskBand;
}

const bandConfig: Record<RiskBand, { label: string; rgb: string; textClass: string; badgeClass: string }> = {
  critical: { label: 'Critical', rgb: '244 63 94', textClass: 'text-rose-300', badgeClass: 'border-rose-400/40 bg-rose-500/10 text-rose-100' },
  high: { label: 'High', rgb: '249 115 22', textClass: 'text-amber-300', badgeClass: 'border-amber-400/40 bg-amber-500/10 text-amber-100' },
  medium: { label: 'Medium', rgb: '14 165 233', textClass: 'text-sky-300', badgeClass: 'border-sky-400/40 bg-sky-500/10 text-sky-100' },
  low: { label: 'Low', rgb: '34 197 94', textClass: 'text-emerald-300', badgeClass: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100' },
};

const filters: { value: FocusBand; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const mapLabels = [
  { label: 'Europe', x: 48, y: 12 },
  { label: 'Africa', x: 34, y: 50 },
  { label: 'Middle East', x: 65, y: 34 },
  { label: 'Americas', x: 13, y: 67 },
  { label: 'Asia Pacific', x: 81, y: 59 },
];

const initialPorts: PortHotspot[] = [
  { id: 'jebel-ali', name: 'Jebel Ali', region: 'Middle East', x: 66, y: 40, score: 91, congestion: 88, delayHours: 7.4, exposure: 216000, driver: 'Customs hold and yard saturation', trend: 'rising' },
  { id: 'rotterdam', name: 'Rotterdam', region: 'Europe', x: 49, y: 18, score: 68, congestion: 61, delayHours: 3.8, exposure: 94000, driver: 'Rail handoff drift', trend: 'steady' },
  { id: 'dakar', name: 'Dakar', region: 'Africa', x: 36, y: 55, score: 74, congestion: 69, delayHours: 4.9, exposure: 108000, driver: 'Terminal congestion', trend: 'rising' },
  { id: 'santos', name: 'Santos', region: 'Americas', x: 24, y: 74, score: 66, congestion: 60, delayHours: 3.6, exposure: 86000, driver: 'Truck appointment slippage', trend: 'steady' },
  { id: 'nhava-sheva', name: 'Nhava Sheva', region: 'Asia Pacific', x: 74, y: 48, score: 88, congestion: 85, delayHours: 6.9, exposure: 198000, driver: 'Monsoon swell and reefer dwell', trend: 'rising' },
  { id: 'singapore', name: 'Singapore', region: 'Asia Pacific', x: 84, y: 60, score: 82, congestion: 78, delayHours: 5.5, exposure: 154000, driver: 'Weather reroute pressure', trend: 'rising' },
];

const initialCorridors: CorridorHotspot[] = [
  { id: 'c1', origin: 'jebel-ali', destination: 'rotterdam', name: 'Asia-Europe Express', score: 89, congestion: 87, delayHours: 7.1, exposure: 232000, driver: 'Monsoon and customs backlog' },
  { id: 'c2', origin: 'jebel-ali', destination: 'nhava-sheva', name: 'Arabian Sea Link', score: 83, congestion: 80, delayHours: 6.2, exposure: 178000, driver: 'Yard saturation and weather' },
  { id: 'c3', origin: 'nhava-sheva', destination: 'singapore', name: 'Bay of Bengal Loop', score: 79, congestion: 76, delayHours: 5.3, exposure: 164000, driver: 'Container rollovers' },
  { id: 'c4', origin: 'dakar', destination: 'santos', name: 'South Atlantic Connector', score: 57, congestion: 50, delayHours: 2.8, exposure: 62000, driver: 'Truck dwell and port latency' },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const bandFromScore = (score: number): RiskBand => (score >= 85 ? 'critical' : score >= 70 ? 'high' : score >= 45 ? 'medium' : 'low');
const formatCurrency = (value: number) => `$${Math.round(value).toLocaleString()}`;
const formatHours = (value: number) => `${value.toFixed(1)}h`;
const formatUpdatedAt = (value: Date) => value.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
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

const getCurvePath = (origin: { x: number; y: number }, destination: { x: number; y: number }) => {
  const midX = (origin.x + destination.x) / 2;
  const bend = Math.min(16, Math.abs(origin.x - destination.x) / 4);
  return `M ${origin.x} ${origin.y} C ${midX} ${origin.y - bend}, ${midX} ${destination.y + bend}, ${destination.x} ${destination.y}`;
};

const getBandStyle = (band: RiskBand) => ({
  borderColor: `rgb(${bandConfig[band].rgb} / 0.55)`,
  boxShadow: `0 0 0 1px rgb(${bandConfig[band].rgb} / 0.20), 0 0 30px rgb(${bandConfig[band].rgb} / 0.14)`,
});

export default function RiskHeatmapPage() {
  const [ports, setPorts] = useState(initialPorts);
  const [corridors, setCorridors] = useState(initialCorridors);
  const [focusBand, setFocusBand] = useState<FocusBand>('all');
  const [selectedPortId, setSelectedPortId] = useState(initialPorts[0].id);
  const [lastUpdated, setLastUpdated] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPorts(prev =>
        prev.map(port => {
          const drift = Math.round(Math.random() * 10 - 4);
          return {
            ...port,
            score: clamp(port.score + drift, 18, 98),
            congestion: clamp(port.congestion + drift * 1.1, 12, 99),
            delayHours: clamp(port.delayHours + drift * 0.12, 1.2, 12.8),
            exposure: Math.max(25000, Math.round(port.exposure + drift * 7000)),
            trend: drift > 2 ? 'rising' : drift < -1 ? 'cooling' : 'steady',
          };
        }),
      );

      setCorridors(prev =>
        prev.map(route => {
          const drift = Math.round(Math.random() * 8 - 3);
          return {
            ...route,
            score: clamp(route.score + drift, 20, 98),
            congestion: clamp(route.congestion + drift * 0.9, 10, 99),
            delayHours: clamp(route.delayHours + drift * 0.1, 0.8, 13.5),
            exposure: Math.max(18000, Math.round(route.exposure + drift * 8500)),
          };
        }),
      );

      setLastUpdated(new Date());
    }, 4500);

    return () => window.clearInterval(timer);
  }, []);

  const portLookup = useMemo(
    () => new Map(ports.map(port => [port.id, port] as const)),
    [ports],
  );

  const selectedPort = portLookup.get(selectedPortId) ?? ports[0];
  const selectedBand = bandFromScore(selectedPort.score);

  const regionSummaries = useMemo(() => {
    const grouped = new Map<string, PortHotspot[]>();
    ports.forEach(port => {
      const bucket = grouped.get(port.region) ?? [];
      bucket.push(port);
      grouped.set(port.region, bucket);
    });

    return [...grouped.entries()]
      .map(([region, regionPorts]) => {
        const avgScore = Math.round(regionPorts.reduce((sum, port) => sum + port.score, 0) / regionPorts.length);
        const avgDelay = regionPorts.reduce((sum, port) => sum + port.delayHours, 0) / regionPorts.length;
        const exposure = regionPorts.reduce((sum, port) => sum + port.exposure, 0);
        const topDriver = [...regionPorts].sort((a, b) => b.score - a.score)[0]?.driver ?? 'Unknown';
        return { region, portCount: regionPorts.length, avgScore, avgDelay, exposure, topDriver, band: bandFromScore(avgScore) } satisfies RegionSummary;
      })
      .sort((a, b) => b.avgScore - a.avgScore);
  }, [ports]);

  const signals = useMemo<SignalItem[]>(() => {
    const items: SignalItem[] = [
      ...ports.map(port => ({
        kind: 'port' as const,
        label: port.name,
        sublabel: port.region,
        detail: `${port.driver} | Delay ${formatHours(port.delayHours)}`,
        score: port.score,
        band: bandFromScore(port.score),
      })),
      ...corridors.map(route => ({
        kind: 'lane' as const,
        label: route.name,
        sublabel: `${portLookup.get(route.origin)?.name ?? route.origin} -> ${portLookup.get(route.destination)?.name ?? route.destination}`,
        detail: `${route.driver} | Exposure ${formatCurrency(route.exposure)}`,
        score: route.score,
        band: bandFromScore(route.score),
      })),
    ];

    return items
      .filter(item => focusBand === 'all' || item.band === focusBand)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [corridors, focusBand, portLookup, ports]);

  const summary = useMemo(() => {
    const totalExposure = ports.reduce((sum, port) => sum + port.exposure, 0) + corridors.reduce((sum, route) => sum + route.exposure, 0);
    const criticalPorts = ports.filter(port => bandFromScore(port.score) === 'critical').length;
    const criticalCorridors = corridors.filter(route => bandFromScore(route.score) === 'critical').length;
    const averageDelay = ports.reduce((sum, port) => sum + port.delayHours, 0) / ports.length;
    const avgRisk = Math.round(ports.reduce((sum, port) => sum + port.score, 0) / ports.length);
    return { totalExposure, criticalPorts, criticalCorridors, averageDelay, avgRisk };
  }, [corridors, ports]);

  const exportHeatmap = () => {
    const rows: string[][] = [
      ['Live Risk Heatmap Export'],
      ['Focus band', focusBand],
      ['Last updated', formatUpdatedAt(lastUpdated)],
      [],
      ['Port Hotspots'],
      ['Port', 'Region', 'Risk Score', 'Congestion %', 'Delay Hours', 'Exposure', 'Trend', 'Driver'],
      ...ports.map(port => [port.name, port.region, String(port.score), String(port.congestion), formatHours(port.delayHours), formatCurrency(port.exposure), port.trend, port.driver]),
      [],
      ['Corridors'],
      ['Lane', 'Origin', 'Destination', 'Risk Score', 'Congestion %', 'Delay Hours', 'Exposure', 'Driver'],
      ...corridors.map(route => [
        route.name,
        portLookup.get(route.origin)?.name ?? route.origin,
        portLookup.get(route.destination)?.name ?? route.destination,
        String(route.score),
        String(route.congestion),
        formatHours(route.delayHours),
        formatCurrency(route.exposure),
        route.driver,
      ]),
      [],
      ['Region Summary'],
      ['Region', 'Ports', 'Avg Risk', 'Avg Delay', 'Exposure', 'Top Driver'],
      ...regionSummaries.map(region => [region.region, String(region.portCount), String(region.avgScore), formatHours(region.avgDelay), formatCurrency(region.exposure), region.topDriver]),
    ];

    downloadCsv('live-risk-heatmap.csv', rows);
  };

  const visiblePortCount = focusBand === 'all' ? ports.length : ports.filter(port => bandFromScore(port.score) === focusBand).length;
  const filteredLabel = focusBand === 'all' ? 'All risk levels' : `${bandConfig[focusBand].label} focus`;

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 text-white shadow-xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,197,94,0.16),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(249,115,22,0.18),transparent_30%),radial-gradient(circle_at_center,rgba(14,165,233,0.10),transparent_30%)]" />
        <CardHeader className="relative gap-5 space-y-0">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <Badge variant="outline" className="w-fit border-white/20 bg-white/10 text-white">
                Live Risk Heatmap
              </Badge>
              <div className="space-y-2">
                <CardTitle className="text-3xl font-bold tracking-tight md:text-4xl">
                  Ports, regions, and lanes under live watch
                </CardTitle>
                <CardDescription className="max-w-2xl text-slate-200">
                  Color intensity reflects delay risk, demurrage exposure, and congestion across your active network.
                </CardDescription>
              </div>
            </div>
            <Button onClick={exportHeatmap} className="bg-white text-slate-950 hover:bg-slate-100">
              <Download className="h-4 w-4" />
              Export Heatmap
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-[11px] uppercase tracking-[0.22em] text-slate-300">Ports tracked</p>
              <p className="mt-2 text-2xl font-semibold text-white">{ports.length}</p>
              <p className="text-xs text-slate-300">Across five operating regions</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-[11px] uppercase tracking-[0.22em] text-slate-300">Critical hotspots</p>
              <p className="mt-2 text-2xl font-semibold text-white">{summary.criticalPorts}</p>
              <p className="text-xs text-slate-300">Ports above the critical threshold</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-[11px] uppercase tracking-[0.22em] text-slate-300">Average delay</p>
              <p className="mt-2 text-2xl font-semibold text-white">{formatHours(summary.averageDelay)}</p>
              <p className="text-xs text-slate-300">Rolling average across live ports</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-[11px] uppercase tracking-[0.22em] text-slate-300">Exposure</p>
              <p className="mt-2 text-2xl font-semibold text-white">{formatCurrency(summary.totalExposure)}</p>
              <p className="text-xs text-slate-300">Combined lane and port risk</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {filters.map(filter => {
              const active = focusBand === filter.value;
              return (
                <Button
                  key={filter.value}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setFocusBand(filter.value)}
                  className={cn(
                    'border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white',
                    active && 'bg-white text-slate-950 hover:bg-slate-100 hover:text-slate-950',
                  )}
                >
                  {filter.label}
                </Button>
              );
            })}
            <span className="ml-auto text-xs text-slate-300">
              {filteredLabel} | {visiblePortCount} ports in focus | Updated {formatUpdatedAt(lastUpdated)}
            </span>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_360px]">
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Global Port Heatmap</CardTitle>
              <CardDescription>Click a port node to inspect live drivers and congestion.</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.values(bandConfig).map(band => (
                <Badge key={band.label} variant="outline" className={cn('text-xs', band.badgeClass)}>
                  {band.label}
                </Badge>
              ))}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="relative min-h-[620px] overflow-hidden bg-slate-950">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_24%,rgba(148,163,184,0.08),transparent_18%),radial-gradient(circle_at_84%_26%,rgba(14,165,233,0.18),transparent_18%),radial-gradient(circle_at_52%_72%,rgba(244,63,94,0.12),transparent_22%)]" />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full">
                <defs>
                  <filter id="laneGlow">
                    <feGaussianBlur stdDeviation="1.8" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <g opacity="0.18">
                  {Array.from({ length: 11 }).map((_, index) => (
                    <line key={`h-${index}`} x1="0" y1={index * 10} x2="100" y2={index * 10} stroke="rgb(148 163 184 / 0.25)" strokeWidth="0.2" />
                  ))}
                  {Array.from({ length: 11 }).map((_, index) => (
                    <line key={`v-${index}`} x1={index * 10} y1="0" x2={index * 10} y2="100" stroke="rgb(148 163 184 / 0.25)" strokeWidth="0.2" />
                  ))}
                </g>
                {corridors.map(route => {
                  const origin = portLookup.get(route.origin);
                  const destination = portLookup.get(route.destination);
                  if (!origin || !destination) return null;
                  const band = bandFromScore(route.score);
                  const visible = focusBand === 'all' || band === focusBand;
                  return (
                    <path
                      key={route.id}
                      d={getCurvePath(origin, destination)}
                      fill="none"
                      stroke={`rgb(${bandConfig[band].rgb} / ${visible ? 0.92 : 0.26})`}
                      strokeWidth={band === 'critical' ? 1.9 : band === 'high' ? 1.5 : 1.15}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      filter="url(#laneGlow)"
                      strokeDasharray={band === 'critical' ? '0' : band === 'high' ? '1.4 0.8' : '0.9 0.7'}
                    />
                  );
                })}
                {mapLabels.map(label => (
                  <text key={label.label} x={label.x} y={label.y} textAnchor="middle" className="fill-white/30 text-[3px] uppercase tracking-[0.35em]">
                    {label.label}
                  </text>
                ))}
              </svg>

              <div className="absolute inset-0">
                {ports.map(port => {
                  const band = bandFromScore(port.score);
                  const isFocused = focusBand === 'all' || band === focusBand;
                  const isSelected = selectedPortId === port.id;

                  return (
                    <button
                      key={port.id}
                      type="button"
                      onClick={() => setSelectedPortId(port.id)}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 text-left"
                      style={{ left: `${port.x}%`, top: `${port.y}%` }}
                    >
                      <div
                        className={cn(
                          'relative w-40 rounded-2xl border bg-slate-950/88 p-3 text-white backdrop-blur-md transition-all duration-200',
                          isFocused ? 'opacity-100' : 'opacity-35',
                          isSelected && 'scale-[1.03]',
                        )}
                        style={getBandStyle(band)}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold">{port.name}</p>
                            <p className="text-[11px] text-slate-300">{port.region}</p>
                          </div>
                          <Badge variant="outline" className={cn('text-[10px]', bandConfig[band].badgeClass)}>
                            {port.score}
                          </Badge>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: `rgb(${bandConfig[band].rgb} / 1)` }} />
                          <span className="truncate text-[11px] text-slate-300">{port.driver}</span>
                        </div>
                        <div className="mt-3 grid grid-cols-3 gap-2 text-[10px] text-slate-300">
                          <span>{formatHours(port.delayHours)}</span>
                          <span>{port.congestion}%</span>
                          <span>{formatCurrency(port.exposure)}</span>
                        </div>
                      </div>
                      <span
                        className={cn('absolute inset-0 -z-10 rounded-full blur-2xl transition-opacity duration-200', isSelected ? 'opacity-100' : 'opacity-70')}
                        style={{ backgroundColor: `rgb(${bandConfig[band].rgb} / 0.22)` }}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="absolute bottom-4 left-4 rounded-2xl border border-white/10 bg-slate-900/85 px-4 py-3 text-xs text-slate-200 backdrop-blur">
                <div className="flex items-center gap-2 text-slate-100">
                  <Radar className="h-4 w-4" />
                  <span>Live signal stream</span>
                </div>
                <p className="mt-1 max-w-xs text-slate-300">
                  High-risk corridors glow brighter as delay, congestion, and demurrage exposure move in real time.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPinned className="h-4 w-4 text-primary" />
                Selected Port
              </CardTitle>
              <CardDescription>Live details for the currently selected hotspot.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xl font-semibold">{selectedPort.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedPort.region}</p>
                </div>
                <Badge variant="outline" className={cn('text-xs', bandConfig[selectedBand].badgeClass)}>
                  {bandConfig[selectedBand].label}
                </Badge>
              </div>
              <div className="rounded-2xl border bg-muted/40 p-3">
                <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Current signal</p>
                <p className={cn('mt-1 text-lg font-semibold', bandConfig[selectedBand].textClass)}>{selectedPort.score}/100 risk</p>
                <p className="text-sm text-muted-foreground">{selectedPort.driver}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border bg-card p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Delay</p>
                  <p className="mt-1 text-lg font-semibold">{formatHours(selectedPort.delayHours)}</p>
                </div>
                <div className="rounded-xl border bg-card p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Congestion</p>
                  <p className="mt-1 text-lg font-semibold">{selectedPort.congestion}%</p>
                </div>
                <div className="rounded-xl border bg-card p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Exposure</p>
                  <p className="mt-1 text-lg font-semibold">{formatCurrency(selectedPort.exposure)}</p>
                </div>
                <div className="rounded-xl border bg-card p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Trend</p>
                  <p className="mt-1 text-lg font-semibold capitalize">{selectedPort.trend}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Wind className="h-4 w-4 text-warning" />
                Live Risk Feed
              </CardTitle>
              <CardDescription>Highest-priority signals within the current focus band.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {signals.map(signal => (
                <div key={`${signal.kind}-${signal.label}`} className="flex items-start gap-3 rounded-xl border bg-muted/40 p-3">
                  <div
                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                    style={{
                      borderColor: `rgb(${bandConfig[signal.band].rgb} / 0.30)`,
                      backgroundColor: `rgb(${bandConfig[signal.band].rgb} / 0.12)`,
                    }}
                  >
                    {signal.kind === 'port' ? <MapPinned className="h-4 w-4" style={{ color: `rgb(${bandConfig[signal.band].rgb} / 1)` }} /> : <Route className="h-4 w-4" style={{ color: `rgb(${bandConfig[signal.band].rgb} / 1)` }} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium">{signal.label}</p>
                      <Badge variant="outline" className={cn('text-[10px]', bandConfig[signal.band].badgeClass)}>
                        {signal.score}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{signal.sublabel}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{signal.detail}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Regional Exposure</CardTitle>
              <CardDescription>Average risk and cost pressure by region.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {regionSummaries.map(region => (
                <div key={region.region} className="space-y-2 rounded-xl border bg-muted/30 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">{region.region}</p>
                      <p className="text-xs text-muted-foreground">
                        {region.portCount} ports, {formatHours(region.avgDelay)} avg delay
                      </p>
                    </div>
                    <Badge variant="outline" className={cn('text-[10px]', bandConfig[region.band].badgeClass)}>
                      {bandConfig[region.band].label}
                    </Badge>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${region.avgScore}%`,
                        backgroundColor: `rgb(${bandConfig[region.band].rgb} / 0.92)`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{formatCurrency(region.exposure)}</span>
                    <span>{region.topDriver}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Ship className="h-4 w-4 text-primary" />
            Lane Network
          </CardTitle>
          <CardDescription>Corridor-level risk with a focus on delay, congestion, and exposure.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {corridors.map(route => {
            const origin = portLookup.get(route.origin);
            const destination = portLookup.get(route.destination);
            const band = bandFromScore(route.score);
            const visible = focusBand === 'all' || band === focusBand;

            return (
              <div
                key={route.id}
                className={cn('rounded-3xl border bg-card p-4 shadow-sm transition-opacity', visible ? 'opacity-100' : 'opacity-40')}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Route className="h-4 w-4 text-primary" />
                      <h4 className="font-semibold">{route.name}</h4>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {origin?.name ?? route.origin}{" -> "}{destination?.name ?? route.destination}
                    </p>
                  </div>
                  <Badge variant="outline" className={cn('text-xs', bandConfig[band].badgeClass)}>
                    {bandConfig[band].label}
                  </Badge>
                </div>

                <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_160px]">
                  <div>
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                      <span>Origin</span>
                      <span>Destination</span>
                    </div>
                    <div className="mt-2 h-3 overflow-hidden rounded-full bg-muted/70">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${route.score}%`,
                          background: `linear-gradient(90deg, rgb(${bandConfig[band].rgb} / 0.95), rgb(${bandConfig[band].rgb} / 0.35))`,
                        }}
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                      <span>Delay {formatHours(route.delayHours)}</span>
                      <span>Congestion {route.congestion}%</span>
                      <span>Exposure {formatCurrency(route.exposure)}</span>
                    </div>
                    <p className="mt-3 text-sm text-foreground">{route.driver}</p>
                  </div>

                  <div className="rounded-2xl border bg-muted/40 p-4 text-center">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Risk Score</p>
                    <p className={cn('mt-2 text-3xl font-bold', bandConfig[band].textClass)}>{route.score}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Live corridor scan</p>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
