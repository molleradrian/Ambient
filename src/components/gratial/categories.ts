import { GridNodeData } from '../types';

export interface CategoryTheme {
  id: string;
  name: string;
  shortLabel: string;
  color: string;           // Primary hex color for the border indicator
  borderClass: string;     // Tailwind border color class
  bgLight: string;         // Light background tint for tags/badges
  textDark: string;        // Dark readable text color for badges
  accentGlow: string;      // Shadow/glow color
  description: string;
}

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  'ambient-nexus': {
    id: 'ambient-nexus',
    name: 'Ambient OS Nexus',
    shortLabel: 'AMBIENT / NEXUS',
    color: '#00D4FF',
    borderClass: 'border-cyan-400',
    bgLight: '#ECFEFF',
    textDark: '#083344',
    accentGlow: 'rgba(0, 212, 255, 0.4)',
    description: 'Suno audio, festival visual projections, cybernetic vaults, and Animus telemetry'
  },
  smarthomes: {
    id: 'smarthomes',
    name: 'Smart Homes & IoT',
    shortLabel: 'IoT / SMART HOME',
    color: '#D97706', // amber-600
    borderClass: 'border-amber-600',
    bgLight: '#FEF3C7', // amber-100
    textDark: '#78350F', // amber-900
    accentGlow: 'rgba(217, 119, 6, 0.3)',
    description: 'Matter protocol, ambient sensors, home automation'
  },
  'ai-agents': {
    id: 'ai-agents',
    name: 'Autonomous AI Systems',
    shortLabel: 'AI / AGENTS',
    color: '#0284C7', // sky-600
    borderClass: 'border-sky-600',
    bgLight: '#E0F2FE', // sky-100
    textDark: '#0C4A6E', // sky-900
    accentGlow: 'rgba(2, 132, 199, 0.3)',
    description: 'Agentic workflows, model context protocol, sparse attention'
  },
  quantum: {
    id: 'quantum',
    name: 'Quantum Computing',
    shortLabel: 'QUANTUM',
    color: '#7C3AED', // violet-600
    borderClass: 'border-violet-600',
    bgLight: '#EDE9FE', // violet-100
    textDark: '#4C1D95', // violet-900
    accentGlow: 'rgba(124, 58, 237, 0.3)',
    description: 'Superconducting qubits, coherence, fault-tolerant error correction'
  },
  'clean-energy': {
    id: 'clean-energy',
    name: 'Sustainable Microgrids',
    shortLabel: 'CLEAN ENERGY',
    color: '#059669', // emerald-600
    borderClass: 'border-emerald-600',
    bgLight: '#D1FAE5', // emerald-100
    textDark: '#064E3B', // emerald-900
    accentGlow: 'rgba(5, 150, 105, 0.3)',
    description: 'Decentralized microgrids, flow batteries, V2G charging'
  },
  bridge: {
    id: 'bridge',
    name: 'Cross-Domain Bridge',
    shortLabel: 'SYNTHESIS BRIDGE',
    color: '#C026D3', // fuchsia-600
    borderClass: 'border-fuchsia-600',
    bgLight: '#FAE8FF', // fuchsia-100
    textDark: '#701A75', // fuchsia-900
    accentGlow: 'rgba(192, 38, 211, 0.3)',
    description: 'Conceptual intersection synthesizing multiple parent domains'
  }
};

// Dynamic fallback category palettes for custom topics
const DYNAMIC_PALETTES: CategoryTheme[] = [
  {
    id: 'robotics',
    name: 'Robotics & Automation',
    shortLabel: 'ROBOTICS',
    color: '#E11D48', // rose-600
    borderClass: 'border-rose-600',
    bgLight: '#FFE4E6',
    textDark: '#881337',
    accentGlow: 'rgba(225, 29, 72, 0.3)',
    description: 'Kinematics, actuators, physical automation'
  },
  {
    id: 'biotech',
    name: 'Biotechnology & Health',
    shortLabel: 'BIOTECH',
    color: '#0D9488', // teal-600
    borderClass: 'border-teal-600',
    bgLight: '#CCFBF1',
    textDark: '#134E4A',
    accentGlow: 'rgba(13, 148, 136, 0.3)',
    description: 'Genomics, synthetic biology, bioinformatics'
  },
  {
    id: 'aerospace',
    name: 'Aerospace & Space',
    shortLabel: 'AEROSPACE',
    color: '#4F46E5', // indigo-600
    borderClass: 'border-indigo-600',
    bgLight: '#E0E7FF',
    textDark: '#312E81',
    accentGlow: 'rgba(79, 70, 229, 0.3)',
    description: 'Orbital mechanics, propulsion, avionics'
  },
  {
    id: 'neuroscience',
    name: 'Cognitive Science',
    shortLabel: 'NEUROSCIENCE',
    color: '#EA580C', // orange-600
    borderClass: 'border-orange-600',
    bgLight: '#FFEDD5',
    textDark: '#7C2D12',
    accentGlow: 'rgba(234, 88, 12, 0.3)',
    description: 'Neural circuits, perception, cognitive architectures'
  },
  {
    id: 'security',
    name: 'Cybersecurity & Crypto',
    shortLabel: 'SECURITY',
    color: '#DC2626', // red-600
    borderClass: 'border-red-600',
    bgLight: '#FEE2E2',
    textDark: '#7F1D1D',
    accentGlow: 'rgba(220, 38, 38, 0.3)',
    description: 'Cryptography, zero-trust architectures, protocol security'
  }
];

