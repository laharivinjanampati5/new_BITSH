import { useCallback, useState } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
  Handle,
  Position,
  type Node,
  type Edge,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, X } from 'lucide-react';

const nodeColors: Record<string, string> = {
  shipment: '#0e7490',
  container: '#1d4ed8',
  location: '#059669',
  event: '#7c3aed',
  exception: '#dc2626',
  recommendation: '#f59e0b',
  task: '#6366f1',
  stakeholder: '#ec4899',
  transport: '#14b8a6',
};

function CustomNode({ data }: NodeProps) {
  const color = nodeColors[data.nodeType as string] || '#6b7280';
  return (
    <div className="relative">
      <Handle type="target" position={Position.Top} className="!w-2 !h-2" />
      <div
        className="rounded-lg border-2 px-3 py-2 min-w-[140px] text-center shadow-md bg-card"
        style={{ borderColor: color }}
      >
        <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color }}>{data.nodeType as string}</div>
        <div className="text-xs font-medium mt-0.5 text-foreground">{data.label as string}</div>
        {data.detail && <div className="text-[10px] text-muted-foreground mt-0.5">{data.detail as string}</div>}
      </div>
      <Handle type="source" position={Position.Bottom} className="!w-2 !h-2" />
    </div>
  );
}

const nodeTypes = { custom: CustomNode };

const initialNodes: Node[] = [
  { id: 'ship1', type: 'custom', position: { x: 400, y: 0 }, data: { label: 'DPW-987654', nodeType: 'shipment', detail: 'Platinum • Jebel Ali → Rotterdam' } },
  { id: 'cont1', type: 'custom', position: { x: 200, y: 120 }, data: { label: 'MEDU1234567', nodeType: 'container', detail: '40ft HC Dry' } },
  { id: 'cont2', type: 'custom', position: { x: 600, y: 120 }, data: { label: 'MEDU1234568', nodeType: 'container', detail: '20ft Reefer' } },
  { id: 'loc1', type: 'custom', position: { x: 50, y: 250 }, data: { label: 'Jebel Ali Terminal', nodeType: 'location', detail: 'Dubai, UAE' } },
  { id: 'loc2', type: 'custom', position: { x: 750, y: 250 }, data: { label: 'Rotterdam ECT', nodeType: 'location', detail: 'Netherlands' } },
  { id: 'tl1', type: 'custom', position: { x: 400, y: 250 }, data: { label: 'Vessel Leg: MSC Anna', nodeType: 'transport', detail: 'ETA Apr 8' } },
  { id: 'evt1', type: 'custom', position: { x: 100, y: 380 }, data: { label: 'Gate In', nodeType: 'event', detail: 'Apr 2, 06:00' } },
  { id: 'evt2', type: 'custom', position: { x: 350, y: 380 }, data: { label: 'Customs Scan', nodeType: 'event', detail: 'Apr 2, 14:30' } },
  { id: 'exc1', type: 'custom', position: { x: 350, y: 500 }, data: { label: 'Customs Hold', nodeType: 'exception', detail: 'Score: 98 • CRITICAL' } },
  { id: 'rec1', type: 'custom', position: { x: 150, y: 620 }, data: { label: 'Reroute via alt carrier', nodeType: 'recommendation', detail: '92% confidence' } },
  { id: 'rec2', type: 'custom', position: { x: 550, y: 620 }, data: { label: 'Expedite current route', nodeType: 'recommendation', detail: '78% confidence' } },
  { id: 'task1', type: 'custom', position: { x: 150, y: 740 }, data: { label: 'Book MSC alt vessel', nodeType: 'task', detail: 'Due: 10:30 AM' } },
  { id: 'stkh1', type: 'custom', position: { x: 600, y: 500 }, data: { label: 'Ahmed K.', nodeType: 'stakeholder', detail: 'Ops Manager • Jebel Ali' } },
  { id: 'stkh2', type: 'custom', position: { x: 550, y: 740 }, data: { label: 'Sarah M.', nodeType: 'stakeholder', detail: 'Terminal Planner' } },
];

