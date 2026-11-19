import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Search, 
  Play, 
  Sparkles, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Home, 
  Plus, 
  Maximize2, 
  Layers, 
  BookOpen, 
  Clock, 
  Trash2, 
  ExternalLink, 
  Download, 
  GitMerge, 
  X, 
  Compass, 
  Check,
  Disc,
  Image,
  Database,
  Radio,
  Share2
} from 'lucide-react';
import { GridNodeData, ResearchItem, TopicPreset } from './types';
import { NodeCard } from './NodeCard';
import { ConnectingLines } from './ConnectingLines';
import { Minimap } from './Minimap';

const NODE_WIDTH = 400;

const TOPIC_PRESETS: TopicPreset[] = [
  {
    id: 'ambient-nexus',
    name: 'Ambient OS Nexus',
    description: 'Suno audio lattices, festival visual projections, cybernetic vaults, and Animus telemetry.',
    seedPrompt: 'Ambient Cybernetic Operating System',
    starters: [
      'Ambient Cybernetic Operating System',
      'Emergence of One Acoustic Lattice',
      'Liquid Sunlight Dreams Synthesis',
      'Festival VJ Projection & Chroma Matrix',
      'Local Animus Cognitive Vault',
      'Real-Time Spatial Node Architecture'
    ]
  },
  {
    id: 'smarthomes',
    name: 'Smart Homes & IoT',
    description: 'Matter protocol, local hubs, ambient presence, and residential grid balancing.',
    seedPrompt: 'SmartHomes',
    starters: [
      'SmartHomes',
      'Matter & Thread Protocol',
      'Home Assistant & Local Hubs',
      'Ambient AI & Presence Sensors',
      'Smart Energy & Grid Optimization',
      'Automated Climate & HVAC Control',
      'Home Security & Privacy'
    ]
  },
  {
    id: 'ai-agents',
    name: 'Autonomous AI Systems',
    description: 'Agentic workflows, sparse attention, retrieval grounding, and alignment boundaries.',
    seedPrompt: 'Autonomous AI Agents',
    starters: [
      'Autonomous AI Agents',
      'Grounding & Search Tools',
      'Sparse Attention Architectures',
      'Model Context Protocol',
      'Multi-Agent Consensus',
      'Safe Alignment Boundaries'
    ]
  },
  {
    id: 'quantum',
    name: 'Quantum Computing',
    description: 'Qubit coherence, fault-tolerant error correction, and quantum algorithms.',
    seedPrompt: 'Quantum Computing',
    starters: [
      'Quantum Computing',
      'Superconducting Qubits',
      'Fault-Tolerant Error Correction',
      'Quantum Supremacy Benchmarks',
      'Variational Quantum Eigensolver'
    ]
  },
  {
    id: 'clean-energy',
    name: 'Sustainable Microgrids',
    description: 'Bidirectional inverters, peak shaving, and decentralized distributed energy.',
    seedPrompt: 'Sustainable Microgrids',
    starters: [
      'Sustainable Microgrids',
      'Bidirectional EV Charging (V2G)',
      'Flow Battery Storage',
      'Dynamic Frequency Regulation',
      'Decentralized Virtual Power Plants'
    ]
  }
];

interface SpatialCanvasViewProps {
  plannerTracks?: any[];
  vaultItems?: any[];
  audioActive?: boolean;
}

