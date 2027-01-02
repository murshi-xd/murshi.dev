'use client';

import { useId, useMemo, useState } from 'react';
import '@xyflow/react/style.css';
import { Handle, Position, ReactFlow, type Node, type NodeProps, type Edge } from '@xyflow/react';
import type { LessonBlock } from '@/content/lessons';
import { VisualIcon, type VisualIconName } from './visual-icons';

type InteractiveBlock = Extract<LessonBlock, { type: 'interactive_diagram' }>;
type NodeData = {
  title: string;
  description: string;
  detail?: string;
  icon: VisualIconName;
  accent: string;
  /** The handles that a wire is joined to, such as `out-right`; only these are drawn. */
  joined: string[];
};
type LessonNode = Node<NodeData>;

/** A wire can leave or arrive on any side of a card. */
const sides = [
  { side: 'left', position: Position.Left },
  { side: 'right', position: Position.Right },
  { side: 'top', position: Position.Top },
  { side: 'bottom', position: Position.Bottom },
] as const;

/** The sides a wire uses, so it runs straight across or straight down to where it is going. */
function wireSides(from: { x: number; y: number }, to: { x: number; y: number }) {
  const across = to.x - from.x;
  const down = to.y - from.y;
  if (Math.abs(across) >= Math.abs(down)) {
    return across >= 0 ? (['right', 'left'] as const) : (['left', 'right'] as const);
  }
  return down >= 0 ? (['bottom', 'top'] as const) : (['top', 'bottom'] as const);
}

function LessonFlowNode({ data, selected }: NodeProps<LessonNode>) {
  return (
    <div
      className="lesson-flow-node"
      data-accent={data.accent}
      data-selected={selected ? 'true' : 'false'}
    >
      <span className="lesson-flow-node-icon">
        <VisualIcon name={data.icon} size={19} />
      </span>
      <strong>{data.title}</strong>
      <p>{data.description}</p>
      {sides.flatMap(({ side, position }) =>
        (['in', 'out'] as const)
          .filter((way) => data.joined.includes(`${way}-${side}`))
          .map((way) => (
            <Handle
              key={`${way}-${side}`}
              id={`${way}-${side}`}
              type={way === 'in' ? 'target' : 'source'}
              position={position}
              className="lesson-flow-handle"
            />
          )),
      )}
    </div>
  );
}

const nodeTypes = { lessonNode: LessonFlowNode };

export function InteractiveArchitecture({ block }: { block: InteractiveBlock }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [selectedId, setSelectedId] = useState(block.nodes[0]?.id ?? '');
  const edges = useMemo<Edge[]>(
    () =>
      block.edges.flatMap((edge) => {
        const from = block.nodes.find((node) => node.id === edge.source);
        const to = block.nodes.find((node) => node.id === edge.target);
        if (!from || !to) return [];
        const [leaves, arrives] = wireSides(from, to);
        return [
          {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            sourceHandle: `out-${leaves}`,
            targetHandle: `in-${arrives}`,
            label: edge.label,
            animated: edge.animated ?? false,
            // A curved wire, as in every other picture on the site.
            type: 'default',
            style: {
              stroke: '#2F62F5',
              strokeWidth: 2.5,
              ...(edge.style === 'dashed'
                ? { strokeDasharray: '2 8', strokeLinecap: 'round' }
                : {}),
            },
            labelStyle: { fill: '#2B3F8F', fontSize: 12, fontWeight: 600 },
            labelBgStyle: { fill: '#E8EEFF' },
            labelBgPadding: [8, 5] as [number, number],
            labelBgBorderRadius: 10,
          },
        ];
      }),
    [block.edges, block.nodes],
  );

  const nodes = useMemo<LessonNode[]>(
    () =>
      block.nodes.map((node) => ({
        id: node.id,
        type: 'lessonNode',
        position: { x: node.x, y: node.y },
        data: {
          title: node.title,
          description: node.description,
          detail: node.detail,
          icon: node.icon,
          accent: node.accent,
          joined: edges.flatMap((edge) => [
            ...(edge.source === node.id && edge.sourceHandle ? [edge.sourceHandle] : []),
            ...(edge.target === node.id && edge.targetHandle ? [edge.targetHandle] : []),
          ]),
        },
        draggable: false,
      })),
    [block.nodes, edges],
  );

  const selectedNode = nodes.find((node) => node.id === selectedId);

  return (
    <figure
      className="lesson-interactive-architecture"
      aria-labelledby={`interactive-architecture-title-${id}`}
    >
      <figcaption className="lesson-visual-caption">
        <h3 id={`interactive-architecture-title-${id}`}>{block.title}</h3>
        <p>{block.description}</p>
      </figcaption>
      <div className="lesson-flow-canvas" role="group" aria-label={block.title}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.12 }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable
          // A still picture: the page scrolls past it, and nothing in it pans or zooms.
          panOnDrag={false}
          zoomOnScroll={false}
          zoomOnPinch={false}
          zoomOnDoubleClick={false}
          preventScrolling={false}
          onNodeClick={(_, node) => setSelectedId(node.id)}
        />
      </div>
      <div className="lesson-flow-mobile-list" aria-label="Architecture components">
        {nodes.map((node) => (
          <button
            type="button"
            key={node.id}
            className="lesson-flow-mobile-item"
            data-accent={node.data.accent}
            aria-pressed={selectedId === node.id}
            onClick={() => setSelectedId(node.id)}
          >
            <span>
              <VisualIcon name={node.data.icon} size={20} />
            </span>
            <span>
              <strong>{node.data.title}</strong>
              <small>{node.data.description}</small>
            </span>
          </button>
        ))}
      </div>
      {selectedNode ? (
        <div className="lesson-flow-inspector" aria-live="polite">
          <h4>{selectedNode.data.title}</h4>
          <p>{selectedNode.data.detail || selectedNode.data.description}</p>
        </div>
      ) : null}
      <p className="lesson-flow-hint">Select a part to read about it.</p>
    </figure>
  );
}