/**
 * Resolves the category theme for a node.
 * Checks node properties, parent lineage, topic keywords, and falls back
 * to a deterministic hash so related nodes always share the same category border indicator.
 */
export function getNodeCategory(node: GridNodeData, allNodes?: GridNodeData[]): CategoryTheme {
  // 1. Cross-domain bridge node
  if (node.isBridgeNode) {
    return CATEGORY_THEMES.bridge;
  }

  // 2. Direct presetId / category on node
  if (node.presetId && CATEGORY_THEMES[node.presetId]) {
    return CATEGORY_THEMES[node.presetId];
  }
  if (node.category && CATEGORY_THEMES[node.category]) {
    return CATEGORY_THEMES[node.category];
  }

  // 3. Trace parentage lineage if allNodes is available
  if (allNodes && allNodes.length > 0) {
    let curr: GridNodeData | undefined = node;
    const visited = new Set<string>();
    while (curr && curr.parentId && !visited.has(curr.id)) {
      visited.add(curr.id);
      const parent = allNodes.find(n => n.id === curr?.parentId);
      if (!parent) break;
      if (parent.presetId && CATEGORY_THEMES[parent.presetId]) {
        return CATEGORY_THEMES[parent.presetId];
      }
      if (parent.category && CATEGORY_THEMES[parent.category]) {
        return CATEGORY_THEMES[parent.category];
      }
      curr = parent;
    }
    // If we reached root ancestor, check if its prompt matches
    if (curr) {
      const match = matchKeyword(curr.prompt);
      if (match) return match;
    }
  }

  // 4. Keyword matching against prompt text
  const match = matchKeyword(node.prompt);
  if (match) return match;

  // 5. Fallback deterministic hash on prompt string
  const hash = node.prompt.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return DYNAMIC_PALETTES[hash % DYNAMIC_PALETTES.length];
}

function matchKeyword(promptText: string): CategoryTheme | null {
  const p = (promptText || '').toLowerCase();

  // Smart Homes / IoT
  if (
    p.includes('smarthome') ||
    p.includes('smart home') ||
    p.includes('matter') ||
    p.includes('thread') ||
    p.includes('zigbee') ||
    p.includes('home assistant') ||
    p.includes('sensor') ||
    p.includes('hvac') ||
    p.includes('thermostat') ||
    p.includes('ambient') ||
    p.includes('iot')
  ) {
    return CATEGORY_THEMES.smarthomes;
  }

  // Autonomous AI Systems
  if (
    p.includes('agent') ||
    p.includes('autonomous') ||
    p.includes('sparse attention') ||
    p.includes('grounding') ||
    p.includes('model context') ||
    p.includes('mcp') ||
    p.includes('prompt') ||
    p.includes('llm') ||
    p.includes('transformer') ||
    p.includes('consensus') ||
    p.includes('alignment')
  ) {
    return CATEGORY_THEMES['ai-agents'];
  }

  // Quantum Computing
  if (
    p.includes('quantum') ||
    p.includes('qubit') ||
    p.includes('coherence') ||
    p.includes('superconducting') ||
    p.includes('fault-tolerant') ||
    p.includes('eigensolver') ||
    p.includes('entanglement') ||
    p.includes('supremacy')
  ) {
    return CATEGORY_THEMES.quantum;
  }

  // Sustainable Microgrids
  if (
    p.includes('microgrid') ||
    p.includes('clean energy') ||
    p.includes('battery') ||
    p.includes('inverter') ||
    p.includes('v2g') ||
    p.includes('solar') ||
    p.includes('power plant') ||
    p.includes('renewable') ||
    p.includes('grid optimization')
  ) {
    return CATEGORY_THEMES['clean-energy'];
  }

  // Additional topics
  if (p.includes('robot') || p.includes('actuator') || p.includes('kinematic')) {
    return DYNAMIC_PALETTES[0];
  }
  if (p.includes('bio') || p.includes('gene') || p.includes('medical') || p.includes('health')) {
    return DYNAMIC_PALETTES[1];
  }
  if (p.includes('space') || p.includes('satellite') || p.includes('orbit') || p.includes('rocket')) {
    return DYNAMIC_PALETTES[2];
  }
  if (p.includes('brain') || p.includes('neuro') || p.includes('cognit')) {
    return DYNAMIC_PALETTES[3];
  }
  if (p.includes('crypto') || p.includes('security') || p.includes('cipher') || p.includes('zero-trust')) {
    return DYNAMIC_PALETTES[4];
  }

  return null;
}