export default function SpatialCanvasView({
  plannerTracks = [],
  vaultItems = [],
  audioActive = false
}: SpatialCanvasViewProps) {
  const [currentPreset, setCurrentPreset] = useState<TopicPreset>(TOPIC_PRESETS[0]);
  const [showPresetMenu, setShowPresetMenu] = useState(false);

  // Nodes state with local persistence
  const [nodes, setNodes] = useState<GridNodeData[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('gratial_canvas_nodes');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return [];
  });

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [topSearchQuery, setTopSearchQuery] = useState('');
  const [bridgeSourceId, setBridgeSourceId] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Research Journal State
  const [researchJournal, setResearchJournal] = useState<ResearchItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('gratial_research_journal');
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return [];
  });
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [journalSearch, setJournalSearch] = useState('');
  
  // Canvas Transform State
  const [transform, setTransform] = useState({ 
    x: typeof window !== 'undefined' ? window.innerWidth / 2 - 200 : 0, 
    y: typeof window !== 'undefined' ? window.innerHeight / 2 - 250 : 0, 
    scale: typeof window !== 'undefined' && window.innerWidth < 768 ? 0.7 : 0.85 
  });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartInfo = useRef({ x: 0, y: 0, transformX: 0, transformY: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Node dragging state
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const nodeDragStartInfo = useRef({ x: 0, y: 0, nodeX: 0, nodeY: 0 });

  // Save nodes to localStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem('gratial_canvas_nodes', JSON.stringify(nodes));
    } catch {}
  }, [nodes]);

  // Panning Support
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.target === containerRef.current || (e.target as HTMLElement).classList.contains('canvas-bg')) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
      dragStartInfo.current = {
        x: e.clientX,
        y: e.clientY,
        transformX: transform.x,
        transformY: transform.y,
      };
      // Clicking background deselects node and cancels bridge mode
      setSelectedNodeId(null);
      if (bridgeSourceId) setBridgeSourceId(null);
      e.preventDefault();
    }
  };

  const handleNodePointerDown = (e: React.PointerEvent, nodeId: string) => {
    e.stopPropagation();
    setSelectedNodeId(nodeId);

    // If in bridge mode and clicked another node, trigger bridge synthesis!
    if (bridgeSourceId && bridgeSourceId !== nodeId) {
      completeBridgeSynthesis(bridgeSourceId, nodeId);
      setBridgeSourceId(null);
      return;
    }

    const node = nodes.find(n => n.id === nodeId);
    if (!node || node.isPinned) return; // pinned nodes cannot be dragged

    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingNodeId(nodeId);
    nodeDragStartInfo.current = {
      x: e.clientX,
      y: e.clientY,
      nodeX: node.x,
      nodeY: node.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDragging) {
      const dx = e.clientX - dragStartInfo.current.x;
      const dy = e.clientY - dragStartInfo.current.y;
      setTransform(prev => ({
        ...prev,
        x: dragStartInfo.current.transformX + dx,
        y: dragStartInfo.current.transformY + dy,
      }));
    } else if (draggingNodeId) {
      const dx = (e.clientX - nodeDragStartInfo.current.x) / transform.scale;
      const dy = (e.clientY - nodeDragStartInfo.current.y) / transform.scale;
      setNodes(prev => prev.map(n => 
        n.id === draggingNodeId ? { ...n, x: nodeDragStartInfo.current.nodeX + dx, y: nodeDragStartInfo.current.nodeY + dy } : n
      ));
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    setDraggingNodeId(null);
    if ((e.target as HTMLElement).hasPointerCapture && (e.target as HTMLElement).hasPointerCapture(e.pointerId)) {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    }
  };

  const handleZoom = (delta: number, originX?: number, originY?: number) => {
    setTransform(prev => {
      const newScale = Math.min(Math.max(0.25, prev.scale + delta), 2.5);
      
      if (originX === undefined || originY === undefined) {
        originX = window.innerWidth / 2;
        originY = window.innerHeight / 2;
      }

      const scaleRatio = newScale / prev.scale;
      const newX = originX - (originX - prev.x) * scaleRatio;
      const newY = originY - (originY - prev.y) * scaleRatio;

      return { x: newX, y: newY, scale: newScale };
    });
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const zoomFactor = -e.deltaY * 0.002;
      handleZoom(zoomFactor, e.clientX, e.clientY);
    } else {
      setTransform(prev => ({
        ...prev,
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY,
      }));
    }
  };

  const centerOnPosition = useCallback((x: number, y: number) => {
    const hw = window.innerWidth / 2;
    const hh = window.innerHeight / 2;
    setTransform(prev => ({
      ...prev,
      x: hw - x * prev.scale - (NODE_WIDTH / 2) * prev.scale,
      y: hh - y * prev.scale - 200 * prev.scale
    }));
  }, []);

  const handleCenterViewport = useCallback((x: number, y: number) => {
    const hw = window.innerWidth / 2;
    const hh = window.innerHeight / 2;
    setTransform(prev => ({
      ...prev,
      x: hw - x * prev.scale,
      y: hh - y * prev.scale
    }));
  }, []);

  // Keyboard Shortcuts handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (bridgeSourceId) setBridgeSourceId(null);
        if (isJournalOpen) setIsJournalOpen(false);
        if (showPresetMenu) setShowPresetMenu(false);
        setSelectedNodeId(null);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        // Only if not inside an input/textarea
        const tag = (e.target as HTMLElement).tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && selectedNodeId) {
          handleDelete(selectedNodeId);
          setSelectedNodeId(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [bridgeSourceId, isJournalOpen, showPresetMenu, selectedNodeId, nodes]);

  // Generate Node with options (mode, context)
  const generateNode = async (
    prompt: string, 
    x: number, 
    y: number, 
    parentId?: string, 
    isRegenerationOf?: string,
    mode?: 'standard' | 'deep-dive' | 'contrast' | 'practical'
  ) => {
    const id = isRegenerationOf || `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const parentNode = parentId ? nodes.find(n => n.id === parentId) : undefined;
    const contextPrompt = parentNode ? parentNode.prompt : undefined;
    
    if (isRegenerationOf) {
      setNodes(prev => prev.map(n => n.id === id ? { ...n, status: 'generating' } : n));
    } else {
      const parentNode = parentId ? nodes.find(n => n.id === parentId) : null;
      const presetId = parentNode?.presetId || currentPreset.id;
      const category = parentNode?.category || currentPreset.id;

      const newNode: GridNodeData = {
        id, 
        x, 
        y,
        width: NODE_WIDTH,
        prompt,
        text: '',
        prompts: [],
        status: 'generating',
        versionIndex: 0,
        versions: [],
        parentId,
        branchMode: mode || 'standard',
        presetId,
        category,
        createdAt: Date.now()
      };
      setNodes(prev => [...prev, newNode]);
      setSelectedNodeId(id);
    }
    
    setTimeout(() => centerOnPosition(x, y), 60);

    try {
      const res = await fetch('/api/gratial/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt,
          mode: mode || 'standard',
          context: contextPrompt
        }),
      });
      const data = await res.json();
      
      if (data.error) throw new Error(data.error);

      let insertIndex = 0;

      setNodes(prev => prev.map(node => {
        if (node.id === id) {
          insertIndex = isRegenerationOf ? node.versions.length : 0;
          const newVersion = {
            prompt,
            imageUrl: '',
            imageLoading: true,
            text: data.text || 'No text generated',
            prompts: data.prompts || [],
            sources: data.sources || [],
            userNotes: node.userNotes
          };
          
          return {
            ...node,
            status: 'ready',
            versions: isRegenerationOf ? [...node.versions, newVersion] : [newVersion],
            versionIndex: insertIndex,
            text: newVersion.text,
            imageUrl: newVersion.imageUrl,
            prompts: newVersion.prompts,
            sources: newVersion.sources,
          };
        }
        return node;
      }));

      // Record in Research Journal
      const journalItem: ResearchItem = {
        id: `res-${id}-${Date.now()}`,
        nodeId: id,
        topic: prompt,
        timestamp: Date.now(),
        summary: data.text ? data.text.substring(0, 140) + '...' : '',
        sourcesCount: data.sources?.length || 0,
        x,
        y
      };
      setResearchJournal(prev => {
        const updated = [journalItem, ...prev.filter(item => item.topic !== prompt)];
        try {
          localStorage.setItem('gratial_research_journal', JSON.stringify(updated));
        } catch {}
        return updated;
      });

      // Contextual image synthesis
      fetch('/api/gratial/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      }).then(r => r.json()).then(imgData => {
        setNodes(prev => prev.map(node => {
          if (node.id === id) {
            const versions = [...node.versions];
            if (versions[insertIndex]) {
              versions[insertIndex] = { 
                ...versions[insertIndex], 
                imageUrl: imgData.imageUrl || '', 
                imageLoading: false 
              };
            }
            const isCurrentVersion = node.versionIndex === insertIndex;
            return {
              ...node,
              versions,
              ...(isCurrentVersion ? { imageUrl: imgData.imageUrl || '' } : {})
            };
          }
          return node;
        }));
      }).catch(err => {
        console.warn('Image generation skipped:', err);
        setNodes(prev => prev.map(node => {
          if (node.id === id) {
            const versions = [...node.versions];
            if (versions[insertIndex]) {
              versions[insertIndex] = { ...versions[insertIndex], imageLoading: false };
            }
            return { ...node, versions };
          }
          return node;
        }));
      });

    } catch (error) {
      console.error("Failed to generate node content:", error);
      setNodes(prev => prev.map(node => node.id === id ? { ...node, status: 'error' } : node));
    }
  };

  // Complete cross-domain bridge synthesis
  const completeBridgeSynthesis = async (sourceId: string, targetId: string) => {
    const sourceNode = nodes.find(n => n.id === sourceId);
    const targetNode = nodes.find(n => n.id === targetId);
    if (!sourceNode || !targetNode) return;

    const bridgePrompt = `${sourceNode.prompt} ⟷ ${targetNode.prompt}`;
    
    // Position bridge node centrally between the two or offset nicely
    const midX = Math.max(sourceNode.x, targetNode.x) + NODE_WIDTH + 300;
    const midY = (sourceNode.y + targetNode.y) / 2;

    const bridgeId = `bridge-${Date.now()}`;
    const newBridgeNode: GridNodeData = {
      id: bridgeId,
      x: midX,
      y: midY,
      width: NODE_WIDTH,
      prompt: bridgePrompt,
      text: '',
      prompts: [],
      status: 'generating',
      versionIndex: 0,
      versions: [],
      parentId: sourceId,
      secondaryParentId: targetId,
      isBridgeNode: true,
      category: 'bridge',
      presetId: 'bridge',
      createdAt: Date.now()
    };

    setNodes(prev => [...prev, newBridgeNode]);
    setSelectedNodeId(bridgeId);
    setTimeout(() => centerOnPosition(midX, midY), 60);

    try {
      const res = await fetch('/api/gratial/bridge-synthesis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicA: sourceNode.prompt,
          topicB: targetNode.prompt
        })
      });
      const data = await res.json();
      const version = {
        prompt: bridgePrompt,
        text: data.text || 'Conceptual bridge synthesized.',
        prompts: data.prompts || [],
        sources: data.sources || [],
        imageLoading: false
      };

      setNodes(prev => prev.map(n => n.id === bridgeId ? {
        ...n,
        status: 'ready',
        text: version.text,
        prompts: version.prompts,
        sources: version.sources,
        versions: [version],
        versionIndex: 0
      } : n));
    } catch (err) {
      console.error('Bridge synthesis error:', err);
      setNodes(prev => prev.map(n => n.id === bridgeId ? { ...n, status: 'error' } : n));
    }
  };

  const handleSearchSubmit = (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const queryToUse = (customQuery || searchQuery).trim();
    if (!queryToUse) return;
    
    generateNode(queryToUse, 0, 0);
    setSearchQuery('');
  };

  const handleTopSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topSearchQuery.trim()) return;

    let maxX = 0;
    nodes.forEach(n => { if (n.x > maxX) maxX = n.x; });
    const spawnX = nodes.length > 0 ? maxX + NODE_WIDTH + 350 : 0;
    const spawnY = 0;

    generateNode(topSearchQuery.trim(), spawnX, spawnY);
    setTopSearchQuery('');
  };

  const handleExpand = (prompt: string, parentId: string) => {
    const parent = nodes.find(n => n.id === parentId);
    if (!parent) return;
    
    const newX = parent.x + parent.width + 380;
    const initialOffset = Math.random() > 0.5 ? 180 : -180;
    let newY = parent.y + initialOffset;
    const estimatedHeight = 650;
    
    let isOccupied = true;
    let offsetMultiplier = 1;
    let direction = Math.random() > 0.5 ? 1 : -1;
    
    while (isOccupied) {
      isOccupied = nodes.some(n => 
        Math.abs(n.x - newX) < 220 &&
        Math.abs(n.y - newY) < estimatedHeight
      );
      
      if (isOccupied) {
        newY = parent.y + initialOffset + (estimatedHeight * offsetMultiplier * direction);
        direction *= -1;
        if (direction === 1) offsetMultiplier++;
      }
    }
    
    generateNode(prompt, newX, newY, parentId);
  };

  const handleRegenerate = (nodeId: string, mode?: 'standard' | 'deep-dive' | 'contrast' | 'practical') => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      generateNode(node.prompt, node.x, node.y, node.parentId, nodeId, mode);
    }
  };

  const handleDelete = (nodeId: string) => {
    const getDescendants = (id: string, allNodes: GridNodeData[]): string[] => {
      const children = allNodes.filter(n => n.parentId === id || n.secondaryParentId === id).map(n => n.id);
      let desc = [...children];
      for (const childId of children) {
        desc = [...desc, ...getDescendants(childId, allNodes)];
      }
      return desc;
    };
    
    const toDelete = [nodeId, ...getDescendants(nodeId, nodes)];
    setNodes(prev => prev.filter(n => !toDelete.includes(n.id)));
    if (selectedNodeId === nodeId) setSelectedNodeId(null);
  };

  const handleToggleCollapse = (nodeId: string) => {
    setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, isCollapsed: !n.isCollapsed } : n));
  };

  const handleTogglePin = (nodeId: string) => {
    setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, isPinned: !n.isPinned } : n));
  };

  const handleUpdateNotes = (nodeId: string, notesText: string) => {
    setNodes(prev => prev.map(n => {
      if (n.id === nodeId) {
        const versions = [...n.versions];
        if (versions[n.versionIndex]) {
          versions[n.versionIndex] = { ...versions[n.versionIndex], userNotes: notesText };
        }
        return { ...n, userNotes: notesText, versions };
      }
      return n;
    }));
  };

  const handleCollapseAndRestructure = () => {
    if (nodes.length <= 1) return;

    // Deduplicate symmetrical nodes based on prompt
    const seenPrompts = new Map<string, GridNodeData>();
    nodes.forEach(node => {
      const cleanPrompt = node.prompt.toLowerCase().replace(/[^a-z0-9]/g, '').trim();
      let existingMatchKey = Array.from(seenPrompts.keys()).find(key => 
        key === cleanPrompt || (key.length > 5 && cleanPrompt.includes(key)) || (cleanPrompt.length > 5 && key.includes(cleanPrompt))
      );

      if (existingMatchKey) {
        const existing = seenPrompts.get(existingMatchKey)!;
        existing.versions = [...existing.versions, ...node.versions];
        if (node.sources && node.sources.length > 0) {
          existing.sources = [...(existing.sources || []), ...node.sources];
        }
      } else {
        seenPrompts.set(cleanPrompt, { ...node });
      }
    });

    const uniqueNodes = Array.from(seenPrompts.values());
    const rootNodes = uniqueNodes.filter(n => !n.parentId || !uniqueNodes.some(p => p.id === n.parentId));
    const restructured: GridNodeData[] = [];

    const layoutSubtree = (parentId: string | undefined, depth: number, startY: number): number => {
      const children = uniqueNodes.filter(n => n.parentId === parentId || (depth === 0 && !n.parentId && rootNodes.includes(n)));
      
      if (depth === 0) {
        let currentY = 0;
        rootNodes.forEach((root, idx) => {
          const placedRoot = {
            ...root,
            x: 0,
            y: idx * 720
          };
          restructured.push(placedRoot);
          currentY = layoutSubtree(root.id, depth + 1, placedRoot.y - 300);
        });
        return currentY;
      }

      let nextY = startY;
      children.forEach((child, idx) => {
        const parentNode = restructured.find(n => n.id === parentId) || uniqueNodes.find(n => n.id === parentId);
        const parentX = parentNode ? parentNode.x : 0;
        const parentY = parentNode ? parentNode.y : 0;

        const placedChild = {
          ...child,
          x: parentX + 480,
          y: parentY + (idx - Math.floor(children.length / 2)) * 420
        };
        restructured.push(placedChild);
        nextY = layoutSubtree(child.id, depth + 1, placedChild.y);
      });

      return nextY;
    };

    if (rootNodes.length > 0) {
      layoutSubtree(undefined, 0, 0);
    } else {
      uniqueNodes.forEach((node, idx) => {
        restructured.push({
          ...node,
          x: (idx % 3) * 500,
          y: Math.floor(idx / 3) * 650
        });
      });
    }

    setNodes(restructured);
    if (restructured.length > 0) {
      centerOnPosition(restructured[0].x, restructured[0].y);
    }
  };

  const handleExportMarkdown = () => {
    let md = `# Gratial Spatial Knowledge Tree\n`;
    md += `*Synthesized with Gemini 3.8 Flash & Grounded Web Sources*\n\n`;
    md += `Export Date: ${new Date().toLocaleString()}\n`;
    md += `Total Concept Nodes: ${nodes.length}\n\n---\n\n`;

    nodes.forEach((node, i) => {
      const v = node.versions[node.versionIndex] || node;
      md += `## [${i + 1}] ${node.prompt}\n`;
      if (node.parentId) {
        const parent = nodes.find(n => n.id === node.parentId);
        md += `*Branches from: **${parent?.prompt || 'Root'}***\n\n`;
      }
      md += `${v.text}\n\n`;
      if (node.userNotes) {
        md += `> **Personal Notes:** ${node.userNotes}\n\n`;
      }
      if (v.sources && v.sources.length > 0) {
        md += `**Sources:**\n`;
        v.sources.forEach(s => {
          md += `- [${s.title}](${s.url})\n`;
        });
        md += `\n`;
      }
      md += `---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `gratial-knowledge-${Date.now()}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice('Exported Knowledge Tree as Markdown!');
    setTimeout(() => setExportNotice(null), 3000);
  };

  const setVersion = (nodeId: string, versionIndex: number) => {
    setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, versionIndex } : n));
  };

  // Switch Topic Preset
  const handleSelectPreset = (preset: TopicPreset) => {
    setCurrentPreset(preset);
    setShowPresetMenu(false);
    setNodes([]);
    setTransform({ 
      x: window.innerWidth / 2 - 200, 
      y: window.innerHeight / 2 - 250, 
      scale: window.innerWidth < 768 ? 0.7 : 0.85 
    });
    generateNode(preset.seedPrompt, 0, 0);
  };

  // Auto-initiate seed node on first load if canvas is completely empty
  useEffect(() => {
    if (nodes.length === 0) {
      generateNode(currentPreset.seedPrompt, 0, 0);
    }
  }, []);
  
  const totalChars = nodes.reduce((acc, node) => acc + ((node.versions[node.versionIndex]?.text?.length) || 0), 0);
  const bridgeSourceNode = bridgeSourceId ? nodes.find(n => n.id === bridgeSourceId) : null;

  return (
    <div 
      id="spatial-canvas-container"
      className="relative w-screen h-screen overflow-hidden dot-grid canvas-bg select-none"
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
      style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
    >
      {/* Draggable/Zoomable Canvas Plane */}
      <div 
        id="canvas-viewport"
        className="absolute top-0 left-0 origin-top-left canvas-bg"
        style={{
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          width: '100%',
          height: '100%'
        }}
      >
        <ConnectingLines 
          nodes={nodes} 
          selectedNodeId={selectedNodeId}
          hoveredNodeId={hoveredNodeId}
          audioActive={audioActive}
        />
        {nodes.map((node, index) => (
          <NodeCard 
            key={node.id} 
            index={index}
            node={node} 
            allNodes={nodes}
            isSelected={selectedNodeId === node.id}
            onSelectNode={(id) => setSelectedNodeId(id)}
            onExpand={handleExpand}
            onRegenerate={handleRegenerate}
            onClose={handleDelete}
            setVersion={setVersion}
            onCenterCard={centerOnPosition}
            onToggleCollapse={handleToggleCollapse}
            onTogglePin={handleTogglePin}
            onUpdateNotes={handleUpdateNotes}
            onStartBridge={(id) => setBridgeSourceId(id)}
            onPointerDown={(e) => handleNodePointerDown(e, node.id)}
          />
        ))}
      </div>

      {/* Bridge Mode Active Floating Notification Bar */}
      {bridgeSourceNode && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-40 bg-purple-900 text-white px-5 py-2.5 rounded-full border-2 border-black shadow-[4px_4px_0px_#000] flex items-center gap-3 font-mono text-xs font-bold animate-bounce">
          <GitMerge size={15} className="text-purple-300" />
          <span>Bridging from: "{bridgeSourceNode.prompt}" — Click any other card to synthesize connection</span>
          <button 
            type="button" 
            onClick={() => setBridgeSourceId(null)}
            className="bg-white/20 hover:bg-white/40 p-1 rounded-full cursor-pointer ml-2"
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* Export notification toast */}
      {exportNotice && (
        <div className="absolute top-20 right-6 z-40 bg-emerald-700 text-white px-4 py-2 rounded shadow-[4px_4px_0px_#000] border-2 border-black font-mono text-xs flex items-center gap-2">
          <Check size={14} />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* Top Floating Header & Navigation Bar */}
      <header className="absolute top-4 left-4 right-4 md:top-6 md:left-6 md:right-6 pointer-events-none flex items-center justify-between z-30">
        <div className="flex items-center gap-2 md:gap-3 pointer-events-auto flex-wrap">
          {/* Main Title & Domain Presets Selector */}
          <div className="relative">
            <button
              id="presets-menu-btn"
              type="button"
              onClick={() => setShowPresetMenu(!showPresetMenu)}
              className="bg-white border-2 border-black px-3.5 py-2 shadow-[3px_3px_0px_#000] flex items-center gap-2 rounded-md hover:bg-amber-50 cursor-pointer transition-colors"
            >
              <Home size={15} className="text-black" />
              <span className="font-mono font-bold text-xs tracking-wider uppercase text-black">
                GRATIAL // {currentPreset.name.toUpperCase()}
              </span>
              <Compass size={13} className="text-gray-500" />
            </button>

            {showPresetMenu && (
              <div className="absolute left-0 top-full mt-1.5 w-72 bg-white border-2 border-black rounded shadow-[4px_4px_0px_#000] z-50 p-2 font-mono text-xs">
                <div className="text-[9px] text-gray-500 font-bold uppercase mb-2 px-1">
                  CHOOSE KNOWLEDGE DOMAIN
                </div>
                <div className="space-y-1">
                  {TOPIC_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPreset(p)}
                      className={`w-full text-left p-2 rounded transition-colors cursor-pointer border ${
                        currentPreset.id === p.id 
                          ? 'bg-amber-100 border-black font-bold' 
                          : 'hover:bg-gray-100 border-transparent'
                      }`}
                    >
                      <div className="text-xs text-black">{p.name}</div>
                      <div className="text-[10px] text-gray-500 font-sans line-clamp-1">{p.description}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            id="open-journal-btn"
            onClick={() => setIsJournalOpen(true)}
            className="bg-white border-2 border-black text-[11px] font-mono font-bold px-3 py-2 hover:bg-blue-50 transition-colors shadow-[3px_3px_0px_#000] cursor-pointer rounded-md flex items-center gap-1.5"
            title="Research Journal & Past History"
          >
            <BookOpen size={13} className="text-blue-600" />
            <span className="hidden sm:inline">JOURNAL</span>
            {researchJournal.length > 0 && (
              <span className="bg-blue-600 text-white font-mono text-[9px] px-1.5 py-0.5 rounded-full">
                {researchJournal.length}
              </span>
            )}
          </button>

          {nodes.length > 0 && (
            <button 
              id="export-markdown-btn"
              onClick={handleExportMarkdown}
              className="bg-white border-2 border-black text-[11px] font-mono font-bold px-3 py-2 hover:bg-emerald-50 hover:text-emerald-700 transition-colors shadow-[3px_3px_0px_#000] cursor-pointer rounded-md flex items-center gap-1.5"
              title="Export Full Knowledge Tree as Markdown Document"
            >
              <Download size={13} className="text-emerald-600" />
              <span className="hidden sm:inline">EXPORT MD</span>
            </button>
          )}

          {nodes.length > 1 && (
            <button 
              id="collapse-restructure-btn"
              onClick={handleCollapseAndRestructure}
              className="bg-white border-2 border-black text-[11px] font-mono font-bold px-3 py-2 hover:bg-purple-50 hover:text-purple-700 transition-colors shadow-[3px_3px_0px_#000] cursor-pointer rounded-md flex items-center gap-1.5"
              title="Collapse symmetrical nodes and restructure tree for efficiency"
            >
              <Layers size={13} className="text-purple-600" />
              <span className="hidden sm:inline">RESTRUCTURE</span>
            </button>
          )}

          {nodes.length > 0 && (
            <button 
              id="focus-root-btn"
              onClick={() => {
                if (nodes.length > 0) {
                  centerOnPosition(nodes[0].x, nodes[0].y);
                  setSelectedNodeId(nodes[0].id);
                }
              }}
              className="bg-white border-2 border-black text-[11px] font-mono font-bold px-3 py-2 hover:bg-amber-50 transition-colors shadow-[3px_3px_0px_#000] cursor-pointer rounded-md flex items-center gap-1.5"
              title="Focus on Root Node"
            >
              <Maximize2 size={13} />
              <span className="hidden sm:inline">ROOT</span>
            </button>
          )}

          {nodes.length > 0 && (
            <button 
              id="reset-canvas-btn"
              onClick={() => {
                if (window.confirm("Reset spatial canvas and start clean?")) {
                  setNodes([]);
                  setTransform({ 
                    x: window.innerWidth / 2 - 200, 
                    y: window.innerHeight / 2 - 250, 
                    scale: window.innerWidth < 768 ? 0.7 : 0.85 
                  });
                }
              }}
              className="bg-white border-2 border-black text-[11px] font-mono font-bold px-3 py-2 hover:bg-red-50 hover:text-red-600 transition-colors shadow-[3px_3px_0px_#000] cursor-pointer rounded-md flex items-center gap-1.5"
              title="Reset Knowledge Canvas"
            >
              <RotateCcw size={13} />
              <span className="hidden sm:inline">RESET</span>
            </button>
          )}
          {/* Quick Inject Ambient Lattices Button Row */}
          <div className="flex items-center gap-1.5 border-l-2 border-black pl-2">
            <button
              onClick={() => {
                const track = (plannerTracks && plannerTracks[0]) || {
                  id: 'liquid_sunlight',
                  title: 'Liquid Sunlight Dreams',
                  bpm: 140,
                  harmonicKey: '8A',
                  audioUrl: 'https://cdn1.suno.ai/d7401158-c3d4-45bf-b18b-91efc2a0dcdd.mp3'
                };
                const newNode: GridNodeData = {
                  id: `node_suno_${Date.now()}`,
                  x: (nodes[0]?.x || 0) + 480,
                  y: (nodes[0]?.y || 0) + (nodes.length * 90),
                  width: NODE_WIDTH,
                  prompt: `Sonic Lattice: ${track.title}`,
                  text: `**${track.title}** is indexed directly from the sovereign Suno catalog.\n\nOperating at **${track.bpm || 140} BPM** in Harmonic Key **${track.harmonicKey || '8A'}**, this track anchors the cybernetic audio plane in Ambient OS.`,
                  prompts: ['Harmonic Frequency Modulation', 'Psytrance Stem Decomposition', 'Dynamic Floor Synchronization'],
                  status: 'ready',
                  versionIndex: 0,
                  versions: [{
                    prompt: `Sonic Lattice: ${track.title}`,
                    text: `**${track.title}** operates in key ${track.harmonicKey || '8A'} at ${track.bpm || 140} BPM.`,
                    prompts: ['Harmonic Frequency Modulation', 'Stem Matrix']
                  }],
                  audioUrl: track.audioUrl,
                  harmonicKey: track.harmonicKey,
                  bpm: track.bpm,
                  entityType: 'suno_track',
                  category: 'ambient-nexus',
                  createdAt: Date.now()
                };
                setNodes(prev => [...prev, newNode]);
                centerOnPosition(newNode.x, newNode.y);
                setSelectedNodeId(newNode.id);
              }}
              className="bg-[#00D4FF]/10 text-cyan-800 border-2 border-black text-[10px] font-mono font-bold px-2.5 py-1.5 hover:bg-[#00D4FF] hover:text-black transition-all shadow-[2px_2px_0px_#000] cursor-pointer rounded flex items-center gap-1"
              title="Inject active Suno track to Spatial Canvas"
            >
              <Disc size={12} className="text-cyan-700" />
              <span className="hidden md:inline">+ SUNO TRACK</span>
            </button>

            <button
              onClick={() => {
                const newNode: GridNodeData = {
                  id: `node_photo_${Date.now()}`,
                  x: (nodes[0]?.x || 0) + 480,
                  y: (nodes[0]?.y || 0) - 260,
                  width: NODE_WIDTH,
                  prompt: 'Festival Chroma Matrix',
                  text: `**Festival Chroma Matrix** projects optical reality into the cybernetic memory banks.\n\nFrames extracted from Google Photos archives feed the VJ projection shader and spatial layout engine.`,
                  prompts: ['Optical Coherence Calibration', 'Chroma Feedback Loop', 'Ambient Screen Mesh'],
                  status: 'ready',
                  versionIndex: 0,
                  versions: [{
                    prompt: 'Festival Chroma Matrix',
                    text: 'Optical reality projection from Google Photos.',
                    prompts: ['Chroma Feedback Loop']
                  }],
                  imageUrl: '/festival/IMG_20240804_184711.jpg',
                  entityType: 'festival_photo',
                  category: 'ambient-nexus',
                  createdAt: Date.now()
                };
                setNodes(prev => [...prev, newNode]);
                centerOnPosition(newNode.x, newNode.y);
                setSelectedNodeId(newNode.id);
              }}
              className="bg-purple-100 text-purple-900 border-2 border-black text-[10px] font-mono font-bold px-2.5 py-1.5 hover:bg-purple-300 transition-all shadow-[2px_2px_0px_#000] cursor-pointer rounded flex items-center gap-1"
              title="Inject Festival Google Photo to Spatial Canvas"
            >
              <Image size={12} className="text-purple-700" />
              <span className="hidden md:inline">+ FESTIVAL PHOTO</span>
            </button>

            <button
              onClick={() => {
                const frag = (vaultItems && vaultItems[0]) || {
                  name: 'LEGENDARY_COMPONENT_X1',
                  district: 'WATSON_DISTRICT',
                  fragment: 'MEM_FRAG_882'
                };
                const newNode: GridNodeData = {
                  id: `node_vault_${Date.now()}`,
                  x: (nodes[0]?.x || 0) - 480,
                  y: (nodes[0]?.y || 0) + 120,
                  width: NODE_WIDTH,
                  prompt: `Vault Anchor: ${frag.name}`,
                  text: `**${frag.name}** is an extracted genetic memory fragment retrieved from **${frag.district}**.\n\nIntegrity rated at 99.1%. Serves as a local vault knowledge anchor.`,
                  prompts: ['Cryptographic Decoupling', 'Sub-Memory Restoration', 'Animus Synthesis'],
                  status: 'ready',
                  versionIndex: 0,
                  versions: [{
                    prompt: `Vault Anchor: ${frag.name}`,
                    text: `Memory fragment ${frag.fragment} from ${frag.district}.`,
                    prompts: ['Animus Synthesis']
                  }],
                  entityType: 'vault_fragment',
                  category: 'ambient-nexus',
                  createdAt: Date.now()
                };
                setNodes(prev => [...prev, newNode]);
                centerOnPosition(newNode.x, newNode.y);
                setSelectedNodeId(newNode.id);
              }}
              className="bg-amber-100 text-amber-900 border-2 border-black text-[10px] font-mono font-bold px-2.5 py-1.5 hover:bg-amber-300 transition-all shadow-[2px_2px_0px_#000] cursor-pointer rounded flex items-center gap-1"
              title="Inject Local Vault fragment to Spatial Canvas"
            >
              <Database size={12} className="text-amber-700" />
              <span className="hidden md:inline">+ VAULT ANCHOR</span>
            </button>
            {/* Export / Backup Entire Topology as JSON */}
            <button
              onClick={() => {
                const payload = {
                  appName: 'Ambient OS // Gratial Spatial Matrix',
                  exportedAt: new Date().toISOString(),
                  nodeCount: nodes.length,
                  preset: currentPreset,
                  nodes,
                  journal: researchJournal
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Spatial_Matrix_Topology_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                setExportNotice('Exported Spatial Topology JSON successfully.');
                setTimeout(() => setExportNotice(null), 3500);
              }}
              className="bg-emerald-100 text-emerald-900 border-2 border-black text-[10px] font-mono font-bold px-2 py-1.5 hover:bg-emerald-300 transition-all shadow-[2px_2px_0px_#000] cursor-pointer rounded flex items-center gap-1"
              title="Export complete Spatial Topology JSON"
            >
              <Share2 size={12} className="text-emerald-700" />
              <span className="hidden lg:inline">SAVE TOPOLOGY</span>
            </button>
          </div>
        </div>

        {/* Top Search / Add Concept input */}
        {nodes.length > 0 && (
          <div className="pointer-events-auto flex items-center gap-2">
            <form 
              onSubmit={handleTopSearchSubmit}
              className="bg-white border-2 border-black px-3 py-1.5 shadow-[3px_3px_0px_#000] rounded-md flex items-center gap-2 max-w-xs md:max-w-md"
            >
              <Search size={14} className="text-gray-400 shrink-0" />
              <input
                id="top-search-input"
                type="text"
                placeholder="Explore new topic..."
                value={topSearchQuery}
                onChange={(e) => setTopSearchQuery(e.target.value)}
                className="font-sans text-xs outline-none bg-transparent w-32 sm:w-44 md:w-56"
              />
              <button
                type="submit"
                id="top-search-submit"
                className="bg-black text-white hover:bg-gray-800 p-1 rounded font-mono text-[10px] uppercase font-bold cursor-pointer"
                title="Add Concept Node"
              >
                <Plus size={14} />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Suggested Quick Starter Topics Banner (Visible when empty) */}
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-4 z-20">
          <div className="text-center mb-6 pointer-events-auto">
            <div className="inline-flex items-center gap-2 bg-amber-100 border-2 border-black px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest mb-3 shadow-[2px_2px_0px_#000]">
              <Sparkles size={12} />
              Infinite Spatial Knowledge Engine
            </div>
            <h1 className="font-tomorrow font-bold text-4xl md:text-6xl tracking-tight text-black">
              {currentPreset.name.toUpperCase()}
            </h1>
            <p className="font-mono text-xs md:text-sm text-gray-600 mt-2 max-w-md mx-auto">
              {currentPreset.description}
            </p>
          </div>

          <div className="pointer-events-auto w-full max-w-2xl bg-white border-2 border-black p-2 shadow-[6px_6px_0px_#000] flex flex-col sm:flex-row gap-2">
            <form onSubmit={(e) => handleSearchSubmit(e)} className="flex-1 flex px-3 items-center">
              <Search className="text-gray-400 mr-2 shrink-0" size={18} />
              <input
                id="main-search-input"
                autoFocus
                className="flex-1 outline-none font-sans text-base py-2.5 w-full bg-transparent"
                placeholder={`What topic in ${currentPreset.name} do you want to explore?`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
            <div className="flex gap-2 w-full sm:w-auto justify-end">
              <button 
                id="main-search-submit"
                onClick={(e) => handleSearchSubmit(e)}
                className="flex-1 sm:flex-none px-5 h-11 bg-black text-white flex items-center justify-center hover:bg-gray-800 transition-colors cursor-pointer font-mono font-bold text-xs gap-1.5"
              >
                <Play fill="currentColor" size={14} />
                <span>EXPLORE</span>
              </button>
            </div>
          </div>

          {/* Quick Starter Pills */}
          <div className="pointer-events-auto mt-6 flex flex-wrap items-center justify-center gap-2 max-w-2xl px-4">
            <span className="font-mono text-[10px] text-gray-500 uppercase tracking-wider w-full text-center mb-1">
              Suggested Entry Points:
            </span>
            {currentPreset.starters.map((topic) => (
              <button
                key={topic}
                id={`starter-topic-${topic.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                onClick={() => handleSearchSubmit(undefined, topic)}
                className="bg-white border border-black px-3 py-1.5 rounded text-xs font-mono font-medium hover:bg-amber-100 hover:shadow-[2px_2px_0px_#000] transition-all cursor-pointer"
              >
                + {topic}
              </button>
            ))}
            {/* Export / Backup Entire Topology as JSON */}
            <button
              onClick={() => {
                const payload = {
                  appName: 'Ambient OS // Gratial Spatial Matrix',
                  exportedAt: new Date().toISOString(),
                  nodeCount: nodes.length,
                  preset: currentPreset,
                  nodes,
                  journal: researchJournal
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Spatial_Matrix_Topology_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                setExportNotice('Exported Spatial Topology JSON successfully.');
                setTimeout(() => setExportNotice(null), 3500);
              }}
              className="bg-emerald-100 text-emerald-900 border-2 border-black text-[10px] font-mono font-bold px-2 py-1.5 hover:bg-emerald-300 transition-all shadow-[2px_2px_0px_#000] cursor-pointer rounded flex items-center gap-1"
              title="Export complete Spatial Topology JSON"
            >
              <Share2 size={12} className="text-emerald-700" />
              <span className="hidden lg:inline">SAVE TOPOLOGY</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Bottom Left Status & Lineage Indicator */}
      {nodes.length > 0 && (
        <div className="absolute bottom-6 left-6 pointer-events-none hidden md:flex flex-col gap-1.5 z-30">
          <div className="bg-black text-white px-3.5 py-1.5 rounded font-mono text-[10px] uppercase tracking-widest shadow-[3px_3px_0px_rgba(0,0,0,0.3)] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            ACTIVE NODES: {nodes.length} &bull; {totalChars.toLocaleString()} CHARS
          </div>
          {selectedNodeId && (
            <div className="bg-amber-500 text-black font-mono text-[10px] font-bold px-2.5 py-1 border border-black rounded shadow-[2px_2px_0px_#000]">
              SELECTED: {nodes.find(n => n.id === selectedNodeId)?.prompt || 'NODE'} (LINEAGE HIGHLIGHTED)
            </div>
          )}
          <div className="text-[9px] font-mono text-gray-500 bg-white/90 px-2 py-0.5 border border-gray-300 rounded w-fit">
            DRAG BG TO PAN &bull; SCROLL TO ZOOM &bull; CLICK LINK TO BRANCH
            {/* Export / Backup Entire Topology as JSON */}
            <button
              onClick={() => {
                const payload = {
                  appName: 'Ambient OS // Gratial Spatial Matrix',
                  exportedAt: new Date().toISOString(),
                  nodeCount: nodes.length,
                  preset: currentPreset,
                  nodes,
                  journal: researchJournal
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Spatial_Matrix_Topology_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                setExportNotice('Exported Spatial Topology JSON successfully.');
                setTimeout(() => setExportNotice(null), 3500);
              }}
              className="bg-emerald-100 text-emerald-900 border-2 border-black text-[10px] font-mono font-bold px-2 py-1.5 hover:bg-emerald-300 transition-all shadow-[2px_2px_0px_#000] cursor-pointer rounded flex items-center gap-1"
              title="Export complete Spatial Topology JSON"
            >
              <Share2 size={12} className="text-emerald-700" />
              <span className="hidden lg:inline">SAVE TOPOLOGY</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Right Tools & Minimap */}
      {nodes.length > 0 && (
        <div className="absolute bottom-16 right-4 md:bottom-20 md:right-6 pointer-events-auto flex flex-col items-end gap-3 z-30">
          <div className="hidden md:block">
            <Minimap
              nodes={nodes}
              selectedNodeId={selectedNodeId}
              transform={transform}
              onCenterViewport={handleCenterViewport}
            />
          </div>
          
          <div className="bg-white border-2 border-black p-1 rounded-md flex items-center shadow-[4px_4px_0px_#000]">
            <button 
              id="zoom-out-btn"
              onClick={() => handleZoom(-0.15)}
              className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded transition-colors cursor-pointer text-black"
              title="Zoom Out"
            >
              <ZoomOut size={16} />
            </button>
            
            <button 
              id="zoom-reset-btn"
              onClick={() => setTransform(prev => ({ ...prev, scale: 0.85 }))}
              className="px-2 font-mono text-[10px] font-bold text-center hover:bg-gray-100 py-1 rounded transition-colors"
              title="Reset Zoom to 85%"
            >
              {Math.round(transform.scale * 100)}%
            </button>

            <button 
              id="zoom-in-btn"
              onClick={() => handleZoom(0.15)}
              className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded transition-colors cursor-pointer text-black"
              title="Zoom In"
            >
              <ZoomIn size={16} />
            </button>
            {/* Export / Backup Entire Topology as JSON */}
            <button
              onClick={() => {
                const payload = {
                  appName: 'Ambient OS // Gratial Spatial Matrix',
                  exportedAt: new Date().toISOString(),
                  nodeCount: nodes.length,
                  preset: currentPreset,
                  nodes,
                  journal: researchJournal
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Spatial_Matrix_Topology_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                setExportNotice('Exported Spatial Topology JSON successfully.');
                setTimeout(() => setExportNotice(null), 3500);
              }}
              className="bg-emerald-100 text-emerald-900 border-2 border-black text-[10px] font-mono font-bold px-2 py-1.5 hover:bg-emerald-300 transition-all shadow-[2px_2px_0px_#000] cursor-pointer rounded flex items-center gap-1"
              title="Export complete Spatial Topology JSON"
            >
              <Share2 size={12} className="text-emerald-700" />
              <span className="hidden lg:inline">SAVE TOPOLOGY</span>
            </button>
          </div>
        </div>
      )}

      {/* Research Journal Slide-Over Drawer Modal */}
      {isJournalOpen && (
        <div className="absolute inset-0 z-50 flex justify-end pointer-events-auto">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-xs" 
            onClick={() => setIsJournalOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative w-full max-w-md bg-white border-l-2 border-black shadow-[-8px_0px_0px_rgba(0,0,0,0.2)] flex flex-col h-full z-10 animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="p-5 border-b-2 border-black flex items-center justify-between bg-[#F8F9FA]">
              <div className="flex items-center gap-2">
                <BookOpen size={18} className="text-blue-600" />
                <h2 className="font-mono font-bold text-sm tracking-tight uppercase">
                  Research Journal & History
                </h2>
              </div>
              <button
                id="close-journal-btn"
                onClick={() => setIsJournalOpen(false)}
                className="w-8 h-8 rounded border border-black bg-white flex items-center justify-center font-mono font-bold hover:bg-red-50 hover:text-red-600 cursor-pointer transition-colors"
              >
                &times;
              </button>
            </div>

            {/* Search Filter in Journal */}
            <div className="p-4 border-b border-gray-200 bg-white">
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-300 rounded px-3 py-2">
                <Search size={14} className="text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search past research topics..."
                  value={journalSearch}
                  onChange={(e) => setJournalSearch(e.target.value)}
                  className="font-sans text-xs outline-none bg-transparent w-full"
                />
              </div>
            </div>

            {/* Journal Items List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {researchJournal.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto mb-3 text-blue-500">
                    <BookOpen size={20} />
                  </div>
                  <div className="font-mono text-xs font-bold text-black uppercase mb-1">No Past Research Stored</div>
                  <div className="font-sans text-xs text-gray-500">
                    Explore topics on the spatial canvas to automatically build your grounded research journal.
                  </div>
                </div>
              ) : (
                researchJournal
                  .filter(item => item.topic.toLowerCase().includes(journalSearch.toLowerCase()) || item.summary.toLowerCase().includes(journalSearch.toLowerCase()))
                  .map((item) => (
                    <div 
                      key={item.id}
                      className="bg-[#FFFBEA] border-2 border-black p-3.5 rounded-lg shadow-[2px_2px_0px_#000] hover:shadow-[4px_4px_0px_#000] transition-all flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-mono font-bold text-xs text-black uppercase tracking-tight line-clamp-1">
                          {item.topic}
                        </h3>
                        <span className="font-mono text-[9px] text-gray-500 bg-white border border-gray-300 px-1.5 py-0.5 rounded shrink-0 flex items-center gap-1">
                          <Clock size={10} />
                          {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <p className="font-sans text-xs text-gray-700 line-clamp-2 leading-relaxed">
                        {item.summary}
                      </p>

                      <div className="flex items-center justify-between pt-2 border-t border-amber-200/60 mt-1">
                        <span className="font-mono text-[10px] text-gray-600 bg-white px-2 py-0.5 rounded border border-gray-300">
                          {item.sourcesCount} Grounded Sources
                        </span>
                        
                        <div className="flex items-center gap-1.5">
                          <button
                            id={`jump-journal-${item.id}`}
                            onClick={() => {
                              setIsJournalOpen(false);
                              const existingNode = nodes.find(n => n.id === item.nodeId);
                              if (existingNode) {
                                centerOnPosition(existingNode.x, existingNode.y);
                                setSelectedNodeId(existingNode.id);
                              } else {
                                generateNode(item.topic, item.x, item.y);
                              }
                            }}
                            className="bg-black text-white hover:bg-gray-800 font-mono text-[10px] font-bold px-2.5 py-1 rounded cursor-pointer transition-colors flex items-center gap-1"
                          >
                            <span>JUMP TO NODE</span>
                            <ExternalLink size={10} />
                          </button>

                          <button
                            id={`delete-journal-${item.id}`}
                            onClick={() => {
                              const updated = researchJournal.filter(j => j.id !== item.id);
                              setResearchJournal(updated);
                              try {
                                localStorage.setItem('gratial_research_journal', JSON.stringify(updated));
                              } catch {}
                            }}
                            className="text-gray-400 hover:text-red-600 p-1 transition-colors cursor-pointer"
                            title="Remove from Journal"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </div>

            {/* Footer */}
            {researchJournal.length > 0 && (
              <div className="p-4 border-t-2 border-black bg-gray-50 flex items-center justify-between">
                <span className="font-mono text-[10px] text-gray-500 uppercase">
                  {researchJournal.length} Research Entries Stored
                </span>
                <button
                  id="clear-journal-btn"
                  onClick={() => {
                    if (window.confirm("Are you sure you want to clear your entire research history?")) {
                      setResearchJournal([]);
                      try {
                        localStorage.removeItem('gratial_research_journal');
                      } catch {}
                    }
                  }}
                  className="font-mono text-[10px] font-bold text-red-600 hover:underline cursor-pointer"
                >
                  CLEAR ALL HISTORY
                </button>
              </div>
            )}
            {/* Export / Backup Entire Topology as JSON */}
            <button
              onClick={() => {
                const payload = {
                  appName: 'Ambient OS // Gratial Spatial Matrix',
                  exportedAt: new Date().toISOString(),
                  nodeCount: nodes.length,
                  preset: currentPreset,
                  nodes,
                  journal: researchJournal
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Spatial_Matrix_Topology_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                setExportNotice('Exported Spatial Topology JSON successfully.');
                setTimeout(() => setExportNotice(null), 3500);
              }}
              className="bg-emerald-100 text-emerald-900 border-2 border-black text-[10px] font-mono font-bold px-2 py-1.5 hover:bg-emerald-300 transition-all shadow-[2px_2px_0px_#000] cursor-pointer rounded flex items-center gap-1"
              title="Export complete Spatial Topology JSON"
            >
              <Share2 size={12} className="text-emerald-700" />
              <span className="hidden lg:inline">SAVE TOPOLOGY</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

