import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  Cpu, 
  ArrowUpRight, 
  Maximize2,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Pin,
  ChevronUp,
  ChevronDown,
  FileText,
  Plus,
  GitMerge
} from 'lucide-react';
import { GridNodeData } from './types';
import { getNodeCategory } from './categories';
import ReactMarkdown from 'react-markdown';

const Typewriter = ({ 
  text, 
  onExpand, 
  nodeId 
}: { 
  text: string; 
  onExpand: (prompt: string, parentId: string) => void; 
  nodeId: string;
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  
  // Pre-process text to normalize markdown links
  const processedText = (text || '').replace(/\[([^\]]+)\]\s*\(([^)]+)\)/g, (_match, p1, p2) => {
    return `[${p1}](${p2.replace(/\s/g, '%20')})`;
  });
  
  useEffect(() => {
    setDisplayedText('');
    setIsComplete(false);
    let i = 0;
    const charsPerTick = Math.max(3, Math.floor(processedText.length / 60));
    const interval = setInterval(() => {
      if (i >= processedText.length) {
        clearInterval(interval);
        setDisplayedText(processedText);
        setIsComplete(true);
      } else {
        setDisplayedText(processedText.slice(0, i + charsPerTick));
        i += charsPerTick;
      }
    }, 15);
    return () => clearInterval(interval);
  }, [processedText]);

  const handleSkipAnimation = () => {
    setDisplayedText(processedText);
    setIsComplete(true);
  };

  return (
    <div className="relative group/typewriter">
      {!isComplete && (
        <button
          type="button"
          onClick={handleSkipAnimation}
          className="absolute -top-7 right-0 text-[10px] font-mono uppercase bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 px-1.5 py-0.5 rounded cursor-pointer transition-colors"
          title="Skip typewriter animation"
        >
          Skip Typing ➔
        </button>
      )}
      <div className="text-sm leading-relaxed text-gray-900 space-y-3">
        <ReactMarkdown
          components={{
            p: ({ children }) => <p className="mb-2 leading-relaxed">{children}</p>,
            strong: ({ children }) => <strong className="font-bold text-black">{children}</strong>,
            ul: ({ children }) => <ul className="list-disc pl-4 space-y-1 my-2">{children}</ul>,
            li: ({ children }) => <li>{children}</li>,
            a: ({ ...props }) => {
              let promptText = props.href || "";
              if (promptText.startsWith('#')) promptText = promptText.substring(1);
              promptText = decodeURIComponent(promptText);
              
              if (Array.isArray(props.children) && typeof props.children[0] === 'string') {
                promptText = props.children[0];
              } else if (typeof props.children === 'string') {
                promptText = props.children;
              }

              return (
                <button 
                  type="button"
                  id={`branch-${nodeId}-${promptText.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  className="inline-flex items-center gap-1 font-semibold text-black bg-amber-100 hover:bg-amber-200 border-b-2 border-black px-1.5 py-0.5 rounded text-xs transition-colors mx-0.5 cursor-pointer group"
                  onClick={(e) => {
                    e.stopPropagation();
                    onExpand(promptText, nodeId);
                  }}
                  title={`Branch: ${promptText}`}
                >
                  <span>{props.children}</span>
                  <ArrowUpRight size={11} className="text-gray-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
              );
            }
          }}
        >
          {displayedText}
        </ReactMarkdown>
      </div>
    </div>
  );
};

const LOADING_MESSAGES = [
  "Synthesizing knowledge graph...",
  "Querying Google Search Grounding...",
  "Mapping conceptual intersections...",
  "Generating non-linear vectors...",
  "Structuring spatial card..."
];

const FunLoader = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % LOADING_MESSAGES.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-8 flex flex-col items-center justify-center text-center gap-5 min-h-[320px] bg-amber-50/30">
      <div className="relative h-6 w-full flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -15, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute font-mono text-xs uppercase tracking-wider text-black w-full text-center font-bold"
          >
            {LOADING_MESSAGES[index]}
          </motion.div>
        </AnimatePresence>
      </div>
      <Loader2 className="w-8 h-8 animate-spin text-black" />
      <div className="font-mono text-[10px] text-gray-500 uppercase tracking-widest">GEMINI 3.8 FLASH // GROUNDED</div>
      <div className="absolute -inset-2 border-2 border-dashed border-gray-300 pointer-events-none rounded opacity-50"></div>
    </div>
  );
};

interface NodeCardProps {
  index: number;
  node: GridNodeData;
  allNodes?: GridNodeData[];
  isSelected?: boolean;
  onSelectNode?: (nodeId: string) => void;
  onExpand: (prompt: string, parentId: string) => void;
  onRegenerate: (nodeId: string, mode?: 'standard' | 'deep-dive' | 'contrast' | 'practical') => void;
  onClose: (nodeId: string) => void;
  setVersion: (nodeId: string, versionIndex: number) => void;
  onPointerDown?: (e: React.PointerEvent) => void;
  onCenterCard?: (x: number, y: number) => void;
  onToggleCollapse?: (nodeId: string) => void;
  onTogglePin?: (nodeId: string) => void;
  onUpdateNotes?: (nodeId: string, notes: string) => void;
  onStartBridge?: (nodeId: string) => void;
}

export const NodeCard: React.FC<NodeCardProps> = ({ 
  index,
  node, 
  allNodes,
  isSelected = false,
  onSelectNode,
  onExpand, 
  onRegenerate, 
  onClose,
  setVersion,
  onPointerDown,
  onCenterCard,
  onToggleCollapse,
  onTogglePin,
  onUpdateNotes,
  onStartBridge
}) => {
  const version = node.versions[node.versionIndex] || node;
  const isGenerating = node.status === 'generating';
  const versionText = `${String(index + 1).padStart(2, '0')}.${node.versionIndex + 1}`;
  const category = getNodeCategory(node, allNodes);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState(node.userNotes || '');
  const [showRegenMenu, setShowRegenMenu] = useState(false);
  const [showCustomBranch, setShowCustomBranch] = useState(false);
  const [customBranchInput, setCustomBranchInput] = useState('');

  // Synchronize local notes draft with external update
  useEffect(() => {
    setNotesDraft(node.userNotes || '');
  }, [node.userNotes]);

  // Audio Speech Reader using Web Speech API
  const handleToggleSpeech = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      // Strip markdown link syntax for clean speech
      const cleanText = (version.text || '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[#*_`]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.05;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  // Copy plain text to clipboard
  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const cleanText = `${node.prompt.toUpperCase()}\n\n${(version.text || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')}`;
    try {
      await navigator.clipboard.writeText(cleanText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSaveNotes = () => {
    onUpdateNotes?.(node.id, notesDraft);
  };

  const handleCustomBranchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customBranchInput.trim()) return;
    onExpand(customBranchInput.trim(), node.id);
    setCustomBranchInput('');
    setShowCustomBranch(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      style={{
        position: 'absolute',
        left: node.x,
        top: node.y,
        width: node.width,
        zIndex: isSelected ? 30 : 10
      }}
      onClick={() => onSelectNode?.(node.id)}
      className="flex flex-col gap-2 origin-top-left group select-none"
    >
      {/* Node Toolbar */}
      <div 
        className="flex items-center gap-2 text-xs font-mono cursor-grab active:cursor-grabbing w-fit"
        onPointerDown={(e) => onPointerDown?.(e)}
      >
        <div className={`border-2 border-black rounded-lg px-2.5 py-1.5 shadow-[2px_2px_0px_#000] flex items-center gap-2 transition-all ${
          isSelected 
            ? 'bg-amber-100 border-black ring-2 ring-amber-500' 
            : node.isBridgeNode
            ? 'bg-purple-50'
            : 'bg-white'
        }`}>
          {/* Node Badge */}
          <span className="font-bold tracking-wider text-black flex items-center gap-1.5">
            {node.isBridgeNode ? (
              <GitMerge size={12} className="text-purple-600" />
            ) : (
              <Cpu size={12} className="text-black" />
            )}
            {node.isBridgeNode ? 'BRIDGE' : `NODE_${versionText}`}
          </span>
          
          <div className="h-3 w-px bg-gray-300" />

          {/* Category-based Border Color Indicator Badge */}
          <div 
            id={`category-indicator-${node.id}`}
            className="border rounded px-1.5 py-0.5 flex items-center gap-1 font-mono text-[9px] font-bold tracking-wider uppercase select-none transition-colors"
            style={{
              borderColor: category.color,
              backgroundColor: category.bgLight,
              color: category.textDark
            }}
            title={`Topic Domain: ${category.name}`}
          >
            <span 
              className="w-1.5 h-1.5 rounded-full shrink-0" 
              style={{ backgroundColor: category.color }} 
            />
            <span>{category.shortLabel}</span>
          </div>
          
          <div className="h-3 w-px bg-gray-300" />
          
          {/* Version Switcher */}
          <div className="flex items-center gap-1">
            <button 
              id={`version-prev-${node.id}`}
              onClick={(e) => {
                e.stopPropagation();
                setVersion(node.id, Math.max(0, node.versionIndex - 1));
              }}
              onPointerDown={(e) => e.stopPropagation()}
              disabled={node.versionIndex === 0}
              className="hover:bg-gray-200 p-0.5 rounded disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              title="Previous Revision"
            >
              <ChevronLeft size={13} />
            </button>
            <span className="text-[10px] w-6 text-center font-bold">
              {node.versionIndex + 1}/{node.versions.length || 1}
            </span>
            <button 
              id={`version-next-${node.id}`}
              onClick={(e) => {
                e.stopPropagation();
                setVersion(node.id, Math.min(node.versions.length - 1, node.versionIndex + 1));
              }}
              onPointerDown={(e) => e.stopPropagation()}
              disabled={node.versionIndex === (node.versions.length || 1) - 1}
              className="hover:bg-gray-200 p-0.5 rounded disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              title="Next Revision"
            >
              <ChevronRight size={13} />
            </button>
          </div>
          
          <div className="h-3 w-px bg-gray-300" />
          
          {/* Audio TTS */}
          <button 
            id={`audio-node-${node.id}`}
            onClick={handleToggleSpeech}
            onPointerDown={(e) => e.stopPropagation()}
            className={`p-0.5 rounded cursor-pointer transition-colors ${isSpeaking ? 'text-amber-600 bg-amber-100' : 'hover:text-amber-700'}`}
            title={isSpeaking ? "Stop Voice" : "Listen (TTS)"}
          >
            {isSpeaking ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>

          {/* Copy Plain Text */}
          <button 
            id={`copy-node-${node.id}`}
            onClick={handleCopy}
            onPointerDown={(e) => e.stopPropagation()}
            className="hover:text-amber-700 transition-colors cursor-pointer p-0.5"
            title={copied ? "Copied!" : "Copy Content"}
          >
            {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
          </button>

          {/* Notes Toggle */}
          <button 
            id={`notes-node-${node.id}`}
            onClick={(e) => {
              e.stopPropagation();
              setShowNotes(!showNotes);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className={`p-0.5 rounded cursor-pointer transition-colors ${node.userNotes ? 'text-amber-600 font-bold' : 'hover:text-amber-700'}`}
            title={node.userNotes ? "View Notes (Has content)" : "Add Personal Notes"}
          >
            <FileText size={13} />
          </button>

          {/* Pin Node */}
          <button 
            id={`pin-node-${node.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin?.(node.id);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className={`p-0.5 rounded cursor-pointer transition-colors ${node.isPinned ? 'text-blue-600' : 'hover:text-blue-600 text-gray-500'}`}
            title={node.isPinned ? "Unpin Node" : "Pin in Place"}
          >
            <Pin size={13} className={node.isPinned ? "fill-blue-600" : ""} />
          </button>

          {/* Center Card */}
          {onCenterCard && (
            <button 
              id={`center-node-${node.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onCenterCard(node.x, node.y);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="hover:text-amber-700 transition-colors cursor-pointer p-0.5"
              title="Center Viewport on this Node"
            >
              <Maximize2 size={13} />
            </button>
          )}

          {/* Bridge Synthesis Trigger */}
          {onStartBridge && (
            <button 
              id={`bridge-from-node-${node.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onStartBridge(node.id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="hover:text-purple-600 transition-colors cursor-pointer p-0.5"
              title="Bridge & Synthesize with another Node"
            >
              <GitMerge size={13} />
            </button>
          )}

          {/* Regenerate Trigger with Mode Selector dropdown */}
          <div className="relative">
            <button 
              id={`regenerate-node-${node.id}`}
              onClick={(e) => {
                e.stopPropagation();
                setShowRegenMenu(!showRegenMenu);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="hover:text-blue-600 transition-colors cursor-pointer p-0.5"
              title="Regenerate Perspectives"
            >
              <Sparkles size={13} />
            </button>

            {showRegenMenu && (
              <div 
                className="absolute left-0 top-full mt-1.5 w-44 bg-white border-2 border-black rounded shadow-[3px_3px_0px_#000] z-50 py-1 font-mono text-[11px]"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <div className="px-2 py-1 text-[9px] text-gray-400 font-bold uppercase border-b border-gray-100">
                  REGENERATE ANGLE
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowRegenMenu(false);
                    onRegenerate(node.id, 'standard');
                  }}
                  className="w-full text-left px-2.5 py-1 hover:bg-amber-50 text-black flex items-center justify-between"
                >
                  Standard Exploration
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRegenMenu(false);
                    onRegenerate(node.id, 'deep-dive');
                  }}
                  className="w-full text-left px-2.5 py-1 hover:bg-amber-50 text-black flex items-center justify-between"
                >
                  Technical Deep-Dive
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRegenMenu(false);
                    onRegenerate(node.id, 'contrast');
                  }}
                  className="w-full text-left px-2.5 py-1 hover:bg-amber-50 text-black flex items-center justify-between"
                >
                  Trade-off & Contrast
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRegenMenu(false);
                    onRegenerate(node.id, 'practical');
                  }}
                  className="w-full text-left px-2.5 py-1 hover:bg-amber-50 text-black flex items-center justify-between"
                >
                  Practical Execution
                </button>
              </div>
            )}
          </div>

          {/* Collapse Toggle */}
          {onToggleCollapse && (
            <button 
              id={`collapse-node-${node.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleCollapse(node.id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="hover:text-black transition-colors cursor-pointer p-0.5"
              title={node.isCollapsed ? "Expand Card" : "Collapse Card"}
            >
              {node.isCollapsed ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
            </button>
          )}
          
          {/* Close/Delete Node */}
          <button 
            id={`delete-node-${node.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onClose(node.id);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className="hover:text-red-600 transition-colors cursor-pointer p-0.5"
            title="Remove Node & Descendants"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Main Card Body */}
      <div 
        className="flex flex-col bg-white border-2 rounded-lg relative z-10 overflow-hidden transition-all"
        style={{
          boxShadow: isSelected 
            ? `6px 6px 0px ${category.color}` 
            : '4px 4px 0px #000',
          borderColor: isSelected ? category.color : '#000000'
        }}
        onPointerDown={(e) => onPointerDown?.(e)}
      >
        {/* Category-based Border Color Indicator Bar */}
        <div 
          className="w-full h-1.5 shrink-0 transition-colors"
          style={{ backgroundColor: category.color }}
          title={`Topic Category: ${category.name}`}
        />

        {/* Revision Deck Shadow Effect */}
        {node.versions.length > 1 && (
          <>
            <div className="absolute top-1 -right-1.5 w-full h-full border-r-2 border-t-2 border-black rounded-lg bg-gray-50 -z-10 shadow-[2px_2px_0px_#000]" />
            <div className="absolute top-2 -right-3 w-full h-full border-r-2 border-t-2 border-black rounded-lg bg-gray-100 -z-20 shadow-[2px_2px_0px_#000]" />
          </>
        )}

        {node.status === 'error' ? (
          <div className="p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[280px] bg-red-50/20">
            <div className="w-10 h-10 rounded-full border-2 border-red-500 flex items-center justify-center text-red-500 font-mono font-bold text-lg">!</div>
            <div className="font-mono text-sm uppercase tracking-wider text-red-600 font-bold">
              GENERATION_FAULT
            </div>
            <div className="text-xs text-gray-600 font-mono max-w-xs">
              Unable to complete neural synthesis. Click below to retry.
            </div>
            <button
              id={`retry-node-${node.id}`}
              onClick={() => onRegenerate(node.id)}
              className="mt-2 px-4 py-2 bg-black text-white font-mono text-xs font-bold border border-black hover:bg-gray-800 cursor-pointer rounded"
            >
              RETRY GENERATION
            </button>
          </div>
        ) : isGenerating ? (
          <FunLoader />
        ) : node.isCollapsed ? (
          /* Collapsed Summary Banner with Category Border Accent */
          <div 
            className="p-3 flex items-center justify-between border-t transition-colors"
            style={{ 
              backgroundColor: category.bgLight,
              borderTopColor: category.color 
            }}
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <span 
                className="font-mono text-[9px] uppercase tracking-widest border px-1.5 py-0.5 rounded shrink-0 font-bold flex items-center gap-1"
                style={{
                  borderColor: category.color,
                  backgroundColor: '#ffffff',
                  color: category.textDark
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: category.color }} />
                {category.shortLabel}
              </span>
              <span className="font-bold text-xs uppercase truncate text-black">{node.prompt}</span>
            </div>
            <button
              type="button"
              onClick={() => onToggleCollapse?.(node.id)}
              className="font-mono text-[10px] text-gray-700 hover:text-black shrink-0 ml-2 underline cursor-pointer font-bold"
            >
              Expand
            </button>
          </div>
        ) : (
          <>
            {/* Visual Header / Image or Conceptual Blueprint Banner */}
            <div className="bg-[#f8f9fa] border-b-2 border-black overflow-hidden flex items-center justify-center relative min-h-[140px] max-h-[200px]">
              {version.imageUrl ? (
                <img 
                  src={version.imageUrl} 
                  alt={node.prompt} 
                  className="w-full h-[200px] object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : version.imageLoading ? (
                <div className="flex flex-col items-center gap-2 py-10">
                  <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                  <span className="font-mono text-[10px] text-gray-500 uppercase tracking-widest">Synthesizing Visual Asset...</span>
                </div>
              ) : (
                /* Sleek Schematic Concept Header */
                <div className={`w-full h-[140px] p-4 flex flex-col justify-between relative overflow-hidden ${
                  node.isBridgeNode 
                    ? 'bg-gradient-to-br from-purple-50 via-white to-pink-50' 
                    : 'bg-gradient-to-br from-amber-50/80 via-white to-gray-50'
                }`}>
                  <div className="absolute -right-6 -bottom-6 w-32 h-32 border border-gray-200 rounded-full pointer-events-none opacity-60" />
                  <div className="absolute -right-12 -bottom-12 w-48 h-48 border border-dashed border-gray-200 rounded-full pointer-events-none opacity-40" />
                  
                  <div className="flex items-center justify-between z-10">
                    <div className="flex items-center gap-1.5">
                      {/* Category-based Border Indicator Tag */}
                      <span 
                        className="font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border flex items-center gap-1"
                        style={{
                          borderColor: category.color,
                          backgroundColor: category.bgLight,
                          color: category.textDark
                        }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: category.color }} />
                        {category.name}
                      </span>
                      <span className={`font-mono text-[9px] uppercase tracking-widest px-1.5 py-0.5 rounded border ${
                        node.isBridgeNode
                          ? 'bg-purple-100 text-purple-800 border-purple-300'
                          : 'bg-white text-gray-500 border-gray-300'
                      }`}>
                        {node.isBridgeNode 
                          ? 'SYNTHESIS' 
                          : node.parentId 
                          ? 'BRANCH' 
                          : 'ROOT'}
                      </span>
                    </div>
                    <span className="font-mono text-[9px] text-gray-400">
                      SYS_{node.id.slice(-4).toUpperCase()}
                    </span>
                  </div>

                  {/* Audio Stream Player Badge if Suno Track */}
                  {node.audioUrl && (
                    <div className="z-10 my-1 bg-black/90 border border-[#00D4FF]/40 p-2 rounded flex items-center justify-between">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        <span className="text-[10px] font-mono text-[#00D4FF] font-bold uppercase truncate">
                          AUDIO: {node.harmonicKey || '8A'} • {node.bpm || 138} BPM
                        </span>
                      </div>
                      <audio controls src={node.audioUrl} className="h-6 w-36 accent-[#00D4FF]" />
                    </div>
                  )}

                  <div className="z-10">
                    <h4 className="font-mono font-bold text-base text-black tracking-tight uppercase line-clamp-2">
                      {node.prompt}
                    </h4>
                    <div className="flex items-center gap-2 mt-1 font-mono text-[10px] text-gray-500">
                      <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: category.color }} />
                      <span>{node.isBridgeNode ? 'DUAL-PARENT VECTOR INTERSECTION' : 'INTERCONNECTED SPATIAL GRAPH'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Text Content */}
            <div 
              className="p-5 min-h-[180px] max-h-[380px] overflow-y-auto custom-scrollbar cursor-text selection:bg-amber-200"
              onPointerDown={(e) => e.stopPropagation()}
            >
              <div className="mb-3 pb-2 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-base text-black uppercase tracking-tight line-clamp-1">{node.prompt}</h3>
                <span className="font-mono text-[10px] text-gray-400 uppercase tracking-wider shrink-0 ml-2">
                  {version.text?.length || 0} CH
                </span>
              </div>
              
              <Typewriter text={version.text} onExpand={onExpand} nodeId={node.id} />

              {/* Grounded Web Sources */}
              {version.sources && version.sources.length > 0 && (
                <div className="mt-4 pt-3 border-t border-dashed border-gray-200">
                  <div className="font-mono text-[10px] text-gray-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                    Grounded Web Sources:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {version.sources.map((src, i) => (
                      <a
                        key={i}
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[10px] bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-300 px-2 py-0.5 rounded transition-colors max-w-[180px] truncate"
                        title={src.title}
                      >
                        <span className="truncate">{src.title}</span>
                        <ArrowUpRight size={10} className="shrink-0 text-gray-500" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* User Notes Section */}
              {showNotes && (
                <div className="mt-4 pt-3 border-t-2 border-black bg-amber-50/50 p-3 rounded -mx-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[10px] uppercase font-bold text-amber-900 tracking-wider flex items-center gap-1">
                      <FileText size={11} />
                      Personal Annotations
                    </span>
                    <button
                      type="button"
                      onClick={handleSaveNotes}
                      className="text-[10px] font-mono bg-black text-white px-2 py-0.5 rounded hover:bg-gray-800 cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                  <textarea
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    onBlur={handleSaveNotes}
                    placeholder="Type personal takeaways, hypotheses, or research ideas..."
                    className="w-full text-xs font-sans p-2 bg-white border border-black rounded resize-y min-h-[60px] focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Suggested Branch Prompts & Custom Branching Column */}
      <AnimatePresence>
        {!isGenerating && !node.isCollapsed && version.prompts && version.prompts.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0, transition: { delay: 0.15 } }}
            className="absolute left-full bottom-0 ml-[20px] flex flex-col gap-2.5 w-64 z-20"
          >
            {version.prompts.map((prompt: string, idx: number) => (
              <div key={idx} className="relative group/pill">
                {/* Horizontal line connector */}
                <div className="absolute top-1/2 right-full w-[20px] h-[2px] bg-black group-hover/pill:bg-amber-600 transition-colors" />
                
                <button
                  id={`prompt-pill-${node.id}-${idx}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onExpand(prompt, node.id);
                  }}
                  className="w-full relative bg-[#FFFBEA] border-2 border-black p-2.5 text-left shadow-[2px_2px_0px_#000] hover:shadow-[4px_4px_0px_#000] hover:-translate-y-0.5 hover:-translate-x-0.5 hover:bg-amber-100 transition-all text-xs font-semibold text-black cursor-pointer block rounded-md"
                >
                  <div className="flex items-start justify-between gap-1.5">
                    <span className="leading-snug">{prompt}</span>
                    <ArrowUpRight size={13} className="shrink-0 text-gray-700 mt-0.5 group-hover/pill:translate-x-0.5 group-hover/pill:-translate-y-0.5 transition-transform" />
                  </div>
                </button>
              </div>
            ))}

            {/* Custom Branch Prompt Addition */}
            <div className="relative group/custom">
              <div className="absolute top-1/2 right-full w-[20px] h-[2px] bg-black group-hover/custom:bg-blue-600 transition-colors" />
              {showCustomBranch ? (
                <form 
                  onSubmit={handleCustomBranchSubmit}
                  className="bg-white border-2 border-black p-2 rounded shadow-[2px_2px_0px_#000] flex flex-col gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="text"
                    autoFocus
                    value={customBranchInput}
                    onChange={(e) => setCustomBranchInput(e.target.value)}
                    placeholder="Custom branch query..."
                    className="w-full text-xs font-mono p-1.5 border border-gray-300 rounded focus:outline-none focus:border-black"
                  />
                  <div className="flex items-center justify-end gap-1 font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => setShowCustomBranch(false)}
                      className="px-2 py-0.5 text-gray-500 hover:text-black cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-2 py-0.5 bg-black text-white rounded hover:bg-gray-800 cursor-pointer font-bold"
                    >
                      Branch
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowCustomBranch(true);
                  }}
                  className="w-full bg-white border-2 border-dashed border-black/60 hover:border-black p-1.5 text-left text-xs font-mono text-gray-700 hover:text-black hover:bg-gray-50 flex items-center gap-1.5 rounded transition-colors cursor-pointer"
                  title="Add custom follow-up topic from this node"
                >
                  <Plus size={12} />
                  <span>+ Custom branch...</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
