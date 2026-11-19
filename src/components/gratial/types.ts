export interface GridNodeData {
  id: string;
  x: number;
  y: number;
  width: number;
  prompt: string;
  asciiArt?: string;
  imageUrl?: string;
  imageLoading?: boolean;
  text: string;
  prompts: string[];
  sources?: Array<{ title: string; url: string }>;
  status: 'generating' | 'ready' | 'error';
  versionIndex: number;
  versions: NodeVersion[];
  parentId?: string;
  secondaryParentId?: string;
  userNotes?: string;
  isCollapsed?: boolean;
  isPinned?: boolean;
  isBridgeNode?: boolean;
  branchMode?: 'standard' | 'deep-dive' | 'contrast' | 'practical';
  category?: string;
  presetId?: string;
  createdAt?: number;
  audioUrl?: string;
  harmonicKey?: string;
  bpm?: number;
  entityType?: 'suno_track' | 'festival_photo' | 'vault_fragment' | 'telemetry_pulse' | 'standard';
}

export interface NodeVersion {
  prompt: string;
  asciiArt?: string;
  imageUrl?: string;
  imageLoading?: boolean;
  text: string;
  prompts: string[];
  sources?: Array<{ title: string; url: string }>;
  userNotes?: string;
}

export interface ResearchItem {
  id: string;
  nodeId: string;
  topic: string;
  timestamp: number;
  summary: string;
  sourcesCount: number;
  x: number;
  y: number;
}

export interface TopicPreset {
  id: string;
  name: string;
  description: string;
  seedPrompt: string;
  starters: string[];
}


