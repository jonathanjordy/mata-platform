'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, ChevronDown, ChevronUp, Database, Globe, LayoutGrid, Maximize2, Minimize2,
  Scan, Search, Workflow, X, ZoomIn, ZoomOut,
} from 'lucide-react';

// Interactive lineage explorer for one catalog table.
// Table lineage shows how data moves between tables, ETL jobs and APIs.
// Column lineage (the toggle) opens every node and draws column-to-column flow with its transformations.

const NODE_W = 272;
const HEADER_H = 64;
const ROW_H = 32;
const LIST_PAD = 8;
const FOOTER_H = 40;
// Column lineage needs room between nodes for transformation labels.
const LAYER_GAP = { table: 96, column: 208 };
const LABEL_GAP = 28;
const STACK_GAP = 40;
const LEFT = 48;
const TOP = 72;
const MIN_ZOOM = 0.3;
const MAX_ZOOM = 1.6;
const PANEL_W = 320;

const TYPES = {
  table: { label: 'Table', Icon: Database },
  etl: { label: 'ETL job', Icon: Workflow },
  api: { label: 'API', Icon: Globe },
};

const DIRECTIONS = [
  { id: 'upstream', label: 'Upstream' },
  { id: 'all', label: 'All' },
  { id: 'downstream', label: 'Downstream' },
];

const EDGE = {
  rest: '#9CA3AF',
  column: '#D1D5DB',
  dim: '#E5E7EB',
  active: '#1A1A1A',
};

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const colKey = (node, col) => `${node}::${col}`;
const isTechnical = (s) => s.includes('_');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const fromKey = (e) => colKey(e.from, e.fromCol);
const toKey = (e) => colKey(e.to, e.toCol);
const nodeFrom = (e) => e.from;
const nodeTo = (e) => e.to;

/** Everything reachable from start, start included. */
function reach(start, adjacency) {
  const seen = new Set([start]);
  const stack = [start];
  while (stack.length) {
    for (const next of adjacency.get(stack.pop()) ?? []) {
      if (!seen.has(next)) {
        seen.add(next);
        stack.push(next);
      }
    }
  }
  return seen;
}

/** The upstream and downstream path through start: its keys, its edges, and which side each key is on. */
function tracePath(start, edges, getFrom, getTo) {
  const down = new Map();
  const up = new Map();
  for (const e of edges) {
    const f = getFrom(e);
    const t = getTo(e);
    if (!down.has(f)) down.set(f, []);
    if (!up.has(t)) up.set(t, []);
    down.get(f).push(t);
    up.get(t).push(f);
  }
  const upstream = reach(start, up);
  const downstream = reach(start, down);
  const onPath = edges.filter(
    (e) =>
      (upstream.has(getFrom(e)) && upstream.has(getTo(e))) ||
      (downstream.has(getFrom(e)) && downstream.has(getTo(e))),
  );
  return { keys: new Set([...upstream, ...downstream]), edges: new Set(onPath), upstream, downstream };
}

