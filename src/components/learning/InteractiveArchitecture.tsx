'use client';

import { useId, useMemo, useState } from 'react';
import '@xyflow/react/style.css';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  type Node,
  type NodeProps,
  type Edge,
} from '@xyflow/react';
import type { LessonBlock } from '@/content/lessons';
import { VisualIcon, type VisualIconName } from './visual-icons';

type InteractiveBlock = Extract<LessonBlock, { type: 'interactive_diagram' }>;
type NodeData = {
  title: string;
  description: string;
  detail?: string;
  icon: VisualIconName;
  accent: string;
};
type LessonNode = Node<NodeData>;

function LessonFlowNode({ data, selected }: NodeProps<LessonNode>) {
  return (
    <div className="lesson-flow-node" data-accent={data.accent} data-selected={selected ? 'true' : 'false'}>
      <Handle type="target" position={Position.Top} className="lesson-flow-handle"/>
      <span className="lesson-flow-node-icon"><VisualIcon name={data.icon} size={19}/></span>
      <strong>{data.title}</strong>
      <p>{data.description}</p>
      <Handle type="source" position={Position.Bottom} className="lesson-flow-handle"/>
    </div>
  );
}

const nodeTypes = { lessonNode: LessonFlowNode };

export function InteractiveArchitecture({ block }: { block: InteractiveBlock }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [selectedId, setSelectedId] = useState(block.nodes[0]?.id ?? '');
  const nodes = useMemo<LessonNode[]>(() => block.nodes.map((node) => ({
    id: node.id,
    type: 'lessonNode',
    position: { x: node.x, y: node.y },
    data: {
      title: node.title,
      description: node.description,
      detail: node.detail,
      icon: node.icon,
      accent: node.accent,
    },
    draggable: false,
  })), [block.nodes]);

  const edges = useMemo<Edge[]>(() => block.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label,
    animated: edge.animated ?? false,
    type: 'smoothstep',
    markerEnd: { type: MarkerType.ArrowClosed, color: edge.style === 'dashed' ? '#94a3b8' : '#60a5fa' },
    style: {
      stroke: edge.style === 'dashed' ? '#94a3b8' : '#60a5fa',
      strokeWidth: 1.8,
      ...(edge.style === 'dashed' ? { strokeDasharray: '6 5' } : {}),
    },
    labelStyle: { fill: '#cbd5e1', fontSize: 10, fontWeight: 600 },
    labelBgStyle: { fill: '#10151f', fillOpacity: 0.94 },
  })), [block.edges]);

  const selectedNode = nodes.find((node) => node.id === selectedId);

  return (
    <figure className="lesson-interactive-architecture" aria-labelledby={`interactive-architecture-title-${id}`}>
      <figcaption className="lesson-visual-caption">
        <span className="lesson-visual-kicker">Explore the architecture</span>
        <h3 id={`interactive-architecture-title-${id}`}>{block.title}</h3>
        <p>{block.description}</p>
      </figcaption>
      <div className="lesson-flow-canvas" role="group" aria-label={block.title}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.35}
          maxZoom={1.6}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable
          onNodeClick={(_, node) => setSelectedId(node.id)}
        >
          <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="#34445a"/>
          <Controls showInteractive={false}/>
          <MiniMap
            pannable
            zoomable
            nodeColor={(node) => {
              const data = node.data as NodeData;
              return ({blue:'#3b82f6',teal:'#14b8a6',green:'#22c55e',violet:'#8b5cf6',amber:'#f59e0b',rose:'#f43f5e'}[data.accent] ?? '#64748b');
            }}
            maskColor="rgba(8, 13, 22, 0.72)"
          />
        </ReactFlow>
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
            <span><VisualIcon name={node.data.icon} size={20}/></span>
            <span><strong>{node.data.title}</strong><small>{node.data.description}</small></span>
          </button>
        ))}
      </div>
      {selectedNode ? (
        <div className="lesson-flow-inspector" aria-live="polite">
          <span className="lesson-visual-kicker">Selected component</span>
          <h4>{selectedNode.data.title}</h4>
          <p>{selectedNode.data.detail || selectedNode.data.description}</p>
        </div>
      ) : null}
      <p className="lesson-flow-hint">Select a component to inspect it. Use the controls or trackpad to pan and zoom.</p>
    </figure>
  );
}
