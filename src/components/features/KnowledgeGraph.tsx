'use client';

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as d3 from 'd3';
import Link from 'next/link';
import { useStore } from '@/store';
import type {
  ResearchPaper,
  Algorithm,
  Dataset,
  Metric,
  ImplementationPlan,
  Experiment,
} from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

type NodeType =
  | 'paper'
  | 'algorithm'
  | 'dataset'
  | 'metric'
  | 'implementation'
  | 'experiment';

interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  type: NodeType;
  label: string;
  data: ResearchPaper | Algorithm | Dataset | Metric | ImplementationPlan | Experiment;
}

interface GraphEdge extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
  relationship: string;
}

interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const NODE_COLORS: Record<NodeType, string> = {
  paper: '#3D6B4F',
  algorithm: '#C0472A',
  dataset: '#1A1814',
  metric: '#8FA896',
  implementation: '#5C5750',
  experiment: '#3D6B4F',
};

const TYPE_LABELS: Record<NodeType, string> = {
  paper: 'Papers',
  algorithm: 'Algorithms',
  dataset: 'Datasets',
  metric: 'Metrics',
  implementation: 'Implementations',
  experiment: 'Experiments',
};

const IVORY = '#F7F4EE';
const SAND = '#DDD5C8';

// ─── Build graph data ─────────────────────────────────────────────────────────

function buildGraph(
  papers: ResearchPaper[],
  plans: ImplementationPlan[],
  experiments: Experiment[]
): GraphData {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const seen = new Set<string>();

  function addNode(node: GraphNode) {
    if (!seen.has(node.id)) {
      seen.add(node.id);
      nodes.push(node);
    }
  }

  papers.forEach((paper) => {
    addNode({ id: paper.id, type: 'paper', label: paper.title, data: paper });

    paper.algorithms.forEach((algo) => {
      addNode({ id: algo.id, type: 'algorithm', label: algo.name, data: algo });
      edges.push({ source: paper.id, target: algo.id, relationship: 'uses algorithm' });
    });

    paper.datasets.forEach((ds) => {
      addNode({ id: ds.id, type: 'dataset', label: ds.name, data: ds });
      edges.push({ source: paper.id, target: ds.id, relationship: 'evaluates on dataset' });
    });

    paper.metrics.forEach((m) => {
      addNode({ id: m.id, type: 'metric', label: m.name, data: m });
      edges.push({ source: paper.id, target: m.id, relationship: 'reports metric' });
    });
  });

  plans.forEach((plan) => {
    addNode({ id: plan.id, type: 'implementation', label: plan.title, data: plan });
    edges.push({ source: plan.id, target: plan.paperId, relationship: 'implements paper' });

    const paper = papers.find((p) => p.id === plan.paperId);
    paper?.algorithms.forEach((algo) => {
      edges.push({ source: plan.id, target: algo.id, relationship: 'reproduces algorithm' });
    });
  });

  experiments.forEach((exp) => {
    addNode({ id: exp.id, type: 'experiment', label: exp.name, data: exp });
    const plan = plans.find((p) => p.paperId === exp.paperId);
    if (plan) {
      edges.push({ source: exp.id, target: plan.id, relationship: 'evaluates implementation' });
    } else {
      edges.push({ source: exp.id, target: exp.paperId, relationship: 'reproduces paper' });
    }
  });

  return { nodes, edges };
}

// ─── Node shape rendering ─────────────────────────────────────────────────────