/** Longest-path layers: sources at 0, each node one step right of its furthest input. */
function layerNodes(nodes, edges) {
  const layer = Object.fromEntries(nodes.map((n) => [n.id, 0]));
  for (let i = 0; i < nodes.length; i++) {
    let changed = false;
    for (const e of edges) {
      if (layer[e.to] < layer[e.from] + 1) {
        layer[e.to] = layer[e.from] + 1;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return layer;
}

function nodeHeight(node, open, columnMode) {
  const list = open ? LIST_PAD * 2 + node.columns.length * ROW_H + 1 : 0;
  return 2 + HEADER_H + list + (columnMode ? 0 : FOOTER_H + 1);
}

function buildScene(lineage, { direction, columnMode, expanded, overrides }) {
  const focus = lineage.focus;
  const around = tracePath(focus, lineage.edges, nodeFrom, nodeTo);
  const keep = direction === 'upstream' ? around.upstream : direction === 'downstream' ? around.downstream : null;

  const nodes = lineage.nodes.filter((n) => !keep || keep.has(n.id));
  const ids = new Set(nodes.map((n) => n.id));
  const edges = lineage.edges.filter((e) => ids.has(e.from) && ids.has(e.to));
  const columnEdges = (lineage.columnEdges ?? []).filter((e) => ids.has(e.from) && ids.has(e.to));

  const heights = {};
  for (const n of nodes) heights[n.id] = nodeHeight(n, columnMode || Boolean(expanded[n.id]), columnMode);

  const layer = layerNodes(nodes, edges);
  const byLayer = new Map();
  for (const n of nodes) {
    if (!byLayer.has(layer[n.id])) byLayer.set(layer[n.id], []);
    byLayer.get(layer[n.id]).push(n);
  }
  const stackHeight = (list) => list.reduce((sum, n) => sum + heights[n.id], 0) + STACK_GAP * (list.length - 1);
  const tallest = Math.max(...[...byLayer.values()].map(stackHeight));
  const step = NODE_W + (columnMode ? LAYER_GAP.column : LAYER_GAP.table);

  const positions = {};
  for (const [l, list] of byLayer) {
    let y = TOP + (tallest - stackHeight(list)) / 2;
    for (const n of list) {
      positions[n.id] = overrides[n.id] ?? { x: LEFT + l * step, y };
      y += heights[n.id] + STACK_GAP;
    }
  }

  const xs = nodes.map((n) => positions[n.id].x);
  const ys = nodes.map((n) => positions[n.id].y);
  const bbox = {
    minX: Math.min(...xs),
    minY: Math.min(...ys, TOP) - 40,
    maxX: Math.max(...xs) + NODE_W,
    maxY: Math.max(...nodes.map((n) => positions[n.id].y + heights[n.id])),
  };

  const focusLayer = layer[focus];
  const lanes = [...byLayer.keys()]
    .sort((a, b) => a - b)
    .map((l) => {
      const offset = l - focusLayer;
      const label =
        offset === 0 ? 'This table' : `${plural(Math.abs(offset), 'step')} ${offset < 0 ? 'upstream' : 'downstream'}`;
      return { layer: l, x: LEFT + l * step, label };
    });

  const columnIndex = {};
  for (const n of nodes) columnIndex[n.id] = Object.fromEntries(n.columns.map((c, i) => [c, i]));

  const linked = new Set();
  for (const e of lineage.columnEdges ?? []) {
    linked.add(fromKey(e));
    linked.add(toKey(e));
  }

  return {
    focus,
    nodes,
    byId: Object.fromEntries(lineage.nodes.map((n) => [n.id, n])),
    edges,
    columnEdges,
    heights,
    positions,
    layer,
    bbox,
    lanes,
    columnIndex,
    linked,
    counts: { up: around.upstream.size - 1, down: around.downstream.size - 1 },
  };
}

function fitView(bbox, size) {
  const margin = 48;
  const w = bbox.maxX - bbox.minX;
  const h = bbox.maxY - bbox.minY;
  const k = clamp(Math.min((size.w - margin * 2) / w, (size.h - margin * 2) / h), MIN_ZOOM, 1);
  return { k, x: (size.w - w * k) / 2 - bbox.minX * k, y: (size.h - h * k) / 2 - bbox.minY * k };
}

function zoomAt(view, nextK, px, py) {
  const k = clamp(nextK, MIN_ZOOM, MAX_ZOOM);
  const wx = (px - view.x) / view.k;
  const wy = (py - view.y) / view.k;
  return { k, x: px - wx * k, y: py - wy * k };
}

function curve(sx, sy, tx, ty) {
  const dx = Math.max(48, Math.abs(tx - sx) * 0.5);
  return `M ${sx} ${sy} C ${sx + dx} ${sy}, ${tx - dx} ${ty}, ${tx} ${ty}`;
}

/** Stack labels that share a gap between two layers so none overlaps the next. */
function layoutLabels(labels) {
  const byGap = new Map();
  for (const l of labels) {
    const gap = Math.round(l.x);
    if (!byGap.has(gap)) byGap.set(gap, []);
    byGap.get(gap).push(l);
  }
  const placed = [];
  for (const group of byGap.values()) {
    group.sort((a, b) => a.y - b.y);
    const ys = group.map((l) => l.y);
    for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + LABEL_GAP);
    // Shift the stack back up so it stays centred on where the edges are.
    const shift = (ys[ys.length - 1] - group[group.length - 1].y) / 2;
    group.forEach((l, i) => placed.push({ ...l, y: ys[i] - shift }));
  }
  return placed;
}

function NodeIcon({ node, className = 'w-4 h-4' }) {
  if (node.logo === 'postgres') return <img src="/logos/postgresql.svg" alt="" className={className} />;
  const { Icon } = TYPES[node.type] ?? TYPES.table;
  return <Icon className={`${className} text-gray-500`} aria-hidden="true" />;
}

const iconButton =
  'inline-flex items-center justify-center h-11 min-w-11 px-2.5 rounded-lg text-gray-600 hover:text-[#1A1A1A] hover:bg-gray-100 active:bg-gray-200 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129] disabled:opacity-50 disabled:cursor-not-allowed';

const linkClass =
  'text-left text-[#1A1A1A] underline decoration-transparent decoration-2 underline-offset-4 hover:decoration-[#A7D129] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129] rounded-sm';

function Field({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium text-gray-500">{label}</dt>
      <dd className="mt-1 text-sm text-gray-900">{children}</dd>
    </div>
  );
}

function Minimap({ scene, view, size, onJump }) {
  const W = 192;
  const H = 112;
  const pad = 32;
  const { bbox } = scene;
  const bw = bbox.maxX - bbox.minX + pad * 2;
  const bh = bbox.maxY - bbox.minY + pad * 2;
  const s = Math.min(W / bw, H / bh);
  const ox = (W - bw * s) / 2;
  const oy = (H - bh * s) / 2;
  const mx = (x) => ox + (x - bbox.minX + pad) * s;
  const my = (y) => oy + (y - bbox.minY + pad) * s;

  const jump = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const wx = (e.clientX - rect.left - ox) / s + bbox.minX - pad;
    const wy = (e.clientY - rect.top - oy) / s + bbox.minY - pad;
    onJump(wx, wy);
  };

  return (
    <div
      data-lineage-ui
      className="absolute bottom-4 right-4 z-20 hidden md:block bg-white border border-gray-200 rounded-lg p-2 shadow-[0_6px_16px_rgba(0,0,0,0.08)]"
    >
      <svg
        width={W}
        height={H}
        className="block cursor-pointer overflow-hidden rounded"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          jump(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) jump(e);
        }}
        role="img"
        aria-label="Overview of the lineage. Click to move the view."
        data-testid="lineage-minimap"
      >
        {scene.nodes.map((n) => {
          const p = scene.positions[n.id];
          return (
            <rect
              key={n.id}
              x={mx(p.x)}
              y={my(p.y)}
              width={NODE_W * s}
              height={scene.heights[n.id] * s}
              rx={2}
              fill={n.id === scene.focus ? '#A7D129' : '#E5E7EB'}
            />
          );
        })}
        <rect
          x={mx(-view.x / view.k)}
          y={my(-view.y / view.k)}
          width={(size.w / view.k) * s}
          height={(size.h / view.k) * s}
          fill="none"
          stroke="#1A1A1A"
          strokeWidth={1.5}
          rx={2}
        />
      </svg>
    </div>
  );
}

