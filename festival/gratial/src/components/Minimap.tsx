import React, { useRef } from 'react';
import { GridNodeData } from '../types';
import { getNodeCategory } from '../utils/categories';

interface MinimapProps {
  nodes: GridNodeData[];
  selectedNodeId?: string | null;
  transform: { x: number; y: number; scale: number };
  onCenterViewport: (x: number, y: number) => void;
}

export const Minimap: React.FC<MinimapProps> = ({ 
  nodes, 
  selectedNodeId,
  transform, 
  onCenterViewport 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  if (nodes.length === 0) return null;

  // Find bounds of all nodes
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  nodes.forEach(node => {
    minX = Math.min(minX, node.x);
    minY = Math.min(minY, node.y);
    maxX = Math.max(maxX, node.x + node.width);
    maxY = Math.max(maxY, node.y + (node.isCollapsed ? 100 : 400));
  });

  // Add padding
  const padding = 400;
  minX -= padding;
  minY -= padding;
  maxX += padding;
  maxY += padding;

  const width = Math.max(maxX - minX, 100);
  const height = Math.max(maxY - minY, 100);

  // Minimap dimensions
  const mapWidth = 200;
  const mapHeight = 140;

  // Scale map
  const scaleX = mapWidth / width;
  const scaleY = mapHeight / height;
  const mapScale = Math.min(scaleX, scaleY);

  const renderWidth = width * mapScale;
  const renderHeight = height * mapScale;

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e);
  };

  const updateFromPointer = (e: React.PointerEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - (mapWidth - renderWidth) / 2;
    const y = e.clientY - rect.top - (mapHeight - renderHeight) / 2;

    const targetX = (x / mapScale) + minX;
    const targetY = (y / mapScale) + minY;
    
    onCenterViewport(targetX, targetY);
  };
  
  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.buttons === 1) {
      updateFromPointer(e);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Viewport rect
  const viewportWidth = window.innerWidth / transform.scale;
  const viewportHeight = window.innerHeight / transform.scale;
  const viewportX = -transform.x / transform.scale;
  const viewportY = -transform.y / transform.scale;

  const viewRectX = (viewportX - minX) * mapScale;
  const viewRectY = (viewportY - minY) * mapScale;
  const viewRectW = viewportWidth * mapScale;
  const viewRectH = viewportHeight * mapScale;

  return (
    <div 
      ref={containerRef}
      className="bg-[#FFFBEA] border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col items-center justify-center overflow-hidden relative cursor-crosshair group rounded-md"
      style={{ width: mapWidth, height: mapHeight }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      title="Click and drag to pan viewport"
    >
      {/* Mini Header */}
      <div className="absolute top-1 left-2 pointer-events-none flex items-center justify-between w-[calc(100%-16px)] z-10">
        <span className="font-mono text-[8px] font-bold tracking-widest uppercase text-gray-500">
          RADAR // {nodes.length} NODES
        </span>
      </div>

      <div 
        className="relative" 
        style={{ width: renderWidth, height: renderHeight }}
      >
        {/* Draw edges */}
        {nodes.map(node => {
          const lines: React.ReactNode[] = [];
          if (node.parentId) {
            const parent = nodes.find(n => n.id === node.parentId);
            if (parent) {
              const px = (parent.x + parent.width - minX) * mapScale;
              const py = (parent.y + (parent.isCollapsed ? 50 : 200) - minY) * mapScale;
              const cx = (node.x - minX) * mapScale;
              const cy = (node.y + (node.isCollapsed ? 50 : 200) - minY) * mapScale;
              lines.push(
                <line 
                  key={`line-${node.id}`} 
                  x1={px} 
                  y1={py} 
                  x2={cx} 
                  y2={cy} 
                  stroke={selectedNodeId === node.id ? "#D97706" : "rgba(0,0,0,0.25)"} 
                  strokeWidth={selectedNodeId === node.id ? 2 : 1} 
                />
              );
            }
          }
          if (node.secondaryParentId) {
            const sec = nodes.find(n => n.id === node.secondaryParentId);
            if (sec) {
              const px = (sec.x + sec.width - minX) * mapScale;
              const py = (sec.y + 100 - minY) * mapScale;
              const cx = (node.x - minX) * mapScale;
              const cy = (node.y + 100 - minY) * mapScale;
              lines.push(
                <line 
                  key={`sec-line-${node.id}`} 
                  x1={px} 
                  y1={py} 
                  x2={cx} 
                  y2={cy} 
                  stroke="#7C3AED" 
                  strokeDasharray="2 2"
                  strokeWidth={1} 
                />
              );
            }
          }
          return (
            <svg key={`edge-group-${node.id}`} className="absolute top-0 left-0 overflow-visible pointer-events-none" style={{ width: '100%', height: '100%' }}>
              {lines}
            </svg>
          );
        })}

        {/* Draw nodes */}
        {nodes.map(node => {
          const nx = (node.x - minX) * mapScale;
          const ny = (node.y - minY) * mapScale;
          const nw = node.width * mapScale;
          const nh = (node.isCollapsed ? 120 : 380) * mapScale;
          const isSelected = selectedNodeId === node.id;
          const category = getNodeCategory(node, nodes);

          return (
            <div 
              key={node.id} 
              className={`absolute rounded-[1px] pointer-events-none transition-colors ${
                isSelected 
                  ? 'ring-2 ring-black z-10' 
                  : ''
              }`}
              style={{
                left: nx,
                top: ny,
                width: Math.max(nw, 4),
                height: Math.max(nh, 4),
                backgroundColor: isSelected ? '#000000' : category.color,
                boxShadow: isSelected ? `0 0 0 2px ${category.color}` : 'none'
              }}
            />
          );
        })}

        {/* Viewport rect */}
        <div 
          className="absolute border-[1.5px] border-red-500 bg-red-500/10 pointer-events-none transition-all duration-75 shadow-xs"
          style={{
            left: viewRectX,
            top: viewRectY,
            width: Math.max(viewRectW, 6),
            height: Math.max(viewRectH, 6)
          }}
        />
      </div>
    </div>
  );
};