function hexPoints(r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    pts.push(`${(r * Math.cos(angle)).toFixed(2)},${(r * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(' ');
}

function appendShape(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  g: d3.Selection<SVGGElement, GraphNode, any, any>,
  type: NodeType
) {
  const color = NODE_COLORS[type];
  const stroke = IVORY;
  switch (type) {
    case 'paper':
      g.append('circle').attr('r', 22).attr('fill', color).attr('stroke', stroke).attr('stroke-width', 2);
      break;
    case 'algorithm':
      g.append('rect')
        .attr('x', -16).attr('y', -16).attr('width', 32).attr('height', 32)
        .attr('transform', 'rotate(45)')
        .attr('fill', color).attr('stroke', stroke).attr('stroke-width', 2);
      break;
    case 'dataset':
      g.append('rect')
        .attr('x', -15).attr('y', -15).attr('width', 30).attr('height', 30)
        .attr('fill', color).attr('fill-opacity', 0.85)
        .attr('stroke', stroke).attr('stroke-width', 2);
      break;
    case 'metric':
      g.append('polygon')
        .attr('points', '0,-20 18,12 -18,12')
        .attr('fill', color).attr('stroke', stroke).attr('stroke-width', 2);
      break;
    case 'implementation':
      g.append('polygon')
        .attr('points', hexPoints(20))
        .attr('fill', color).attr('stroke', stroke).attr('stroke-width', 2);
      break;
    case 'experiment':
      g.append('polygon')
        .attr('points', hexPoints(20))
        .attr('fill', '#C8D9CE').attr('stroke', color).attr('stroke-width', 2.5);
      break;
  }
}

function shapeForLegend(type: NodeType): React.ReactNode {
  const color = NODE_COLORS[type];
  switch (type) {
    case 'paper':
      return <circle cx="8" cy="8" r="7" fill={color} />;
    case 'algorithm':
      return <rect x="1" y="1" width="14" height="14" transform="rotate(45 8 8)" fill={color} />;
    case 'dataset':
      return <rect x="1.5" y="1.5" width="13" height="13" fill={color} fillOpacity={0.85} />;
    case 'metric':
      return <polygon points="8,1 15,15 1,15" fill={color} />;
    case 'implementation':
      return <polygon points={hexPoints(8).split(' ').map((p) => p.split(',').map(Number).map((v) => v + 8).join(',')).join(' ')} fill={color} />;
    case 'experiment':
      return (
        <polygon
          points={hexPoints(7).split(' ').map((p) => p.split(',').map(Number).map((v) => v + 8).join(',')).join(' ')}
          fill="#C8D9CE"
          stroke={color}
          strokeWidth={2}
        />
      );
  }
}

// ─── Inspector ───────────────────────────────────────────────────────────────

interface NeighbourInfo {
  id: string;
  label: string;
  type: NodeType;
  relationship: string;
  direction: 'out' | 'in';
}

function nodeDetailHref(node: GraphNode): { href: string; label: string } | null {
  switch (node.type) {
    case 'paper': {
      const p = node.data as ResearchPaper;
      return { href: `/workspace/papers/${p.id}`, label: 'Open paper →' };
    }
    case 'algorithm':
      return { href: '/workspace/algorithms', label: 'View algorithm catalogue →' };
    case 'dataset':
      return { href: '/workspace/datasets', label: 'View dataset explorer →' };
    case 'metric':
      return { href: '/workspace/metrics', label: 'View metrics comparison →' };
    case 'implementation': {
      const plan = node.data as ImplementationPlan;
      return { href: `/workspace/implementation/${plan.id}`, label: 'Open implementation lab →' };
    }
    case 'experiment': {
      const exp = node.data as Experiment;
      return { href: `/workspace/experiments/${exp.id}`, label: 'Open experiment studio →' };
    }
  }
}

function nodeDescription(node: GraphNode): string {
  switch (node.type) {
    case 'paper': {
      const p = node.data as ResearchPaper;
      return p.abstract;
    }
    case 'algorithm': {
      const a = node.data as Algorithm;
      return a.description;
    }
    case 'dataset': {
      const d = node.data as Dataset;
      return d.description || d.size;
    }
    case 'metric': {
      const m = node.data as Metric;
      return `Reported value ${m.value}${m.unit}${m.isDemo ? ' (demo data)' : ' (paper-reported)'}.`;
    }
    case 'implementation': {
      const plan = node.data as ImplementationPlan;
      const done = plan.steps.filter((s) => s.completed).length;
      return `${plan.steps.length} steps (${done} completed). Dependencies: ${
        plan.dependencies.length > 0 ? plan.dependencies.join(', ') : 'none declared'
      }.`;
    }
    case 'experiment': {
      const exp = node.data as Experiment;
      return `${exp.reportedMetrics.length} reported metrics · ${exp.reproducedMetrics.length} reproduced metrics · seed ${exp.config.seed}.`;
    }
  }
}

function InspectorPanel({
  node,
  neighbours,
  stats,
  onClose,
}: {
  node: GraphNode | null;
  neighbours: NeighbourInfo[];
  stats: Record<NodeType, number>;
  onClose: () => void;
}) {
  // ── Idle state: introduction + legend + statistics ───────────────────────
  if (!node) {
    const legendTypes: NodeType[] = [
      'paper',
      'algorithm',
      'dataset',
      'metric',
      'implementation',
      'experiment',
    ];
    return (
      <div className="p-5 flex flex-col gap-6 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <h2 className="font-serif font-semibold text-lg leading-snug" style={{ color: 'var(--color-ink)' }}>
            Knowledge Graph
          </h2>
          <p className="font-sans text-xs leading-relaxed" style={{ color: 'var(--color-graphite)' }}>
            A living map of your research workspace. Click any node to inspect it, drag nodes to
            rearrange, scroll to zoom, and use the toolbar to fit or reset the layout.
          </p>
        </div>

        <div>
          <p
            className="font-mono text-[10px] tracking-widest uppercase mb-2"
            style={{ color: 'var(--color-warm-grey)' }}
          >
            Legend
          </p>
          <ul className="flex flex-col gap-2">
            {legendTypes.map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  {shapeForLegend(t)}
                </svg>
                <span className="font-sans text-xs" style={{ color: 'var(--color-graphite)' }}>
                  {TYPE_LABELS[t]}
                </span>
                <span className="font-mono text-[10px] ml-auto" style={{ color: 'var(--color-warm-grey)' }}>
                  {stats[t]}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p
            className="font-mono text-[10px] tracking-widest uppercase mb-2"
            style={{ color: 'var(--color-warm-grey)' }}
          >
            Graph statistics
          </p>
          <div className="grid grid-cols-2 gap-2">
            <div className="border rounded-sm px-3 py-2" style={{ borderColor: 'var(--color-sand)' }}>
              <p className="font-mono text-sm" style={{ color: 'var(--color-green)' }}>
                {stats.paper + stats.algorithm + stats.dataset + stats.metric + stats.implementation + stats.experiment}
              </p>
              <p className="font-sans text-[9px] uppercase tracking-wide" style={{ color: 'var(--color-graphite)' }}>
                Total nodes
              </p>
            </div>
            <div className="border rounded-sm px-3 py-2" style={{ borderColor: 'var(--color-sand)' }}>
              <p className="font-mono text-sm" style={{ color: 'var(--color-green)' }}>
                {stats.paper}
              </p>
              <p className="font-sans text-[9px] uppercase tracking-wide" style={{ color: 'var(--color-graphite)' }}>
                Papers mapped
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Selected state ────────────────────────────────────────────────────────
  const color = NODE_COLORS[node.type];
  const nav = nodeDetailHref(node);

  return (
    <div className="p-5 flex flex-col gap-5 overflow-y-auto">
      <div className="flex items-center justify-between">
        <span
          className="font-mono text-[10px] tracking-widest uppercase px-2 py-0.5 rounded"
          style={{ color, backgroundColor: `${color}1a` }}
        >
          {node.type}
        </span>
        <button
          onClick={onClose}
          className="font-mono text-xs"
          style={{ color: 'var(--color-warm-grey)' }}
          aria-label="Close inspector"
        >
          ✕
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="font-serif font-bold text-base leading-snug" style={{ color: 'var(--color-ink)' }}>
          {node.label}
        </h2>
        <p className="font-sans text-xs leading-relaxed" style={{ color: 'var(--color-graphite)' }}>
          {nodeDescription(node)}
        </p>
      </div>

      {node.type === 'paper' && (
        <div className="flex flex-col gap-1 border-l-2 pl-3" style={{ borderColor: 'var(--color-sand)' }}>
          <span className="font-mono text-[10px]" style={{ color: 'var(--color-graphite)' }}>
            Year: {(node.data as ResearchPaper).year}
          </span>
          <span className="font-mono text-[10px]" style={{ color: 'var(--color-graphite)' }}>
            Authors: {(node.data as ResearchPaper).authors.join(', ') || '—'}
          </span>
        </div>
      )}

      {node.type === 'metric' && (
        <p className="font-mono text-2xl font-medium" style={{ color: 'var(--color-green)' }}>
          {(node.data as Metric).value}
          <span className="text-xs font-normal ml-1">{(node.data as Metric).unit}</span>
        </p>
      )}

      <div>
        <p
          className="font-mono text-[10px] tracking-widest uppercase mb-2"
          style={{ color: 'var(--color-warm-grey)' }}
        >
          Connected nodes ({neighbours.length})
        </p>
        {neighbours.length === 0 ? (
          <p className="font-sans text-xs" style={{ color: 'var(--color-graphite)' }}>
            No direct relationships recorded for this node.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {neighbours.slice(0, 10).map((n) => (
              <li key={`${n.direction}-${n.id}-${n.relationship}`} className="flex flex-col gap-0.5">
                <span className="font-sans text-xs leading-snug" style={{ color: 'var(--color-ink)' }}>
                  {n.label}
                </span>
                <span className="font-mono text-[9px]" style={{ color: 'var(--color-sage)' }}>
                  {n.direction === 'out' ? '→' : '←'} {n.relationship} · {n.type}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {nav && (
        <Link
          href={nav.href}
          className="font-sans text-xs font-medium underline underline-offset-2 mt-auto"
          style={{ color: 'var(--color-green)' }}
        >
          {nav.label}
        </Link>
      )}
    </div>
  );
}

// ─── Tooltip ──────────────────────────────────────────────────────────────────

interface TooltipState {
  x: number;
  y: number;
  label: string;
  type: NodeType;
}

// ─── Component ────────────────────────────────────────────────────────────────

interface KnowledgeGraphProps {
  className?: string;
}

export function KnowledgeGraph({ className = '' }: KnowledgeGraphProps) {
  const papers = useStore((s) => s.papers);
  const plans = useStore((s) => s.implementationPlans);
  const experiments = useStore((s) => s.experiments);

  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const simulationRef = useRef<d3.Simulation<GraphNode, GraphEdge> | null>(null);
  const controlsRef = useRef<{ fit: () => void; zoomIn: () => void; zoomOut: () => void } | null>(null);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const [layoutNonce, setLayoutNonce] = useState(0);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<NodeType | 'all'>('all');

  // ── Graph data (memoised for both D3 and the inspector) ──────────────────
  const graphData = useMemo(
    () => buildGraph(papers, plans, experiments),
    [papers, plans, experiments]
  );

  const stats = useMemo(() => {
    const counts: Record<NodeType, number> = {
      paper: 0,
      algorithm: 0,
      dataset: 0,
      metric: 0,
      implementation: 0,
      experiment: 0,
    };
    graphData.nodes.forEach((n) => {
      counts[n.type] += 1;
    });
    return counts;
  }, [graphData]);

  const neighbours = useMemo<NeighbourInfo[]>(() => {
    if (!selectedNode) return [];
    const byId = new Map(graphData.nodes.map((n) => [n.id, n]));
    const result: NeighbourInfo[] = [];
    graphData.edges.forEach((edge) => {
      const srcId = typeof edge.source === 'object' ? edge.source.id : edge.source;
      const tgtId = typeof edge.target === 'object' ? edge.target.id : edge.target;
      if (srcId === selectedNode.id && tgtId !== selectedNode.id) {
        const other = byId.get(tgtId);
        if (other) {
          result.push({
            id: other.id,
            label: other.label,
            type: other.type,
            relationship: edge.relationship,
            direction: 'out',
          });
        }
      } else if (tgtId === selectedNode.id && srcId !== selectedNode.id) {
        const other = byId.get(srcId);
        if (other) {
          result.push({
            id: other.id,
            label: other.label,
            type: other.type,
            relationship: edge.relationship,
            direction: 'in',
          });
        }
      }
    });
    return result;
  }, [selectedNode, graphData]);

  // ── Measure the container with a ResizeObserver ───────────────────────────
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSize((prev) =>
        Math.abs(prev.width - width) > 4 || Math.abs(prev.height - height) > 4
          ? { width, height }
          : prev
      );
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // ── D3 render + simulation ───────────────────────────────────────────────
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const width = size.width || 900;
    const height = size.height || 620;

    d3.select(svgEl).selectAll('*').remove();
    simulationRef.current?.stop();

    if (graphData.nodes.length === 0) return;

    // Pre-seed nodes at evenly spaced positions around the canvas so the
    // simulation starts distributed — avoids the tight central cluster that
    // forms when all nodes begin at (0,0) with weak repulsion.
    const totalNodes = graphData.nodes.length;
    const nodes: GraphNode[] = graphData.nodes.map((n, i) => {
      const angle = (2 * Math.PI * i) / totalNodes;
      const r = Math.min(width, height) * 0.38;
      return {
        ...n,
        x: width / 2 + r * Math.cos(angle),
        y: height / 2 + r * Math.sin(angle),
      };
    });
    const edges = graphData.edges.map((e) => ({ ...e }));

    const svgSel = d3.select(svgEl).attr('width', width).attr('height', height);

    // Arrow marker for directional edges
    const defs = svgSel.append('defs');
    defs
      .append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 30)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .append('path')
      .attr('d', 'M 0,-4 L 8,0 L 0,4')
      .attr('fill', SAND);

    const zoomG = svgSel.append('g');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.15, 4])
      .on('zoom', (event) => {
        zoomG.attr('transform', event.transform);
      });
    svgSel.call(zoom);

    // ── Edges ─────────────────────────────────────────────────────────────
    const link = zoomG
      .append('g')
      .selectAll<SVGLineElement, GraphEdge>('line')
      .data(edges)
      .join('line')
      .attr('stroke', SAND)
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0)
      .attr('marker-end', 'url(#arrowhead)');

    link
      .transition()
      .duration(500)
      .delay((_, i) => i * 20)
      .attr('stroke-opacity', 0.65);

    // ── Nodes ──────────────────────────────────────────────────────────────
    const node = zoomG
      .append('g')
      .selectAll<SVGGElement, GraphNode>('g')
      .data(nodes)
      .join('g')
      .attr('class', 'node')
      .attr('cursor', 'pointer')
      .attr('opacity', 0);

    node.each(function (d) {
      appendShape(d3.select(this), d.type);
    });

    // Labels: ivory halo keeps them readable over edges
    node
      .append('text')
      .text((d) => (d.label.length > 24 ? `${d.label.slice(0, 22)}…` : d.label))
      .attr('dy', 34)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .attr('font-family', 'JetBrains Mono, Menlo, monospace')
      .attr('fill', '#5C5750')
      .attr('stroke', IVORY)
      .attr('stroke-width', 3)
      .attr('paint-order', 'stroke')
      .attr('pointer-events', 'none');

    node
      .transition()
      .duration(450)
      .delay((_, i) => i * 25)
      .attr('opacity', 1);

    // ── Simulation ─────────────────────────────────────────────────────────
    // Repulsion scales with the canvas area so nodes always spread across
    // the available space regardless of viewport width.
    const repulsionStrength = -Math.max(width, height) * 1.4;
    // Link distance also scales: longer links for a larger canvas.
    const linkDist = Math.min(width, height) * 0.22;

    const sim = d3
      .forceSimulation<GraphNode, GraphEdge>(nodes)
      .force(
        'link',
        d3.forceLink<GraphNode, GraphEdge>(edges).id((d) => d.id).distance(linkDist)
      )
      .force('charge', d3.forceManyBody().strength(repulsionStrength))
      // Weak center pull — just enough to prevent nodes drifting off-screen,
      // but not so strong that it counteracts the repulsion.
      .force('center', d3.forceCenter(width / 2, height / 2).strength(0.04))
      .force('collision', d3.forceCollide(52))
      .force('bounds', () => {
        // Soft boundary: nudge nodes back inside with a 60px inset.
        const pad = 60;
        nodes.forEach((n) => {
          if ((n.x ?? 0) < pad) n.x = pad;
          if ((n.x ?? 0) > width - pad) n.x = width - pad;
          if ((n.y ?? 0) < pad) n.y = pad;
          if ((n.y ?? 0) > height - pad) n.y = height - pad;
        });
      })
      .on('tick', () => {
        link
          .attr('x1', (d) => (d.source as GraphNode).x ?? 0)
          .attr('y1', (d) => (d.source as GraphNode).y ?? 0)
          .attr('x2', (d) => (d.target as GraphNode).x ?? 0)
          .attr('y2', (d) => (d.target as GraphNode).y ?? 0);
        node.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`);
      });

    simulationRef.current = sim;

    // ── Drag ────────────────────────────────────────────────────────────────
    const drag = d3
      .drag<SVGGElement, GraphNode>()
      .on('start', (event, d) => {
        if (!event.active) sim.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) sim.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });
    node.call(drag);

    // ── Hover: tooltip + relationship highlighting ─────────────────────────
    node
      .on('mouseenter', (event: MouseEvent, d: GraphNode) => {
        const rect = svgEl.getBoundingClientRect();
        setTooltip({
          x: event.clientX - rect.left + 12,
          y: event.clientY - rect.top - 36,
          label: d.label,
          type: d.type,
        });
        link
          .attr('stroke', (e: GraphEdge) => {
            const s = typeof e.source === 'object' ? e.source.id : e.source;
            const t = typeof e.target === 'object' ? e.target.id : e.target;
            return s === d.id || t === d.id ? '#3D6B4F' : SAND;
          })
          .attr('stroke-width', (e: GraphEdge) => {
            const s = typeof e.source === 'object' ? e.source.id : e.source;
            const t = typeof e.target === 'object' ? e.target.id : e.target;
            return s === d.id || t === d.id ? 2.5 : 1.5;
          });
      })
      .on('mousemove', (event: MouseEvent) => {
        const rect = svgEl.getBoundingClientRect();
        setTooltip((prev) =>
          prev
            ? { ...prev, x: event.clientX - rect.left + 12, y: event.clientY - rect.top - 36 }
            : null
        );
      })
      .on('mouseleave', () => {
        setTooltip(null);
        link.attr('stroke', SAND).attr('stroke-width', 1.5);
      })
      .on('click', (_event: MouseEvent, d: GraphNode) => {
        setSelectedNode(d);
      });

    // ── Fit-to-screen ──────────────────────────────────────────────────────
    const fit = () => {
      const xs = nodes.map((n) => n.x ?? 0);
      const ys = nodes.map((n) => n.y ?? 0);
      if (xs.length === 0) return;
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const pad = 70;
      const bw = Math.max(maxX - minX, 1);
      const bh = Math.max(maxY - minY, 1);
      const scale = Math.min((width - pad * 2) / bw, (height - pad * 2) / bh, 1.6);
      const tx = width / 2 - (scale * (minX + maxX)) / 2;
      const ty = height / 2 - (scale * (minY + maxY)) / 2;
      svgSel
        .transition()
        .duration(500)
        .call(zoom.transform, d3.zoomIdentity.translate(tx, ty).scale(scale));
    };

    controlsRef.current = {
      fit,
      zoomIn: () => svgSel.transition().duration(200).call(zoom.scaleBy, 1.3),
      zoomOut: () => svgSel.transition().duration(200).call(zoom.scaleBy, 1 / 1.3),
    };

    // Fire fit after the simulation cools naturally (alpha < alphaMin),
    // which guarantees the layout is fully settled before we fit.
    // A safety-net timer catches edge cases where 'end' may not fire.
    let fitFired = false;
    const fireFit = () => {
      if (fitFired) return;
      fitFired = true;
      fit();
    };
    sim.on('end', fireFit);
    const fitTimer = window.setTimeout(fireFit, 2200); // safety-net

    return () => {
      window.clearTimeout(fitTimer);
      sim.on('end', null);
      sim.stop();
    };
  }, [graphData, size, layoutNonce]);

  // ── Search / type filtering (opacity-based, no re-layout) ────────────────
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const q = search.toLowerCase();
    d3.select(svg)
      .selectAll<SVGGElement, GraphNode>('.node')
      .attr('opacity', (d) => {
        const matchesSearch = q === '' || d.label.toLowerCase().includes(q);
        const matchesType = typeFilter === 'all' || d.type === typeFilter;
        return matchesSearch && matchesType ? 1 : 0.12;
      });
  }, [search, typeFilter, graphData, size]);

  const handleFit = useCallback(() => controlsRef.current?.fit(), []);
  const handleResetLayout = useCallback(() => setLayoutNonce((n) => n + 1), []);
  const handleZoomIn = useCallback(() => controlsRef.current?.zoomIn(), []);
  const handleZoomOut = useCallback(() => controlsRef.current?.zoomOut(), []);

  // ── Empty state ─────────────────────────────────────────────────────────
  if (papers.length === 0) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center flex flex-col items-center gap-4">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <circle cx="24" cy="24" r="22" stroke="var(--color-sand)" strokeWidth="1.5" />
            <circle cx="10" cy="16" r="4" stroke="var(--color-warm-grey)" strokeWidth="1.5" />
            <circle cx="38" cy="16" r="4" stroke="var(--color-warm-grey)" strokeWidth="1.5" />
            <circle cx="10" cy="32" r="4" stroke="var(--color-warm-grey)" strokeWidth="1.5" />
            <circle cx="38" cy="32" r="4" stroke="var(--color-warm-grey)" strokeWidth="1.5" />
          </svg>
          <p className="font-sans text-sm" style={{ color: 'var(--color-graphite)' }}>
            Upload papers to build your knowledge graph
          </p>
        </div>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────
  const typeButtons: Array<{ key: NodeType | 'all'; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'paper', label: TYPE_LABELS.paper },
    { key: 'algorithm', label: TYPE_LABELS.algorithm },
    { key: 'dataset', label: TYPE_LABELS.dataset },
    { key: 'metric', label: TYPE_LABELS.metric },
    { key: 'implementation', label: 'Plans' },
    { key: 'experiment', label: TYPE_LABELS.experiment },
  ];

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Toolbar */}
      <div
        className="flex flex-wrap items-center gap-2 px-4 py-2.5 border-b shrink-0"
        style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
      >
        <input
          type="text"
          placeholder="Search nodes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="font-sans text-xs px-3 py-1.5 rounded border w-full sm:w-52 outline-none"
          style={{
            borderColor: 'var(--color-sand)',
            backgroundColor: 'var(--color-bg)',
            color: 'var(--color-ink)',
          }}
        />
        <div className="flex gap-1 flex-wrap items-center">
          {typeButtons.map((btn) => {
            const active = typeFilter === btn.key;
            const color = btn.key === 'all' ? 'var(--color-green)' : NODE_COLORS[btn.key as NodeType];
            return (
              <button
                key={btn.key}
                onClick={() => setTypeFilter(btn.key)}
                className="font-mono text-[10px] px-2.5 py-1 rounded border transition-colors duration-150"
                style={{
                  borderColor: active ? color : 'var(--color-sand)',
                  color: active ? color : 'var(--color-graphite)',
                  backgroundColor: active ? `${color}1a` : 'transparent',
                }}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
        <div className="flex gap-1 ml-auto items-center">
          <button
            onClick={handleZoomIn}
            className="font-mono text-xs w-7 h-7 rounded border transition-colors duration-150"
            style={{ borderColor: 'var(--color-sand)', color: 'var(--color-graphite)' }}
            aria-label="Zoom in"
          >
            +
          </button>
          <button
            onClick={handleZoomOut}
            className="font-mono text-xs w-7 h-7 rounded border transition-colors duration-150"
            style={{ borderColor: 'var(--color-sand)', color: 'var(--color-graphite)' }}
            aria-label="Zoom out"
          >
            −
          </button>
          <button
            onClick={handleFit}
            className="font-mono text-[10px] px-2.5 py-1 rounded border transition-colors duration-150"
            style={{ borderColor: 'var(--color-sand)', color: 'var(--color-graphite)' }}
          >
            Fit
          </button>
          <button
            onClick={handleResetLayout}
            className="font-mono text-[10px] px-2.5 py-1 rounded border transition-colors duration-150"
            style={{ borderColor: 'var(--color-sand)', color: 'var(--color-graphite)' }}
          >
            Reset layout
          </button>
        </div>
      </div>

      {/* Graph (~77%) + inspector (~23%) */}
      <div className="flex flex-1 min-h-0 overflow-hidden flex-col lg:flex-row">
        <div ref={containerRef} className="flex-1 relative overflow-hidden min-h-[380px]">
          <svg ref={svgRef} className="block" style={{ backgroundColor: 'var(--color-bg)' }} />

          {tooltip && (
            <div
              className="absolute pointer-events-none px-2 py-1 rounded font-mono text-[10px] border"
              style={{
                left: tooltip.x,
                top: tooltip.y,
                backgroundColor: 'var(--color-bg-secondary)',
                borderColor: 'var(--color-sand)',
                color: 'var(--color-ink)',
                zIndex: 10,
              }}
            >
              <span style={{ color: NODE_COLORS[tooltip.type] }}>■ </span>
              {tooltip.label}
              <span className="ml-1" style={{ color: 'var(--color-warm-grey)' }}>
                ({tooltip.type})
              </span>
            </div>
          )}
        </div>

        {/* Inspector — always rendered */}
        <aside
          className="flex flex-col border-t lg:border-t-0 lg:border-l w-full lg:w-[23%] min-w-[260px] shrink-0 overflow-y-auto"
          style={{
            borderColor: 'var(--color-sand)',
            backgroundColor: 'var(--color-bg-secondary)',
          }}
        >
          <div className="px-5 py-3 border-b shrink-0" style={{ borderColor: 'var(--color-sand)' }}>
            <p
              className="font-mono text-[10px] tracking-widest uppercase"
              style={{ color: 'var(--color-warm-grey)' }}
            >
              Inspector
            </p>
          </div>
          <InspectorPanel
            node={selectedNode}
            neighbours={neighbours}
            stats={stats}
            onClose={() => setSelectedNode(null)}
          />
        </aside>
      </div>
    </div>
  );
}