function HopList({ hops, scene, onSelectColumn, empty, testid }) {
  if (hops.length === 0) return <p className="text-sm text-gray-500">{empty}</p>;
  return (
    <ol className="divide-y divide-gray-100" data-testid={testid}>
      {hops.map((e) => (
        <li key={`${fromKey(e)}>${toKey(e)}`} className="py-3 first:pt-0 last:pb-0">
          <div className="flex items-center gap-2 min-w-0 font-mono text-xs">
            <button
              type="button"
              onClick={() => onSelectColumn(e.from, e.fromCol)}
              className={`${linkClass} truncate`}
              data-testid={`lineage-hop-${e.from}-${e.fromCol}`}
            >
              {e.fromCol}
            </button>
            <ArrowRight className="w-3.5 h-3.5 shrink-0 text-gray-500" aria-label="to" />
            <button
              type="button"
              onClick={() => onSelectColumn(e.to, e.toCol)}
              className={`${linkClass} truncate`}
              data-testid={`lineage-hop-${e.to}-${e.toCol}`}
            >
              {e.toCol}
            </button>
          </div>
          <p className="mt-1 text-sm text-gray-600">{e.transform}</p>
          <p className="mt-0.5 text-xs text-gray-500 break-words">
            {scene.byId[e.from].label} to {scene.byId[e.to].label}
          </p>
        </li>
      ))}
    </ol>
  );
}