const initialEdges: Edge[] = [
  { id: 'e1', source: 'ship1', target: 'cont1', label: 'contains', animated: true },
  { id: 'e2', source: 'ship1', target: 'cont2', label: 'contains', animated: true },
  { id: 'e3', source: 'cont1', target: 'loc1', label: 'origin' },
  { id: 'e4', source: 'ship1', target: 'tl1', label: 'transportLeg' },
  { id: 'e5', source: 'tl1', target: 'loc2', label: 'destination' },
  { id: 'e6', source: 'cont1', target: 'evt1', label: 'hasEvent' },
  { id: 'e7', source: 'cont1', target: 'evt2', label: 'hasEvent' },
  { id: 'e8', source: 'evt2', target: 'exc1', label: 'triggersException', style: { stroke: '#dc2626' }, animated: true },
  { id: 'e9', source: 'exc1', target: 'rec1', label: 'recommendsAction', style: { stroke: '#f59e0b' } },
  { id: 'e10', source: 'exc1', target: 'rec2', label: 'recommendsAction', style: { stroke: '#f59e0b' } },
  { id: 'e11', source: 'rec1', target: 'task1', label: 'createsTask' },
  { id: 'e12', source: 'exc1', target: 'stkh1', label: 'assignedTo', style: { stroke: '#ec4899' } },
  { id: 'e13', source: 'task1', target: 'stkh1', label: 'assignedTo' },
  { id: 'e14', source: 'rec2', target: 'stkh2', label: 'assignedTo' },
  { id: 'e15', source: 'exc1', target: 'ship1', label: 'affectsCost', style: { strokeDasharray: '5 5' } },
];

export default function KnowledgeGraphPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [search, setSearch] = useState('');
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  const onNodeClick = useCallback((_: any, node: Node) => setSelectedNode(node), []);

  const filteredNodes = search
    ? nodes.map(n => ({
        ...n,
        style: {
          ...n.style,
          opacity: (n.data.label as string).toLowerCase().includes(search.toLowerCase()) ||
                   (n.data.nodeType as string).toLowerCase().includes(search.toLowerCase()) ? 1 : 0.2,
        },
      }))
    : nodes;

  return (
    <div className="space-y-4 h-full">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-xl font-bold">Knowledge Graph</h2>
        <div className="flex gap-2 items-center">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search nodes..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8 w-[200px]" />
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(nodeColors).map(([type, color]) => (
          <Badge key={type} variant="outline" className="text-xs capitalize" style={{ borderColor: color, color }}>
            {type}
          </Badge>
        ))}
      </div>

      <div className="flex gap-4 h-[calc(100vh-240px)]">
        {/* Graph */}
        <div className="flex-1 rounded-lg border bg-card overflow-hidden">
          <ReactFlow
            nodes={search ? filteredNodes : nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            minZoom={0.3}
            maxZoom={2}
          >
            <Controls />
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
          </ReactFlow>
        </div>

        {/* Detail Panel */}
        {selectedNode && (
          <Card className="w-72 shrink-0 animate-slide-in">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">{selectedNode.data.label as string}</CardTitle>
              <button onClick={() => setSelectedNode(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </CardHeader>
            <CardContent className="space-y-3">
              <Badge style={{ backgroundColor: nodeColors[selectedNode.data.nodeType as string], color: 'white' }} className="capitalize text-xs">
                {selectedNode.data.nodeType as string}
              </Badge>
              {selectedNode.data.detail && <p className="text-sm text-muted-foreground">{selectedNode.data.detail as string}</p>}
              <div className="border-t pt-2">
                <p className="text-xs font-medium mb-1">Connections</p>
                <div className="space-y-1">
                  {edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id).map(e => {
                    const otherId = e.source === selectedNode.id ? e.target : e.source;
                    const otherNode = nodes.find(n => n.id === otherId);
                    return (
                      <button key={e.id} className="text-xs flex items-center gap-1 text-info hover:underline" onClick={() => { const n = nodes.find(n => n.id === otherId); if (n) setSelectedNode(n); }}>
                        <span className="text-muted-foreground">{e.label as string}:</span> {otherNode?.data.label as string}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
