import React, { useState } from 'react';

/**
 * Interactive SVG Decision Tree Diagram (depth 3) rendered directly
 * from the trained CART DecisionTreeClassifier JSON returned by the API.
 */
function layoutTree(node, depth = 0, xMin = 0, xMax = 1000, yStep = 108, nodes = [], edges = []) {
  if (!node) return { nodes, edges };
  const x = (xMin + xMax) / 2;
  const y = 42 + depth * yStep;
  const id = `${depth}-${x.toFixed(1)}`;
  nodes.push({ id, x, y, node });

  if (!node.isLeaf && node.left && node.right) {
    const mid = (xMin + xMax) / 2;
    const leftId = layoutTree(node.left, depth + 1, xMin, mid, yStep, nodes, edges).lastId;
    const rightId = layoutTree(node.right, depth + 1, mid, xMax, yStep, nodes, edges).lastId;
    edges.push({ from: { x, y: y + 30 }, to: nodes.find((n) => n.id === leftId), label: 'True (≤)' });
    edges.push({ from: { x, y: y + 30 }, to: nodes.find((n) => n.id === rightId), label: 'False (>)' });
  }

  return { nodes, edges, lastId: id };
}

export default function DecisionTreeViz({ root }) {
  const [selected, setSelected] = useState(null);

  if (!root) {
    return <div className="py-10 text-center text-xs text-slate-400">Tree structure unavailable.</div>;
  }

  const { nodes, edges } = layoutTree(root, 0, 12, 988, 108);
  const maxDepth = Math.max(...nodes.map((n) => n.node.depth));
  const H = 90 + (maxDepth + 1) * 108;

  return (
    <div>
      <div className="overflow-x-auto pb-2">
        <svg viewBox={`0 0 1000 ${H}`} className="min-w-[780px] h-auto w-full select-none">
          {/* Edges */}
          {edges.map((e, i) => {
            if (!e.to) return null;
            const mx = (e.from.x + e.to.x) / 2;
            const my = (e.from.y + e.to.y - 28) / 2;
            return (
              <g key={`edge-${i}`}>
                <path
                  d={`M ${e.from.x} ${e.from.y} C ${e.from.x} ${my}, ${e.to.x} ${my}, ${e.to.x} ${e.to.y - 28}`}
                  fill="none"
                  stroke="var(--tree-edge)"
                  strokeWidth="1.8"
                />
                <rect x={mx - 22} y={my - 9} width="44" height="16" rx="4" fill="var(--tree-edge-surface)" stroke="var(--chart-grid)" />
                <text x={mx} y={my + 2.5} textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--tree-node-muted)">
                  {e.label}
                </text>
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map(({ id, x, y, node }) => {
            const isAtRisk = node.prediction === 1;
            const w = node.isLeaf ? 114 : 132;
            const h = 58;
            const fill = isAtRisk ? 'var(--tree-risk-surface)' : 'var(--tree-safe-surface)';
            const stroke = isAtRisk ? '#EF4444' : '#10B981';
            const headerBg = isAtRisk ? '#DC2626' : '#059669';
            const isSelected = selected === id;

            return (
              <g
                key={id}
                onClick={() => setSelected(isSelected ? null : id)}
                className="cursor-pointer"
                transform={`translate(${x - w / 2}, ${y - h / 2})`}
              >
                <rect
                  width={w}
                  height={h}
                  rx="8"
                  fill={fill}
                  stroke={isSelected ? 'var(--tree-selected)' : stroke}
                  strokeWidth={isSelected ? 2.6 : 1.5}
                  filter="drop-shadow(0 2px 4px rgba(15,30,58,0.06))"
                />
                <path d={`M0,8 a8,8 0 0 1 8,-8 h${w - 16} a8,8 0 0 1 8,8 v11 h-${w} z`} fill={headerBg} />
                <text x={w / 2} y="13" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#ffffff">
                  {node.isLeaf ? `LEAF · ${node.predictionLabel}` : `${node.featureName} ≤ ${node.threshold}`}
                </text>
                <text x={w / 2} y="30" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--tree-node-label)">
                  gini = {node.gini} · n = {node.samples}
                </text>
                <text x={w / 2} y="43" textAnchor="middle" fontSize="8" fill="var(--tree-node-muted)">
                  [{node.value[0]} safe, {node.value[1]} risk]
                </text>
                <text x={w / 2} y="53" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={headerBg}>
                  class: {node.predictionLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend & selected node readout */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4 text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" /> Majority Safe (G3 ≥ 10)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-600" /> Majority At Risk (G3 &lt; 10)
          </span>
        </div>
        <span className="text-[11px] text-slate-500">
          Kept shallow at <strong className="text-navy-900">max_depth = 3</strong> to prevent overfitting while staying teacher-interpretable.
        </span>
      </div>
    </div>
  );
}