function NodeList({ ids, scene, onSelect, empty }) {
  if (ids.length === 0) return <p className="text-sm text-gray-500">{empty}</p>;
  return (
    <ul className="space-y-1">
      {ids.map((id) => {
        const n = scene.byId[id];
        return (
          <li key={id}>
            <button
              type="button"
              onClick={() => onSelect(id)}
              className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-gray-50 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129]"
              data-testid={`lineage-panel-node-${id}`}
            >
              <NodeIcon node={n} />
              <span className="min-w-0">
                <span className={`block truncate text-sm font-medium text-[#1A1A1A] ${isTechnical(n.label) ? 'font-mono' : ''}`}>
                  {n.label}
                </span>
                <span className="block truncate text-xs text-gray-500">{n.system}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default function LineageExplorer({ lineage, assetId }) {
  const [direction, setDirection] = useState('all');
  const [columnMode, setColumnMode] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [overrides, setOverrides] = useState({});
  const [view, setView] = useState({ x: 0, y: 0, k: 0.85 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [fitPending, setFitPending] = useState(true);
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [query, setQuery] = useState('');
  const [matchIndex, setMatchIndex] = useState(0);
  const [gesture, setGesture] = useState(null);
  const [fullscreen, setFullscreen] = useState(false);

  const viewportRef = useRef(null);
  const suppressClick = useRef(false);
  const refitOnResize = useRef(false);

  const scene = useMemo(
    () => buildScene(lineage, { direction, columnMode, expanded, overrides }),
    [lineage, direction, columnMode, expanded, overrides],
  );

  // Fit the view once the canvas has a size, and again after the toggle or direction changes the graph.
  if (fitPending && size.w > 0) {
    setFitPending(false);
    setView(fitView(scene.bbox, size));
  }

  useEffect(() => {
    const el = viewportRef.current;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
      if (refitOnResize.current) {
        refitOnResize.current = false;
        setFitPending(true);
      }
    });
    observer.observe(el);

    // Scroll pans; Ctrl or Cmd with scroll (and a trackpad pinch) zooms around the pointer.
    const onWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) {
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        setView((v) => zoomAt(v, v.k * Math.exp(-e.deltaY * 0.01), px, py));
      } else {
        setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      observer.disconnect();
      el.removeEventListener('wheel', onWheel);
    };
  }, []);

  const visible = (id) => Boolean(scene.positions[id]);
  const sel = selected && visible(selected.node) ? selected : null;
  const hov = hovered && visible(hovered.node) ? hovered : null;
  const active = hov ?? sel;

  // The highlighted path: through a node (table flow) or through a column (column flow).
  const trace = useMemo(() => {
    if (!active) return null;
    if (active.kind === 'node') {
      const t = tracePath(active.node, scene.edges, nodeFrom, nodeTo);
      const pairs = new Set([...t.edges].map((e) => `${e.from}>${e.to}`));
      return { kind: 'node', nodes: t.keys, edges: t.edges, pairs, columns: null };
    }
    const t = tracePath(colKey(active.node, active.col), scene.columnEdges, fromKey, toKey);
    const nodes = new Set([...t.keys].map((k) => k.split('::')[0]));
    return { kind: 'column', nodes, edges: t.edges, columns: t.keys, upstream: t.upstream, downstream: t.downstream };
  }, [active, scene]);

  const columnRowY = (nodeId, col) =>
    scene.positions[nodeId].y + 1 + HEADER_H + 1 + LIST_PAD + scene.columnIndex[nodeId][col] * ROW_H + ROW_H / 2;

  // withPanel: the selection opens the details panel, so centre in the part of the canvas left beside it.
  const centerOn = (wx, wy, { withPanel = false } = {}) => {
    const w = withPanel && !sel ? size.w - PANEL_W : size.w;
    setView((v) => ({ ...v, x: w / 2 - wx * v.k, y: size.h / 2 - wy * v.k }));
  };

  const refit = () => setFitPending(true);

  // Opening the details panel narrows the canvas by its width: keep the chosen node in view.
  const keepClearOfPanel = (nodeId) => {
    if (sel) return;
    setView((v) => {
      const right = (scene.positions[nodeId].x + NODE_W) * v.k + v.x;
      const limit = size.w - PANEL_W - 24;
      return right > limit ? { ...v, x: v.x - (right - limit) } : v;
    });
  };

  const changeDirection = (next) => {
    setDirection(next);
    setOverrides({});
    refit();
  };

  const changeColumnMode = (on) => {
    setColumnMode(on);
    setOverrides({});
    setHovered(null);
    if (!on && selected?.kind === 'column') setSelected(null);
    if (!on) setQuery('');
    refit();
  };

  const selectNode = (id, { center = false } = {}) => {
    setSelected({ kind: 'node', node: id });
    if (!center) keepClearOfPanel(id);
    if (center) {
      const p = scene.positions[id];
      centerOn(p.x + NODE_W / 2, p.y + scene.heights[id] / 2, { withPanel: true });
    }
  };

  const selectColumn = (nodeId, col, { center = false } = {}) => {
    if (!visible(nodeId)) return;
    if (!columnMode) changeColumnMode(true);
    setSelected({ kind: 'column', node: nodeId, col });
    if (columnMode && !center) keepClearOfPanel(nodeId);
    if (columnMode && center) centerOn(scene.positions[nodeId].x + NODE_W / 2, columnRowY(nodeId, col), { withPanel: true });
  };

  const zoomBy = (factor) => setView((v) => zoomAt(v, v.k * factor, size.w / 2, size.h / 2));

  // One pointer gesture at a time: dragging a node, or panning the canvas.
  const beginGesture = (e, start) => {
    const g = { ...start, sx: e.clientX, sy: e.clientY, moved: false };
    const move = (ev) => {
      const dx = ev.clientX - g.sx;
      const dy = ev.clientY - g.sy;
      if (!g.moved && Math.hypot(dx, dy) < 4) return;
      if (!g.moved) {
        g.moved = true;
        setGesture(g.kind);
      }
      if (g.kind === 'node') {
        setOverrides((o) => ({ ...o, [g.id]: { x: g.ox + dx / g.k, y: g.oy + dy / g.k } }));
      } else {
        setView((v) => ({ ...v, x: g.ox + dx, y: g.oy + dy }));
      }
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setGesture(null);
      if (g.kind === 'node' && g.moved) suppressClick.current = true;
      if (g.kind === 'pan' && !g.moved) setSelected(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const onNodePointerDown = (e, id) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const p = scene.positions[id];
    beginGesture(e, { kind: 'node', id, ox: p.x, oy: p.y, k: view.k });
  };

  const onCanvasPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest('[data-lineage-ui]') || e.target.closest('[data-lineage-node]')) return;
    beginGesture(e, { kind: 'pan', ox: view.x, oy: view.y });
  };

  const onNodeClick = (id) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    selectNode(id);
  };

  const onCanvasKeyDown = (e) => {
    if (e.target !== e.currentTarget) return;
    const step = 64;
    const keys = {
      '+': () => zoomBy(1.2),
      '=': () => zoomBy(1.2),
      '-': () => zoomBy(1 / 1.2),
      0: refit,
      ArrowLeft: () => setView((v) => ({ ...v, x: v.x + step })),
      ArrowRight: () => setView((v) => ({ ...v, x: v.x - step })),
      ArrowUp: () => setView((v) => ({ ...v, y: v.y + step })),
      ArrowDown: () => setView((v) => ({ ...v, y: v.y - step })),
    };
    if (keys[e.key]) {
      e.preventDefault();
      keys[e.key]();
    }
  };

  const onFrameKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    if (selected) setSelected(null);
    else if (fullscreen) {
      refitOnResize.current = true;
      setFullscreen(false);
    }
  };

  // Column search: every visible column whose name contains the query.
  const q = query.trim().toLowerCase();
  const matches = q
    ? scene.nodes.flatMap((n) => n.columns.filter((c) => c.toLowerCase().includes(q)).map((c) => ({ node: n.id, col: c })))
    : [];
  const matchKeys = new Set(matches.map((m) => colKey(m.node, m.col)));

  const jumpToMatch = () => {
    if (matches.length === 0) return;
    const m = matches[matchIndex % matches.length];
    setMatchIndex((i) => i + 1);
    selectColumn(m.node, m.col, { center: true });
  };

  const focusNode = scene.byId[scene.focus];
  const dragged = Object.keys(overrides).length > 0;

  const edgeStyle = (onPath) => {
    if (!trace) return { stroke: columnMode ? EDGE.column : EDGE.rest, width: 1.5, marker: 'rest' };
    return onPath ? { stroke: EDGE.active, width: 2, marker: 'active' } : { stroke: EDGE.dim, width: 1.5, marker: 'dim' };
  };

  // Draw path edges last so they sit on top.
  const tableEdges = columnMode
    ? []
    : [...scene.edges].sort((a, b) => Number(Boolean(trace?.edges.has(a))) - Number(Boolean(trace?.edges.has(b))));
  const columnEdgeOnPath = (e) =>
    trace?.kind === 'column' ? trace.edges.has(e) : trace?.kind === 'node' ? trace.pairs.has(`${e.from}>${e.to}`) : false;
  const columnEdges = columnMode
    ? [...scene.columnEdges].sort((a, b) => Number(columnEdgeOnPath(a)) - Number(columnEdgeOnPath(b)))
    : [];
  const transformLabels = layoutLabels(
    columnMode && trace?.kind === 'column'
      ? scene.columnEdges
          .filter((e) => trace.edges.has(e) && e.transform !== 'Direct')
          .map((e) => ({
            edge: e,
            x: (scene.positions[e.from].x + NODE_W + scene.positions[e.to].x) / 2,
            y: (columnRowY(e.from, e.fromCol) + columnRowY(e.to, e.toCol)) / 2,
          }))
      : [],
  );

  // The detail panel describes the selection, never the hover.
  const panelNode = sel ? scene.byId[sel.node] : null;
  const panelTrace =
    sel?.kind === 'column' ? tracePath(colKey(sel.node, sel.col), scene.columnEdges, fromKey, toKey) : null;
  const byLayer = (a, b) => scene.layer[a.from] - scene.layer[b.from];
  const upstreamHops = panelTrace
    ? [...panelTrace.edges].filter((e) => panelTrace.upstream.has(toKey(e)) && panelTrace.upstream.has(fromKey(e))).sort(byLayer)
    : [];
  const downstreamHops = panelTrace
    ? [...panelTrace.edges].filter((e) => panelTrace.downstream.has(fromKey(e)) && panelTrace.downstream.has(toKey(e))).sort(byLayer)
    : [];
  const nodeTrace = sel?.kind === 'node' ? tracePath(sel.node, scene.edges, nodeFrom, nodeTo) : null;

  return (
    <div
      data-testid="lineage-tab-content"
      onKeyDown={onFrameKeyDown}
      className={fullscreen ? 'fixed inset-0 z-[60] flex flex-col gap-4 bg-white p-6 md:p-8' : 'space-y-4'}
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#1A1A1A]">Data Lineage Flow</h3>
          <p className="mt-1 text-sm text-gray-600" data-testid="lineage-summary">
            {plural(scene.counts.up, 'node')} upstream and {plural(scene.counts.down, 'node')} downstream of{' '}
            <span className="font-mono text-xs text-[#1A1A1A]">{focusNode.label}</span>. Select a node or column to trace
            its path.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-full bg-muted p-1" role="group" aria-label="Direction" data-testid="lineage-direction">
            {DIRECTIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => changeDirection(d.id)}
                aria-pressed={direction === d.id}
                className={`h-10 rounded-full px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129] ${
                  direction === d.id ? 'bg-[#A7D129] text-[#1A1A1A]' : 'text-muted-foreground hover:bg-white hover:text-[#1A1A1A] active:bg-gray-50'
                }`}
                data-testid={`lineage-direction-${d.id}`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={columnMode}
            onClick={() => changeColumnMode(!columnMode)}
            className="inline-flex h-12 items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 active:bg-gray-100 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129]"
            data-testid="lineage-column-toggle"
          >
            <span
              aria-hidden="true"
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${columnMode ? 'bg-[#A7D129]' : 'bg-gray-200'}`}
            >
              <span
                className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] ring-1 ring-black/5 transition-transform duration-200 motion-reduce:transition-none ${
                  columnMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
            Column lineage
          </button>

          {columnMode && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setMatchIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    jumpToMatch();
                  }
                }}
                placeholder="Find a column"
                aria-label="Find a column"
                className="h-12 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-24 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                data-testid="lineage-column-search"
              />
              {q && (
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-500" aria-live="polite">
                  {matches.length === 0 ? 'No match' : `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}`}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div
        className={`relative flex overflow-hidden rounded-xl border border-gray-200 bg-[#FAFAFA] shadow-[0_2px_8px_rgba(0,0,0,0.02)] ${
          fullscreen ? 'min-h-0 flex-1' : 'h-[640px]'
        }`}
      >
        <div
          ref={viewportRef}
          tabIndex={0}
          role="region"
          aria-label="Lineage canvas. Drag to pan, arrow keys to move, plus and minus to zoom, 0 to fit."
          onPointerDown={onCanvasPointerDown}
          onKeyDown={onCanvasKeyDown}
          className="relative min-w-0 flex-1 touch-none select-none overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A7D129]"
          style={{
            cursor: gesture === 'pan' ? 'grabbing' : 'grab',
            backgroundImage: 'radial-gradient(#E5E5E5 1.5px, transparent 1.5px)',
            backgroundSize: `${20 * view.k}px ${20 * view.k}px`,
            backgroundPosition: `${view.x}px ${view.y}px`,
          }}
          data-testid="lineage-canvas"
        >
          <div
            className="absolute left-0 top-0 origin-top-left"
            style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}
          >
            {scene.lanes.map((lane) => (
              <p
                key={lane.layer}
                className={`pointer-events-none absolute text-xs font-medium ${lane.label === 'This table' ? 'text-[#5A7416]' : 'text-gray-500'}`}
                style={{ left: lane.x, top: TOP - 36, width: NODE_W }}
              >
                {lane.label}
              </p>
            ))}

            <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width="1" height="1" aria-hidden="true">
              <defs>
                {Object.entries({ rest: columnMode ? EDGE.column : EDGE.rest, dim: EDGE.dim, active: EDGE.active }).map(
                  ([name, color]) => (
                    <marker
                      key={name}
                      id={`lineage-arrow-${name}`}
                      viewBox="0 0 10 10"
                      refX="9"
                      refY="5"
                      markerWidth="8"
                      markerHeight="8"
                      markerUnits="userSpaceOnUse"
                      orient="auto"
                    >
                      <path d="M 0 1 L 9 5 L 0 9 z" fill={color} />
                    </marker>
                  ),
                )}
              </defs>

              {tableEdges.map((e) => {
                const s = scene.positions[e.from];
                const t = scene.positions[e.to];
                const style = edgeStyle(trace?.edges.has(e));
                return (
                  <path
                    key={`${e.from}>${e.to}`}
                    d={curve(s.x + NODE_W, s.y + 1 + HEADER_H / 2, t.x - 1, t.y + 1 + HEADER_H / 2)}
                    fill="none"
                    stroke={style.stroke}
                    strokeWidth={style.width}
                    markerEnd={`url(#lineage-arrow-${style.marker})`}
                    data-testid={`lineage-edge-${e.from}-${e.to}`}
                  />
                );
              })}

              {columnEdges.map((e) => {
                const s = scene.positions[e.from];
                const t = scene.positions[e.to];
                const style = edgeStyle(columnEdgeOnPath(e));
                return (
                  <path
                    key={`${fromKey(e)}>${toKey(e)}`}
                    d={curve(s.x + NODE_W, columnRowY(e.from, e.fromCol), t.x - 1, columnRowY(e.to, e.toCol))}
                    fill="none"
                    stroke={style.stroke}
                    strokeWidth={style.width}
                    markerEnd={`url(#lineage-arrow-${style.marker})`}
                  />
                );
              })}
            </svg>

            {transformLabels.map(({ edge: e, x, y }) => (
              <span
                key={`label-${fromKey(e)}>${toKey(e)}`}
                title={e.transform}
                className="pointer-events-none absolute z-30 max-w-[192px] -translate-x-1/2 -translate-y-1/2 truncate rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-xs font-medium text-gray-700 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
                style={{ left: x, top: y }}
              >
                {e.transform}
              </span>
            ))}

            {scene.nodes.map((node) => {
              const p = scene.positions[node.id];
              const isFocus = node.id === scene.focus;
              const isSelected = sel?.kind === 'node' && sel.node === node.id;
              const dim = trace && !trace.nodes.has(node.id);
              const open = columnMode || expanded[node.id];
              const type = TYPES[node.type] ?? TYPES.table;
              return (
                <div
                  key={node.id}
                  data-lineage-node
                  role="group"
                  aria-label={`${type.label} ${node.label}`}
                  className={`absolute rounded-xl border bg-white transition-[opacity,box-shadow,border-color] duration-200 motion-reduce:transition-none ${
                    isFocus ? 'border-[#A7D129] shadow-[0_0_0_1px_#A7D129]' : 'border-gray-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)]'
                  } ${isSelected ? 'outline outline-2 outline-offset-4 outline-[#1A1A1A]' : ''} ${dim ? 'opacity-40' : ''} ${
                    gesture === 'node' ? '' : 'hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)]'
                  }`}
                  style={{ left: p.x, top: p.y, width: NODE_W, zIndex: isSelected ? 20 : 10 }}
                  data-testid={`lineage-node-${node.id}`}
                >
                  <button
                    type="button"
                    onPointerDown={(e) => onNodePointerDown(e, node.id)}
                    onClick={() => onNodeClick(node.id)}
                    onMouseEnter={() => setHovered({ kind: 'node', node: node.id })}
                    onMouseLeave={() => setHovered(null)}
                    aria-pressed={isSelected}
                    className="flex w-full items-center gap-3 rounded-t-xl px-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A7D129]"
                    style={{ height: HEADER_H, cursor: gesture === 'node' ? 'grabbing' : 'grab' }}
                    data-testid={`lineage-node-select-${node.id}`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50" title={type.label}>
                      <NodeIcon node={node} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-sm font-semibold text-[#1A1A1A] ${isTechnical(node.label) ? 'font-mono' : ''}`}>
                        {node.label}
                      </span>
                      <span className="block truncate text-xs text-gray-500">{node.system}</span>
                    </span>
                  </button>

                  {!columnMode && (
                    <button
                      type="button"
                      onClick={() => setExpanded((x) => ({ ...x, [node.id]: !x[node.id] }))}
                      aria-expanded={Boolean(expanded[node.id])}
                      className={`flex w-full items-center justify-between border-t border-gray-100 px-4 text-xs font-semibold text-gray-500 hover:bg-gray-50 hover:text-[#1A1A1A] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A7D129] ${
                        open ? '' : 'rounded-b-xl'
                      }`}
                      style={{ height: FOOTER_H }}
                      data-testid={`node-expand-${node.id}`}
                    >
                      <span>{node.columns.length} Attributes</span>
                      {expanded[node.id] ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  )}

                  {open && (
                    <ul className="border-t border-gray-100" style={{ paddingTop: LIST_PAD, paddingBottom: LIST_PAD }} data-testid={`node-columns-${node.id}`}>
                      {node.columns.map((c) => {
                        const key = colKey(node.id, c);
                        const isSel = sel?.kind === 'column' && sel.node === node.id && sel.col === c;
                        const onPath = trace?.kind === 'column' && trace.columns.has(key);
                        const hasLineage = scene.linked.has(key);
                        let tone = 'text-gray-700';
                        if (q) tone = matchKeys.has(key) ? 'text-[#1A1A1A] font-semibold' : 'text-gray-500';
                        else if (trace?.kind === 'column') tone = onPath ? 'text-[#1A1A1A] font-semibold' : 'text-gray-500';
                        else if (columnMode && !hasLineage) tone = 'text-gray-500';
                        return (
                          <li key={c}>
                            <button
                              type="button"
                              onClick={() => selectColumn(node.id, c)}
                              onMouseEnter={() => columnMode && setHovered({ kind: 'column', node: node.id, col: c })}
                              onMouseLeave={() => columnMode && setHovered(null)}
                              aria-pressed={isSel}
                              title={hasLineage ? `Trace ${c}` : `No column lineage recorded for ${c}`}
                              className={`flex w-full items-center justify-between gap-2 px-4 text-left font-mono text-xs transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A7D129] ${tone} ${
                                isSel
                                  ? 'bg-[#A7D129]/30 shadow-[inset_3px_0_0_#A7D129]'
                                  : onPath
                                    ? 'bg-[#A7D129]/15'
                                    : 'hover:bg-gray-50'
                              }`}
                              style={{ height: ROW_H }}
                              data-testid={`lineage-column-${node.id}-${c}`}
                            >
                              <span className="truncate">{c}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          <div
            data-lineage-ui
            className="absolute right-4 top-4 z-30 flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1 shadow-[0_6px_16px_rgba(0,0,0,0.08)]"
          >
            <button type="button" onClick={() => zoomBy(1 / 1.2)} className={iconButton} aria-label="Zoom out" title="Zoom out" data-testid="lineage-zoom-out">
              <ZoomOut className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="min-w-12 text-center font-mono text-xs text-gray-600 tabular-nums" aria-live="polite" data-testid="lineage-zoom-level">
              {Math.round(view.k * 100)}%
            </span>
            <button type="button" onClick={() => zoomBy(1.2)} className={iconButton} aria-label="Zoom in" title="Zoom in" data-testid="lineage-zoom-in">
              <ZoomIn className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="mx-1 h-6 w-px bg-gray-200" aria-hidden="true" />
            <button type="button" onClick={refit} className={`${iconButton} gap-2 text-sm font-medium`} title="Fit everything in view" data-testid="lineage-zoom-reset">
              <Scan className="h-5 w-5" aria-hidden="true" />
              Fit
            </button>
            {dragged && (
              <button
                type="button"
                onClick={() => {
                  setOverrides({});
                  refit();
                }}
                className={`${iconButton} gap-2 text-sm font-medium`}
                title="Put every node back in its column"
                data-testid="lineage-tidy"
              >
                <LayoutGrid className="h-5 w-5" aria-hidden="true" />
                Tidy
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                refitOnResize.current = true;
                setFullscreen((f) => !f);
              }}
              className={iconButton}
              aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
              aria-pressed={fullscreen}
              title={fullscreen ? 'Exit full screen' : 'Full screen'}
              data-testid="lineage-fullscreen"
            >
              {fullscreen ? <Minimize2 className="h-5 w-5" aria-hidden="true" /> : <Maximize2 className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>

          <div
            data-lineage-ui
            className="absolute bottom-4 left-4 z-20 hidden items-center gap-4 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs text-gray-600 shadow-[0_6px_16px_rgba(0,0,0,0.08)] lg:flex"
            data-testid="lineage-legend"
          >
            {Object.entries(TYPES).map(([id, t]) => (
              <span key={id} className="inline-flex items-center gap-1.5">
                <t.Icon className="h-4 w-4 text-gray-500" aria-hidden="true" />
                {t.label}
              </span>
            ))}
            <span className="h-4 w-px bg-gray-200" aria-hidden="true" />
            <span>Scroll to pan, Ctrl or ⌘ and scroll to zoom</span>
          </div>

          {size.w > 0 && (
            <Minimap scene={scene} view={view} size={size} onJump={(wx, wy) => centerOn(wx, wy)} />
          )}
        </div>

        {panelNode && (
          <aside
            className="z-40 flex w-80 shrink-0 flex-col border-l border-gray-200 bg-white max-md:absolute max-md:inset-y-0 max-md:right-0"
            aria-label="Lineage details"
            data-testid="lineage-detail-panel"
          >
            <div className="flex items-start justify-between gap-3 border-b border-gray-200 px-6 py-5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">
                  {sel.kind === 'column' ? 'Column' : (TYPES[panelNode.type] ?? TYPES.table).label}
                </p>
                <h4
                  className={`mt-1 break-words text-lg font-semibold text-[#1A1A1A] ${
                    sel.kind === 'column' || isTechnical(panelNode.label) ? 'font-mono' : ''
                  }`}
                >
                  {sel.kind === 'column' ? sel.col : panelNode.label}
                </h4>
                <p className="mt-1 break-words text-sm text-gray-600">
                  {sel.kind === 'column' ? `In ${panelNode.label}` : panelNode.system}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className={`${iconButton} -mr-2 -mt-2 shrink-0`}
                aria-label="Close details"
                data-testid="lineage-panel-close"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              {sel.kind === 'node' && (
                <>
                  {panelNode.assetId && panelNode.assetId !== assetId && (
                    <Link
                      href={`/catalog/table/${panelNode.assetId}`}
                      className="inline-block text-sm font-medium text-[#1A1A1A] underline decoration-[#A7D129] decoration-2 underline-offset-4 hover:decoration-[#96BD24] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129] rounded-sm"
                      data-testid="lineage-panel-open-asset"
                    >
                      Open in Data Catalog
                    </Link>
                  )}

                  <dl className="grid grid-cols-2 gap-4">
                    <Field label="Upstream">{plural(nodeTrace.upstream.size - 1, 'node')}</Field>
                    <Field label="Downstream">{plural(nodeTrace.downstream.size - 1, 'node')}</Field>
                  </dl>

                  <section className="border-t border-gray-200 pt-6">
                    <h5 className="mb-3 text-base font-semibold text-[#1A1A1A]">Reads from</h5>
                    <NodeList
                      ids={scene.edges.filter((e) => e.to === panelNode.id).map((e) => e.from)}
                      scene={scene}
                      onSelect={(id) => selectNode(id, { center: true })}
                      empty="Nothing upstream: this is where the data starts."
                    />
                  </section>

                  <section className="border-t border-gray-200 pt-6">
                    <h5 className="mb-3 text-base font-semibold text-[#1A1A1A]">Feeds into</h5>
                    <NodeList
                      ids={scene.edges.filter((e) => e.from === panelNode.id).map((e) => e.to)}
                      scene={scene}
                      onSelect={(id) => selectNode(id, { center: true })}
                      empty="Nothing downstream yet."
                    />
                  </section>

                  <section className="border-t border-gray-200 pt-6">
                    <h5 className="mb-3 text-base font-semibold text-[#1A1A1A]">{panelNode.columns.length} Attributes</h5>
                    <ul className="space-y-1">
                      {panelNode.columns.map((c) => (
                        <li key={c}>
                          <button
                            type="button"
                            onClick={() => selectColumn(panelNode.id, c, { center: true })}
                            className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left font-mono text-xs text-gray-700 hover:bg-gray-50 hover:text-[#1A1A1A] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129]"
                            data-testid={`lineage-panel-column-${c}`}
                          >
                            <span className="truncate">{c}</span>
                            <span className="shrink-0 font-sans text-xs text-gray-500">
                              {scene.linked.has(colKey(panelNode.id, c)) ? 'Trace' : 'No lineage'}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                </>
              )}

              {sel.kind === 'column' && (
                <>
                  <dl className="grid grid-cols-2 gap-4">
                    <Field label="Comes from">{plural(upstreamHops.length, 'step')}</Field>
                    <Field label="Feeds into">{plural(downstreamHops.length, 'step')}</Field>
                  </dl>

                  <section className="border-t border-gray-200 pt-6">
                    <h5 className="mb-3 text-base font-semibold text-[#1A1A1A]">Comes from</h5>
                    <HopList
                      hops={upstreamHops}
                      scene={scene}
                      onSelectColumn={(n, c) => selectColumn(n, c, { center: true })}
                      empty="No upstream column lineage recorded."
                      testid="lineage-upstream-hops"
                    />
                  </section>

                  <section className="border-t border-gray-200 pt-6">
                    <h5 className="mb-3 text-base font-semibold text-[#1A1A1A]">Feeds into</h5>
                    <HopList
                      hops={downstreamHops}
                      scene={scene}
                      onSelectColumn={(n, c) => selectColumn(n, c, { center: true })}
                      empty="No downstream column lineage recorded."
                      testid="lineage-downstream-hops"
                    />
                  </section>

                  <button
                    type="button"
                    onClick={() => selectNode(sel.node, { center: true })}
                    className="text-sm font-medium text-[#1A1A1A] underline decoration-[#A7D129] decoration-2 underline-offset-4 hover:decoration-[#96BD24] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129] rounded-sm"
                    data-testid="lineage-panel-show-node"
                  >
                    Show {panelNode.label}
                  </button>
                </>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
