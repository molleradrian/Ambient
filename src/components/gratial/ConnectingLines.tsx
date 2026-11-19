import React from 'react';
import { GridNodeData } from './types';

interface ConnectingLinesProps {
  nodes: GridNodeData[];
  selectedNodeId?: string | null;
  hoveredNodeId?: string | null;
  audioActive?: boolean;
}

export const ConnectingLines: React.FC<ConnectingLinesProps> = ({ 
  nodes, 
  selectedNodeId,
  hoveredNodeId,
  audioActive = false
}) => {
  // Compute set of edge IDs that belong to the active ancestry path of the selected or hovered node
  const activeNodeId = hoveredNodeId || selectedNodeId;
  const activeLineIds = new Set<string>();

  if (activeNodeId) {
    let curr: string | undefined = activeNodeId;
    while (curr) {
      const node = nodes.find(n => n.id === curr);
      if (!node) break;
      if (node.parentId) {
        activeLineIds.add(`${node.parentId}->${node.id}`);
        curr = node.parentId;
      } else {
        break;
      }
    }
  }

  const renderConnection = (
    fromNode: GridNodeData, 
    toNode: GridNodeData, 
    isBridge: boolean = false
  ) => {
    const isDirectActive = activeLineIds.has(`${fromNode.id}->${toNode.id}`);
    
    // Parent connection point: right side, centered estimation (collapsed cards are ~80px, expanded ~220px)
    const startX = fromNode.x + fromNode.width;
    const startY = fromNode.y + (fromNode.isCollapsed ? 50 : 200);

    // Child connection point: left side
    const endX = toNode.x;
    const endY = toNode.y + (toNode.isCollapsed ? 50 : 200);

    // Calculate bezier control points with adaptive curve curvature based on distance
    const dist = Math.max(Math.abs(endX - startX), 100);
    const curvature = Math.min(dist * 0.5, 300);
    const cp1X = startX + curvature;
    const cp1Y = startY;
    const cp2X = endX - curvature;
    const cp2Y = endY;

    const pathD = `M ${startX} ${startY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${endX} ${endY}`;
    const lineKey = `line-${fromNode.id}-${toNode.id}`;

    let strokeColor = '#111111';
    let strokeWidth = 2;
    let strokeDasharray = '6 4';
    let markerEnd = 'url(#arrow-default)';

    if (isDirectActive) {
      strokeColor = '#D97706'; // Amber highlight
      strokeWidth = 3.5;
      strokeDasharray = 'none';
      markerEnd = 'url(#arrow-active)';
    } else if (isBridge) {
      strokeColor = '#7C3AED'; // Purple for conceptual bridge
      strokeWidth = 2.5;
      strokeDasharray = '4 4';
      markerEnd = 'url(#arrow-bridge)';
    } else if (audioActive) {
      strokeColor = '#00D4FF'; // Cyber cyan audio reactive pulse
      strokeWidth = 2.5;
      strokeDasharray = '8 4';
    }

    return (
      <g key={lineKey}>
        {/* Halo for active path */}
        {isDirectActive && (
          <path
            d={pathD}
            fill="none"
            stroke="#FEF3C7"
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.8}
          />
        )}

        {/* Main curve */}
        <path
          d={pathD}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={strokeDasharray}
          strokeLinecap="round"
          markerEnd={markerEnd}
        />

        {/* Port origin circle */}
        <circle 
          cx={startX} 
          cy={startY} 
          r={isDirectActive ? 5 : 3.5} 
          fill={strokeColor} 
          stroke="#fff" 
          strokeWidth={1.5} 
        />

        {/* Port destination circle */}
        <circle 
          cx={endX} 
          cy={endY} 
          r={isDirectActive ? 5 : 3.5} 
          fill={strokeColor} 
          stroke="#fff" 
          strokeWidth={1.5} 
        />
      </g>
    );
  };

  return (
    <svg 
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'visible'
      }}
    >
      <defs>
        {/* Default Arrow */}
        <marker
          id="arrow-default"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#111111" />
        </marker>

        {/* Active Lineage Arrow */}
        <marker
          id="arrow-active"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
        </marker>

        {/* Conceptual Bridge Arrow */}
        <marker
          id="arrow-bridge"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#7C3AED" />
        </marker>
      </defs>

      {nodes.map(node => {
        const elements: React.ReactNode[] = [];
        
        // Primary parent edge
        if (node.parentId) {
          const parent = nodes.find(n => n.id === node.parentId);
          if (parent) {
            elements.push(renderConnection(parent, node, false));
          }
        }

        // Secondary parent edge (Bridge connection)
        if (node.secondaryParentId) {
          const secParent = nodes.find(n => n.id === node.secondaryParentId);
          if (secParent) {
            elements.push(renderConnection(secParent, node, true));
          }
        }

        return elements;
      })}
    </svg>
  );
};

