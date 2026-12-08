import React, { useState, useEffect, useRef } from 'react';
import {
  Camera,
  MessageSquare, Terminal, Monitor, Film, Database, 
  Activity, Shield, Zap, Search, BookOpen, Layers,
  Dna, Cpu, AlertTriangle, RefreshCcw, ArrowRight, Send, CheckCircle2,
  Crosshair, Disc, Radio, Box, Clock, Youtube, ExternalLink, Play, Pause, Users, Eye,
  Lock, Wifi, Globe, Command, ChevronRight, Binary, Download, Package, 
  Settings, User, MapPin, TrendingUp, Info, LayoutGrid, Moon, Music, Target,
  Cloud, HardDrive, Trash2, FileText, Upload, Brain,
  PanelLeft, PanelLeftClose, PanelRight, PanelRightClose,
  Maximize2, Minimize2, Keyboard, X, Volume2, VolumeX, Menu, Sparkles,
  ArrowUp, Navigation, Compass, History
} from 'lucide-react';
import AiLibraryView from './components/AiLibraryView';
import PhotosBridgeView from './components/PhotosBridgeView';
import SpatialCanvasView from './components/gratial/SpatialCanvasView';
import StemVisualizerView from './components/StemVisualizerView';
import {
  SUNO_PROFILE,
  SUNO_PERSONAS,
  SUNO_PLAYLISTS,
  SUNO_TRACKS,
  DEFAULT_SUNO_SET_PLAN
} from './data/sunoCatalog';
import { startGalactusLoop } from './services/galactus-loop';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  onAuthStateChanged, 
  signInWithCustomToken,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  addDoc, 
  query, 
  orderBy, 
  limit, 
  getDocs,
  getDocFromServer
} from 'firebase/firestore';
import { GoogleGenAI } from '@google/genai';
import firebaseConfig from './lib/firebase-config';

// --- CONFIGURATION ---
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId); 
export const auth = getAuth(app);
const appId = 'animus-nexus-v4';

// Gemini AI Setup
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
const MODEL_NAME = 'gemini-3-flash-preview';
const TTS_MODEL_NAME = 'gemini-3.1-flash-tts-preview';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.warn('[Firestore Telemetry Info]:', errInfo);
}

async function testConnection() {
  const testPath = `artifacts/${appId}/public/connectivity`;
  try {
    await getDocFromServer(doc(db, testPath));
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

const DEFAULT_VAULT_SEEDS = [
  {
    id: 'frag_init_01',
    name: 'LEGENDARY_COMPONENT_X1',
    district: 'WATSON_DISTRICT',
    fragment: 'MEM_FRAG_882',
    sync_integrity: 98.4,
    timestamp: Date.now() - 3600000
  },
  {
    id: 'frag_init_02',
    name: 'ZENITH_VOID_RESONATOR',
    district: 'CHARTER_HILL',
    fragment: 'MEM_FRAG_914',
    sync_integrity: 99.1,
    timestamp: Date.now() - 7200000
  },
  {
    id: 'frag_init_03',
    name: 'CHRONO_PHANTASM_LATTICE',
    district: 'JAPANTOWN_NEXUS',
    fragment: 'MEM_FRAG_704',
    sync_integrity: 97.8,
    timestamp: Date.now() - 10800000
  }
];

const VALID_TABS = ['vision', 'chat', 'ai_library', 'codex', 'photos', 'stems', 'nodes', 'spatial', 'aether', 'set_planner', 'drive'];

const getInitialTab = (): string => {
  if (typeof window !== 'undefined' && window.location.hash) {
    const hash = window.location.hash.replace('#', '').trim();
    if (VALID_TABS.includes(hash)) return hash;
  }
  return 'vision';
};

export default function App() {
  const [user, setUser] = useState(auth.currentUser);
  const [activeTab, setActiveTab] = useState<string>(getInitialTab);
  const [pageHistory, setPageHistory] = useState<string[]>(() => [getInitialTab()]);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  // Viewport scroll references for autoscrolling
  const mainScrollRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const vaultScrollRef = useRef<HTMLDivElement | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [isGlitching, setIsGlitching] = useState(false);
  const [isAiTyping, setIsAiTyping] = useState(false);
  
  // Google Drive State
  const [driveToken, setDriveToken] = useState<string | null>(null);
  const [driveFiles, setDriveFiles] = useState<any[]>([]);
  const [isFetchingDrive, setIsFetchingDrive] = useState(false);
  const [isUploadingDrive, setIsUploadingDrive] = useState(false);
  const [driveStatusMessage, setDriveStatusMessage] = useState<string | null>(null);
  const [showAllDriveFiles, setShowAllDriveFiles] = useState(false);
  const [driveNoteTitle, setDriveNoteTitle] = useState('Ambient_OS_Log');
  const [driveNoteText, setDriveNoteText] = useState('');

  // Set Planner Tracks State (Seeded with @emergenceofone Coalescence Protocol 138->145 BPM Progression)
  const [plannerTracks, setPlannerTracks] = useState<any[]>(DEFAULT_SUNO_SET_PLAN);
  const [selectedSunoPlannerIndex, setSelectedSunoPlannerIndex] = useState<number>(0);

  // Live Suno Stream Preview State (for Codex & Set Planner)
  const [previewTrackId, setPreviewTrackId] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const togglePreviewAudio = (trackId: string, audioUrl?: string) => {
    if (!audioUrl) return;
    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio();
      previewAudioRef.current.onended = () => setPreviewTrackId(null);
    }
    if (previewTrackId === trackId) {
      previewAudioRef.current.pause();
      setPreviewTrackId(null);
    } else {
      previewAudioRef.current.pause();
      previewAudioRef.current.src = audioUrl;
      previewAudioRef.current.play().catch((err) => console.warn('Preview playback blocked:', err));
      setPreviewTrackId(trackId);
    }
  };

  // Set Planner Row Editors State
  const [plannerTitleInput, setPlannerTitleInput] = useState('');
  const [plannerArtistInput, setPlannerArtistInput] = useState('Ambient (@emergenceofone)');
  const [plannerBpmInput, setPlannerBpmInput] = useState(138);
  const [plannerKeyInput, setPlannerKeyInput] = useState('8A');
  const [plannerTransitionInput, setPlannerTransitionInput] = useState('Phrase-Locked Bass Swap');

  // UI Mobility & Control States
  const [isMobile, setIsMobile] = useState<boolean>(() => typeof window !== 'undefined' ? window.innerWidth < 1024 : false);
  const [leftSidebarOpen, setLeftSidebarOpen] = useState<boolean>(() => typeof window !== 'undefined' ? window.innerWidth >= 1024 : true);
  const [rightSidebarOpen, setRightSidebarOpen] = useState<boolean>(() => typeof window !== 'undefined' ? window.innerWidth >= 1024 : true);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [commandSearch, setCommandSearch] = useState<string>('');
  const [isHelpModalOpen, setIsHelpModalOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Resize listener for adaptive mobility
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fullscreen change listener
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Extraction State
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractProgress, setExtractProgress] = useState(0);
  const [vaultItems, setVaultItems] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('ambient_vault_items');
      return saved ? JSON.parse(saved) : DEFAULT_VAULT_SEEDS;
    } catch {
      return DEFAULT_VAULT_SEEDS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('ambient_vault_items', JSON.stringify(vaultItems));
    } catch {}
  }, [vaultItems]);

  // Live System Telemetry State
  const [liveTelemetry, setLiveTelemetry] = useState<{
    activeObservers: number;
    bitrate: string;
    latency: string;
    systemLoad: string;
    pulseCount: number;
    recentPulses: any[];
  }>({
    activeObservers: 12408,
    bitrate: '6.2 MBPS',
    latency: '18MS',
    systemLoad: '24%',
    pulseCount: 0,
    recentPulses: []
  });
  const [latestPulseToast, setLatestPulseToast] = useState<string | null>(null);

  const [visionState, setVisionState] = useState({ 
    district: "WATSON_DISTRICT", 
    action: "Memory Stream Active", 
    active: true,
    image: null,
    coherence: 0.96,
    loot_detected: "LEGENDARY_COMPONENT_X1",
    sequence: "01",
    fragment_id: "MEM_FRAG_882",
    sync_status: "SYNCHRONIZED"
  });

  // Visualizer State
  const [vizBpm, setVizBpm] = useState(145);
  const [vizColor, setVizColor] = useState('#00D4FF');
  const [vizPattern, setVizPattern] = useState('neural'); // neural, geometric, flow
  const [codexSortBy, setCodexSortBy] = useState<'bpm_asc' | 'bpm_desc' | 'key_asc' | 'key_desc' | 'plays_desc'>('plays_desc');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Web Audio Context & Analyser for Live Sonic Reactivity
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioSourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  const initWebAudio = () => {
    if (audioCtxRef.current || !previewAudioRef.current) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.8;

      const source = ctx.createMediaElementSource(previewAudioRef.current);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      audioSourceRef.current = source;
    } catch (e) {
      console.debug('Web Audio initialization deferred:', e);
    }
  };

  useEffect(() => {
    if (activeTab !== 'nodes' || !canvasRef.current) return;
    
    initWebAudio();
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;
    const freqData = new Uint8Array(analyserRef.current ? analyserRef.current.frequencyBinCount : 32);

    const render = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      time += (vizBpm / 60) / 60; // Sync to BPM

      // Extract real audio frequency energy if playing
      let audioBassBoost = 1.0;
      let audioTrebleEnergy = 1.0;
      if (analyserRef.current && previewTrackId) {
        analyserRef.current.getByteFrequencyData(freqData);
        // Average low frequency bins (0..8)
        let lowSum = 0;
        for (let b = 0; b < 8; b++) lowSum += freqData[b] || 0;
        const lowAvg = lowSum / 8;
        audioBassBoost = 1.0 + (lowAvg / 255) * 1.5;

        // Average high frequency bins (16..32)
        let highSum = 0;
        for (let b = 16; b < Math.min(32, freqData.length); b++) highSum += freqData[b] || 0;
        audioTrebleEnergy = 1.0 + (highSum / 16 / 255) * 1.2;
      }

      ctx.fillStyle = 'rgba(2, 4, 6, 0.15)'; // Trail effect
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = vizColor;
      ctx.lineWidth = 1;

      if (vizPattern === 'neural') {
        // Neural Pulse Pattern (frequency reactive)
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const pulse = (Math.sin(time * Math.PI * 2) * 0.2 + 0.8) * audioBassBoost;

        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          const angle = (i / 8) * Math.PI * 2 + (time * 0.1);
          const r = (100 * pulse + (i * 20)) * audioBassBoost;
          ctx.arc(centerX, centerY, Math.max(0, r), 0, Math.PI * 2);
          ctx.globalAlpha = (1 - (i / 8)) * 0.5 * audioTrebleEnergy;
          ctx.stroke();
        }

        // Particle connections
        for (let i = 0; i < 12; i++) {
          const angle = (i / 12) * Math.PI * 2 + time;
          const x = centerX + Math.cos(angle) * (150 * pulse);
          const y = centerY + Math.sin(angle) * (150 * pulse);
          
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(x, y);
          ctx.globalAlpha = 0.15;
          ctx.stroke();
          
          ctx.beginPath();
          ctx.arc(x, y, 2.5 * audioBassBoost, 0, Math.PI * 2);
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = vizColor;
          ctx.fill();
        }
      } else if (vizPattern === 'geometric') {
        // Cyber Grid Pattern
        const step = 40;
        const offset = (time * 100) % step;
        ctx.globalAlpha = 0.12 * audioBassBoost;
        
        for (let x = offset; x < canvas.width; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }
        for (let y = offset; y < canvas.height; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }

        // Central Poly (reactive to sub-bass)
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        const sides = 6;
        const size = (120 + Math.sin(time * Math.PI * 4) * 10) * audioBassBoost;
        for (let i = 0; i <= sides; i++) {
          const ang = (i / sides) * Math.PI * 2 + time * 0.5;
          const px = canvas.width / 2 + Math.cos(ang) * size;
          const py = canvas.height / 2 + Math.sin(ang) * size;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      } else {
        // High Velocity Flow
        ctx.globalAlpha = 0.45;
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.moveTo(0, canvas.height * (i / 6));
          for (let x = 0; x < canvas.width; x += 10) {
            const freqSample = (freqData[x % freqData.length] || 0) / 255;
            const y = canvas.height * (i / 6) + Math.sin((x * 0.01) + time * 5 + i) * (30 * audioBassBoost + freqSample * 20);
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [activeTab, vizBpm, vizColor, vizPattern, previewTrackId]);

  useEffect(() => {
    testConnection();
    startGalactusLoop();
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleTimeString()), 1000);
    const glitchTimer = setInterval(() => {
      if (Math.random() > 0.95) {
        setIsGlitching(true);
        setTimeout(() => setIsGlitching(false), 150);
      }
    }, 2000);
    return () => { clearInterval(timer); clearInterval(glitchTimer); };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Hook up to live telemetry (SSE real-time stream + fallback polling)
  useEffect(() => {
    let evtSource: EventSource | null = null;
    let fallbackInterval: any = null;

    const setupSSE = () => {
      try {
        evtSource = new EventSource('/api/telemetry/stream');
        evtSource.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            setLiveTelemetry((prev) => {
              // If a new pulse arrived, briefly surface a toast
              if (data.recentPulses?.length > 0 && data.pulseCount > prev.pulseCount) {
                const latest = data.recentPulses[data.recentPulses.length - 1];
                setLatestPulseToast(`${latest.type.toUpperCase()}: ${latest.magnitude}`);
                setTimeout(() => setLatestPulseToast(null), 3000);
              }
              return {
                activeObservers: data.activeObservers || prev.activeObservers,
                bitrate: data.bitrate || prev.bitrate,
                latency: data.latency || prev.latency,
                systemLoad: data.systemLoad || prev.systemLoad,
                pulseCount: data.pulseCount ?? prev.pulseCount,
                recentPulses: data.recentPulses || prev.recentPulses
              };
            });
          } catch (e) {
            console.error('Error parsing telemetry stream:', e);
          }
        };

        evtSource.onerror = () => {
          // If SSE encounters an error, fall back to periodic REST fetch
          evtSource?.close();
          evtSource = null;
          if (!fallbackInterval) {
            fallbackInterval = setInterval(fetchFallbackTelemetry, 3000);
          }
        };
      } catch {
        fallbackInterval = setInterval(fetchFallbackTelemetry, 3000);
      }
    };

    const fetchFallbackTelemetry = async () => {
      try {
        const res = await fetch('/api/telemetry');
        if (res.ok) {
          const data = await res.json();
          setLiveTelemetry((prev) => ({
            activeObservers: data.activeObservers || prev.activeObservers,
            bitrate: data.bitrate || prev.bitrate,
            latency: data.latency || prev.latency,
            systemLoad: data.systemLoad || prev.systemLoad,
            pulseCount: data.pulseCount ?? prev.pulseCount,
            recentPulses: data.recentPulses || prev.recentPulses
          }));
        }
      } catch (err) {
        // Local state drift simulation if offline
        setLiveTelemetry((prev) => {
          const drift = Math.floor(Math.random() * 5) - 2;
          return {
            ...prev,
            activeObservers: Math.max(12400, prev.activeObservers + drift)
          };
        });
      }
    };

    setupSSE();

    return () => {
      if (evtSource) evtSource.close();
      if (fallbackInterval) clearInterval(fallbackInterval);
    };
  }, []);

  // Global Keyboard Navigation & Hotkeys Engine
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName);
      
      // Ctrl+K or Cmd+K: Open/close Command Palette
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
        return;
      }

      // Escape: Close Command Palette, Help Modal, or mobile drawers
      if (e.key === 'Escape') {
        if (isCommandPaletteOpen) {
          setIsCommandPaletteOpen(false);
          return;
        }
        if (isHelpModalOpen) {
          setIsHelpModalOpen(false);
          return;
        }
        if (isMobile) {
          setLeftSidebarOpen(false);
          setRightSidebarOpen(false);
        }
        return;
      }

      // If user is currently typing in an input field, do not trigger single-key hotkeys
      if (isInput) return;

      // 1 - 0: Instant tab switching
      const tabMap: Record<string, string> = {
        '1': 'chat',
        '2': 'vision',
        '3': 'ai_library',
        '4': 'codex',
        '5': 'photos',
        '6': 'stems',
        '7': 'spatial',
        '8': 'aether',
        '9': 'set_planner',
        '0': 'drive'
      };
      if (tabMap[e.key]) {
        e.preventDefault();
        setActiveTab(tabMap[e.key]);
        return;
      }

      // Space: Toggle Audio Preview Play/Pause
      if (e.code === 'Space') {
        e.preventDefault();
        if (previewAudioRef.current) {
          if (previewAudioRef.current.paused) {
            previewAudioRef.current.play().catch(() => {});
          } else {
            previewAudioRef.current.pause();
          }
        } else if (plannerTracks.length > 0) {
          togglePreviewAudio(plannerTracks[0].id, plannerTracks[0].audioUrl);
        }
        return;
      }

      // '[' : Toggle Left Vitals Sidebar
      if (e.key === '[') {
        e.preventDefault();
        setLeftSidebarOpen(prev => !prev);
        return;
      }

      // ']' : Toggle Right Vault Sidebar
      if (e.key === ']') {
        e.preventDefault();
        setRightSidebarOpen(prev => !prev);
        return;
      }

      // 'f' / 'F' : Toggle Fullscreen HUD
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      // 'e' / 'E' : Extract Memory Fragment
      if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        handleExtraction();
        return;
      }

      // 'g' / 'G' : Coherence Glitch Pulse
      if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        setIsGlitching(true);
        setTimeout(() => setIsGlitching(false), 300);
        return;
      }

      // '?' : Toggle Help / Keyboard Shortcuts Modal
      if (e.key === '?') {
        e.preventDefault();
        setIsHelpModalOpen(prev => !prev);
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, isHelpModalOpen, isMobile, plannerTracks]);

  // Page Tracking Engine: Hash Sync & Browser Back/Forward navigation
  useEffect(() => {
    const handleHashSync = () => {
      const hash = window.location.hash.replace('#', '').trim();
      if (VALID_TABS.includes(hash) && hash !== activeTab) {
        setActiveTab(hash);
      }
    };

    window.addEventListener('hashchange', handleHashSync);
    window.addEventListener('popstate', handleHashSync);
    return () => {
      window.removeEventListener('hashchange', handleHashSync);
      window.removeEventListener('popstate', handleHashSync);
    };
  }, [activeTab]);

  // Sync activeTab to URL Hash & Telemetry History Stack
  useEffect(() => {
    const targetHash = '#' + activeTab;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    setPageHistory(prev => (prev[prev.length - 1] === activeTab ? prev : [...prev, activeTab]));
  }, [activeTab]);

  // Autoscroll to top of newly opened section
  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTab]);

  // Autoscroll chat/telemetry log to bottom on new message
  useEffect(() => {
    if (activeTab === 'chat' && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isAiTyping, activeTab]);

  // Autoscroll Local Vault to top when new fragment is added
  useEffect(() => {
    if (vaultScrollRef.current) {
      vaultScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [vaultItems.length]);

  // Track viewport scroll depth for "Scroll to Top" button
  useEffect(() => {
    const scrollEl = mainScrollRef.current;
    if (!scrollEl) return;

    const handleScroll = () => {
      setShowScrollTop(scrollEl.scrollTop > 320);
    };

    scrollEl.addEventListener('scroll', handleScroll, { passive: true });
    return () => scrollEl.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    // Force Google Account Chooser modal so user can pick their desired Google account
    provider.setCustomParameters({ prompt: 'select_account' });
    provider.addScope('https://www.googleapis.com/auth/drive');
    provider.addScope('https://www.googleapis.com/auth/photoslibrary.readonly');
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setDriveToken(credential.accessToken);
      }
      if (result.user) {
        setUser(result.user);
      }
    } catch (e: any) {
      console.warn("Google Auth Popup cancelled or unconfigured:", e);
      // If user deliberately cancelled the popup (popup-closed-by-user), don't force auto-login
      if (e.code === 'auth/popup-closed-by-user') {
        return;
      }
      // Auto-fallback: If Firebase project unconfigured or blocked by environment, establish sovereign local session
      setUser({
        uid: 'sovereign-guest-nexus',
        displayName: 'Ambient Sovereign Node',
        email: 'ambient@emergenceofone.nexus',
        emailVerified: true,
        isAnonymous: true
      });
    }
  };

  const handleGuestEntry = () => {
    setUser({
      uid: 'sovereign-guest-nexus',
      displayName: 'Ambient Sovereign Node',
      email: 'ambient@emergenceofone.nexus',
      emailVerified: true,
      isAnonymous: true
    });
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setDriveToken(null);
    } catch (e) {
      console.error("Logout Failure:", e);
      setUser(null);
      setDriveToken(null);
    }
  };

  const handleConnectDrive = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    provider.addScope('https://www.googleapis.com/auth/drive');
    provider.addScope('https://www.googleapis.com/auth/drive.file');
    provider.addScope('https://www.googleapis.com/auth/photoslibrary.readonly');
    try {
      setDriveStatusMessage("Opening Google Biometric & Drive Authorization...");
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setDriveToken(credential.accessToken);
        setDriveStatusMessage("OAuth Bridge Secured - Google Drive connection active.");
        fetchDriveFiles(credential.accessToken);
      } else {
        throw new Error("Google OAuth did not return an OAuth Access Token for Drive.");
      }
    } catch (e: any) {
      console.error("Drive Authorization Error:", e);
      if (e.code === 'auth/popup-closed-by-user') {
        setDriveStatusMessage("Authorization cancelled by user.");
      } else if (e.code === 'auth/unauthorized-domain') {
        setDriveStatusMessage(`OAuth Domain Unlisted: Please add localhost to Firebase Auth Authorized Domains.`);
      } else {
        setDriveStatusMessage(`Drive Link Rejected: ${e.message || 'Unknown error'}`);
      }
    }
  };

  const fetchDriveFiles = async (token = driveToken) => {
    if (!token) return;
    setIsFetchingDrive(true);
    setDriveStatusMessage("Syncing cloud metadata...");
    try {
      // Query criteria
      const queryParam = showAllDriveFiles 
        ? encodeURIComponent("trashed = false")
        : encodeURIComponent("name contains 'Ambient_OS_' and trashed = false");
      const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${queryParam}&orderBy=modifiedTime desc`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Drive response error");
      const data = await res.json();
      setDriveFiles(data.files || []);
      setDriveStatusMessage(null);
    } catch (e) {
      console.error("Fetch Drive Files Error:", e);
      setDriveStatusMessage("Offline state or invalid token context.");
    } finally {
      setIsFetchingDrive(false);
    }
  };

  useEffect(() => {
    if (driveToken && activeTab === 'drive') {
      fetchDriveFiles(driveToken);
    }
  }, [driveToken, activeTab, showAllDriveFiles]);

  const savePlanToDrive = async (filename: string) => {
    if (!driveToken) {
      setDriveStatusMessage("Google Drive access token missing.");
      return;
    }
    setIsUploadingDrive(true);
    setDriveStatusMessage(`Syncing list [${filename}]...`);
    try {
      const name = filename.endsWith('.json') ? filename : `${filename}.json`;
      const metadata = { name, mimeType: 'application/json' };
      const fileContent = JSON.stringify({
        appId,
        timestamp: Date.now(),
        type: 'set_plan',
        tracks: plannerTracks,
        avgBpm: Math.round(plannerTracks.reduce((acc, curr) => acc + (curr.bpm || 0), 0) / (plannerTracks.length || 1))
      }, null, 2);

      const boundary = 'gdrive_upload_boundary_ambient';
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelimiter = `\r\n--${boundary}--`;

      const body = 
        delimiter +
        'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
        JSON.stringify(metadata) +
        delimiter +
        'Content-Type: application/json\r\n\r\n' +
        fileContent +
        closeDelimiter;

      const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${driveToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`
        },
        body
      });

      if (!res.ok) throw new Error("Multipart raw write failed");
      setDriveStatusMessage("Set Plan successfully backed up to Google Drive!");
      fetchDriveFiles(driveToken);
    } catch (e) {
      console.error(e);
      setDriveStatusMessage("Failed to backup plan to Google Drive.");
    } finally {
      setIsUploadingDrive(false);
    }
  };

  const uploadCustomNote = async () => {
    if (!driveToken) {
      setDriveStatusMessage("Google Drive access token missing.");
      return;
    }
    if (!driveNoteText.trim()) {
      alert("Note content empty.");
      return;
    }
    setIsUploadingDrive(true);
    setDriveStatusMessage(`Uploading log [${driveNoteTitle}]...`);
    try {
      const name = driveNoteTitle.endsWith('.txt') ? driveNoteTitle : `${driveNoteTitle}.txt`;
      const metadata = { name, mimeType: 'text/plain' };

      const boundary = 'gdrive_upload_boundary_ambient';
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelimiter = `\r\n--${boundary}--`;

      const body = 
        delimiter +
        'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
        JSON.stringify(metadata) +
        delimiter +
        'Content-Type: text/plain\r\n\r\n' +
        driveNoteText +
        closeDelimiter;

      const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${driveToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`
        },
        body
      });

      if (!res.ok) throw new Error("Note upload failed");
      setDriveStatusMessage("Personal note saved securely to Drive!");
      setDriveNoteText('');
      fetchDriveFiles(driveToken);
    } catch (e) {
      console.error(e);
      setDriveStatusMessage("Failed to upload note to Google Drive.");
    } finally {
      setIsUploadingDrive(false);
    }
  };

  const loadPlanFromDrive = async (fileId: string) => {
    if (!driveToken) return;
    setDriveStatusMessage("Fetching sequence file...");
    try {
      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
        headers: { Authorization: `Bearer ${driveToken}` }
      });
      if (!res.ok) throw new Error("Alt media fetch rejected");
      const data = await res.json();
      if (data && Array.isArray(data.tracks)) {
        setPlannerTracks(data.tracks);
        setDriveStatusMessage("Sequence loaded and synchronized with central console.");
        setActiveTab('set_planner');
      } else {
        throw new Error("Data schema incompatible");
      }
    } catch (e) {
      console.error(e);
      setDriveStatusMessage("Failed to decode Plan content (non-compatible JSON).");
    }
  };

  const deleteDriveFile = async (fileId: string, filename: string) => {
    const confirmed = window.confirm(`Confirm destructive pipeline: Delete [${filename}] from Google Drive? This action cannot be undone.`);
    if (!confirmed) return;
    if (!driveToken) return;
    setDriveStatusMessage(`Deleting [${filename}]...`);
    try {
      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${driveToken}` }
      });
      if (!res.ok) throw new Error("Delete failed");
      setDriveStatusMessage("File purged successfully.");
      fetchDriveFiles(driveToken);
    } catch (e) {
      console.error(e);
      setDriveStatusMessage("Drive delete request failed.");
    }
  };

  useEffect(() => {
    if (!user || user.uid === 'sovereign-guest-nexus') return;
    
    const visionPath = `artifacts/${appId}/public/data/vision_node/current_state`;
    const visionRef = doc(db, visionPath);
    const unsubVision = onSnapshot(visionRef, (docSnap) => {
      if (docSnap.exists()) setVisionState(prev => ({ ...prev, ...docSnap.data() }));
    }, (err) => handleFirestoreError(err, OperationType.GET, visionPath));

    const vaultPath = `artifacts/${appId}/users/${user.uid}/vault`;
    const vaultRef = collection(db, vaultPath);
    const unsubVault = onSnapshot(vaultRef, (s) => {
      if (s.docs.length > 0) { setVaultItems(s.docs.map(d => ({ id: d.id, ...d.data() }))); }
    }, (err) => handleFirestoreError(err, OperationType.LIST, vaultPath));

    const msgPath = `artifacts/${appId}/users/${user.uid}/messages`;
    const msgQuery = query(collection(db, msgPath), orderBy('timestamp', 'asc'));
    const unsubMsg = onSnapshot(msgQuery, (s) => {
      setMessages(s.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => handleFirestoreError(err, OperationType.LIST, msgPath));

    return () => { unsubVision(); unsubVault(); unsubMsg(); };
  }, [user]);

  const handleExtraction = async () => {
    if (isExtracting || !visionState.loot_detected || !user) return;
    setIsExtracting(true);
    let progress = 0;
    const interval = setInterval(() => {
      progress += 2;
      setExtractProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        finalizeExtraction();
      }
    }, 50);
  };

  const finalizeExtraction = async () => {
    if (!user) return;
    const newItem = {
      id: `frag_${Date.now()}`,
      name: visionState.loot_detected,
      district: visionState.district,
      fragment: visionState.fragment_id,
      sync_integrity: 98.4,
      timestamp: Date.now()
    };
    
    // Optimistically update local vault state immediately
    setVaultItems(prev => [newItem, ...prev]);
    setMessages(prev => [
      ...prev,
      {
        id: `sys_${Date.now()}`,
        role: 'system',
        text: `LOG: Genetic fragment [${newItem.name}] successfully localized in private cluster.`,
        timestamp: Date.now(),
        type: 'extraction_success'
      }
    ]);

    const vaultPath = `artifacts/${appId}/users/${user.uid}/vault`;
    const msgPath = `artifacts/${appId}/users/${user.uid}/messages`;

    try {
      if (user.uid !== 'sovereign-guest-nexus') {
        await addDoc(collection(db, vaultPath), newItem);
        await addDoc(collection(db, msgPath), {
          role: 'system',
          text: `LOG: Genetic fragment [${newItem.name}] successfully localized in private cluster.`,
          timestamp: Date.now(),
          type: 'extraction_success'
        });
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, vaultPath);
    } finally {
      setIsExtracting(false);
      setExtractProgress(0);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !user || isAiTyping) return;

    const text = inputText;
    setInputText('');
    const msgPath = `artifacts/${appId}/users/${user.uid}/messages`;

    try {
      if (!user.emailVerified) {
        console.warn("User email not verified. Message write may fail.");
      }
      await addDoc(collection(db, msgPath), {
        role: 'user',
        text,
        timestamp: Date.now(),
        context: visionState.district
      });

      setIsAiTyping(true);
      
      const history: any[] = messages.slice(-10).map(m => ({
        role: m.role === 'ai' ? 'model' : 'user',
        parts: [{ text: m.text }],
      }));
      history.push({ role: 'user', parts: [{ text }] });

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: history,
        config: {
          systemInstruction: `You are the Animus 4.0 // Nexus AI. 
            Current Context: ${visionState.district}
            Subject Sync: ${visionState.coherence * 100}%
            Persona: High-tech, cold, analytical but helpful agent. 
            Background: You assist psytrance DJs (like Ambient) and producers with "memory extraction" and set planning.
            Knowledge: The user likes psychedelic progressive trance.
            Task: Assist with sequencing memories into sets (e.g., 145-148 BPM extractions) or exploring darker sonic archetypes.
            Be brief and stay in character.`,
        },
      });

      const aiText = response.text || "Synchronicity error.";

      await addDoc(collection(db, msgPath), {
        role: 'ai',
        text: aiText,
        timestamp: Date.now(),
        context: visionState.district
      });

    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, msgPath);
    } finally {
      setIsAiTyping(false);
    }
  };

  // Reusable CSS classes for clickable highlighting
  const clickableStyle = "cursor-pointer transition-all duration-200 hover:ring-1 hover:ring-[#00D4FF] hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] active:scale-95 active:shadow-[0_0_5px_rgba(0,212,255,0.8)]";
  const navButtonStyle = "flex flex-col items-center gap-1.5 transition-all group w-20 shrink-0 relative py-2";

  if (!user) {
    return (
      <div className={`flex flex-col items-center justify-center h-dvh bg-[#020406] text-[#A0D4FF] font-sans transition-all duration-75 ${isGlitching ? 'skew-x-1 opacity-80' : ''}`}>
        <div className="fixed top-0 left-0 w-full h-[1px] bg-[#00D4FF]/30 shadow-[0_0_15px_#00D4FF] z-[201] animate-[scan_8s_linear_infinite]" />
        
        <div className="max-w-md w-full p-8 border border-[#00D4FF]/20 bg-black/40 backdrop-blur-xl space-y-8 text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-[#00D4FF]/5 to-transparent pointer-events-none" />
          
          <Dna className="w-16 h-16 text-[#00D4FF] mx-auto animate-pulse" />
          
          <div className="space-y-2">
            <h1 className="text-2xl font-black uppercase tracking-[0.5em] text-white">Aetherium</h1>
            <p className="text-[8px] font-mono text-[#00D4FF]/60 uppercase tracking-[1em]">Identity Firewall Active</p>
          </div>

          <div className="p-4 bg-white/5 border border-white/10 rounded-sm">
            <p className="text-[10px] text-slate-400 leading-relaxed">
              UNAUTHORIZED ACCESS DETECTED. PLEASE INITIALIZE NEURAL LINK VIA BIOMETRIC GATEWAY.
            </p>
          </div>

          <button 
            onClick={handleLogin}
            className="w-full py-4 bg-[#00D4FF]/10 border border-[#00D4FF]/40 hover:bg-[#00D4FF] hover:text-black transition-all font-black uppercase tracking-[0.3em] text-xs flex items-center justify-center gap-4 group"
          >
            <Shield className="w-4 h-4 group-hover:rotate-12 transition-transform" />
            Initialize Link (Google Auth)
          </button>

          <button 
            onClick={handleGuestEntry}
            className="w-full py-3 bg-white/5 border border-white/10 hover:border-[#00D4FF] hover:bg-[#00D4FF]/20 text-[#00D4FF] transition-all font-mono uppercase tracking-[0.2em] text-[10px] flex items-center justify-center gap-2"
          >
            <Zap className="w-3.5 h-3.5" />
            Enter Directly // Sovereign Node (Offline / Demo)
          </button>
        </div>

        <p className="fixed bottom-8 text-[7px] font-mono text-slate-700 tracking-[0.5em] uppercase">Abstergo Cloud Services // Secure Entry v4.0</p>
        
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes scan {
            0% { transform: translateY(-100%); opacity: 0; }
            10% { opacity: 0.2; }
            90% { opacity: 0.2; }
            100% { transform: translateY(110vh); opacity: 0; }
          }
        `}} />
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-dvh bg-[#020406] text-[#A0D4FF] font-sans overflow-hidden transition-all duration-75 ${isGlitching ? 'skew-x-1 opacity-80' : ''}`}>
      
      {/* HUD SCANLINES */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-[200] border-[16px] border-[#00D4FF]/5" />
      <div className="fixed top-0 left-0 w-full h-[1px] bg-[#00D4FF]/30 shadow-[0_0_15px_#00D4FF] z-[201] animate-[scan_8s_linear_infinite]" />

      {/* HEADER SECTION: Core Identity */}
      <header className="h-16 shrink-0 border-b border-[#00D4FF]/10 flex items-center justify-between px-6 lg:px-10 bg-black/95 z-[150]">
        <div className="flex items-center gap-6">
          <Dna className={`w-5 h-5 text-[#00D4FF] ${isExtracting ? 'animate-spin' : 'animate-pulse'}`} />
          <div className="h-8 w-[1px] bg-white/10 mx-2 hidden sm:block" />
          <div>
            <h1 className="text-[10px] font-black uppercase tracking-[0.5em] text-white">Animus 4.0 // Nexus</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-[7px] font-mono text-[#00D4FF]/60 uppercase tracking-widest">Coherence: {(visionState.coherence * 100).toFixed(1)}%</p>
              <span className="text-[7px] font-mono text-slate-600 hidden sm:inline">•</span>
              <p className="text-[7px] font-mono text-emerald-400 uppercase tracking-widest hidden sm:flex items-center gap-1">
                <Navigation className="w-2 h-2 text-emerald-400" />
                /{activeTab} <span className="text-slate-500 text-[6px]">#{pageHistory.length}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
           {/* Mobility Toolbar: Left Sidebar Toggle */}
           <button
             onClick={() => setLeftSidebarOpen(prev => !prev)}
             title="Toggle System Vitals [Hotkey: []"
             className={`p-1.5 sm:p-2 rounded border transition-all text-xs flex items-center gap-1.5 ${
               leftSidebarOpen 
                 ? 'bg-[#00D4FF]/20 border-[#00D4FF] text-[#00D4FF] shadow-[0_0_10px_rgba(0,212,255,0.3)]' 
                 : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-[#00D4FF]/50'
             }`}
           >
             {leftSidebarOpen ? <PanelLeftClose className="w-3.5 h-3.5" /> : <PanelLeft className="w-3.5 h-3.5" />}
             <span className="hidden xl:inline text-[8px] font-mono font-bold uppercase tracking-widest">Vitals</span>
           </button>

           {/* Command Palette Trigger */}
           <button
             onClick={() => setIsCommandPaletteOpen(true)}
             title="Command Palette [Hotkey: ⌘K / Ctrl+K]"
             className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 bg-white/5 hover:bg-[#00D4FF]/10 border border-white/10 hover:border-[#00D4FF]/40 rounded transition-all text-slate-300 hover:text-[#00D4FF]"
           >
             <Command className="w-3.5 h-3.5 text-[#00D4FF]" />
             <span className="hidden sm:inline text-[9px] font-mono tracking-wider">COMMAND</span>
             <kbd className="hidden md:inline-block px-1.5 py-0.5 bg-black/60 border border-white/15 rounded text-[7px] font-mono text-[#00D4FF]">⌘K</kbd>
           </button>

           {/* Fullscreen HUD Toggle */}
           <button
             onClick={toggleFullscreen}
             title="Toggle Fullscreen HUD [Hotkey: F]"
             className={`p-1.5 sm:p-2 rounded border transition-all ${
               isFullscreen 
                 ? 'bg-[#00D4FF]/20 border-[#00D4FF] text-[#00D4FF]' 
                 : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-[#00D4FF]/50'
             }`}
           >
             {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
           </button>

           {/* Keyboard Shortcuts Guide */}
           <button
             onClick={() => setIsHelpModalOpen(true)}
             title="Keyboard Shortcuts Guide [Hotkey: ?]"
             className="p-1.5 sm:p-2 bg-white/5 border border-white/10 hover:border-[#00D4FF]/50 text-slate-400 hover:text-[#00D4FF] rounded transition-all hidden sm:block"
           >
             <Keyboard className="w-3.5 h-3.5" />
           </button>

           {/* Right Sidebar Toggle */}
           <button
             onClick={() => setRightSidebarOpen(prev => !prev)}
             title="Toggle Local Vault [Hotkey: ]]"
             className={`p-1.5 sm:p-2 rounded border transition-all text-xs flex items-center gap-1.5 ${
               rightSidebarOpen 
                 ? 'bg-[#00D4FF]/20 border-[#00D4FF] text-[#00D4FF] shadow-[0_0_10px_rgba(0,212,255,0.3)]' 
                 : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-[#00D4FF]/50'
             }`}
           >
             {rightSidebarOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRight className="w-3.5 h-3.5" />}
             <span className="hidden xl:inline text-[8px] font-mono font-bold uppercase tracking-widest">Vault</span>
             <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[7px] font-mono rounded-full font-bold">
               {vaultItems.length}
             </span>
           </button>

           <div className="hidden lg:flex flex-col items-end pl-2 border-l border-white/10">
              <span className="text-[7px] font-black text-slate-600 uppercase tracking-widest">Network</span>
              <span className="text-[9px] font-mono text-emerald-500 flex items-center gap-1.5"><Wifi className="w-2 h-2" /> ENCRYPTED</span>
           </div>

           {user && (
             <div className="flex items-center gap-3 pl-4 border-l border-white/10">
               {user.photoURL ? (
                 <img src={user.photoURL} alt="Avatar" className="w-6 h-6 rounded-full border border-[#00D4FF]/40 object-cover" />
               ) : (
                 <div className="w-6 h-6 rounded-full bg-[#00D4FF]/20 border border-[#00D4FF]/40 flex items-center justify-center">
                   <User className="w-3.5 h-3.5 text-[#00D4FF]" />
                 </div>
               )}
               <div className="hidden sm:block text-left">
                 <p className="text-[9px] font-mono font-bold text-white truncate max-w-[140px] leading-tight">
                   {user.displayName || user.email?.split('@')[0] || 'Sovereign Node'}
                 </p>
                 <p className="text-[7px] font-mono text-slate-400 truncate max-w-[140px]">
                   {user.email || 'offline_sovereign'}
                 </p>
               </div>
               <button 
                 onClick={handleLogout} 
                 title="Disconnect / Switch Account"
                 className="p-1.5 bg-white/5 border border-white/10 hover:bg-red-500/20 hover:border-red-500/50 transition-all rounded text-slate-400 hover:text-red-400"
               >
                 <Settings className="w-3.5 h-3.5" />
               </button>
             </div>
           )}
           <div className="text-right">
              <span className="text-[7px] font-black text-slate-600 uppercase tracking-widest">Subject_Time</span>
              <p className="text-[11px] font-mono text-white tracking-tighter">{currentTime}</p>
           </div>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* MOBILE BACKDROP */}
        {isMobile && (leftSidebarOpen || rightSidebarOpen) && (
          <div 
            onClick={() => { setLeftSidebarOpen(false); setRightSidebarOpen(false); }} 
            className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[175] transition-opacity" 
          />
        )}

        {/* LEFT SIDEBAR: System Vitals & Stats (Adaptive Drawer) */}
        <aside className={`
          ${isMobile 
            ? `fixed inset-y-0 left-0 z-[180] w-72 bg-black/95 backdrop-blur-2xl border-r border-[#00D4FF]/30 shadow-[0_0_50px_rgba(0,0,0,0.9)] transform transition-transform duration-300 ease-out ${leftSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`
            : `${leftSidebarOpen ? 'w-64 border-r border-[#00D4FF]/10' : 'w-0 border-r-0'} flex flex-col bg-black/40 overflow-hidden transition-all duration-300 ease-in-out`
          }
          flex flex-col overflow-hidden
        `}>
           <div className="p-4 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Activity className="w-4 h-4 text-[#00D4FF]" />
                <span className="text-[9px] font-black uppercase tracking-widest">System Vitals</span>
              </div>
              {isMobile && (
                <button 
                  onClick={() => setLeftSidebarOpen(false)}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
           </div>
           
           <div className="flex-1 overflow-y-auto no-scrollbar py-4 px-2 lg:px-4 space-y-4">
              {[
                { label: 'Bitrate', val: liveTelemetry.bitrate, icon: Wifi, color: 'text-emerald-500' },
                { label: 'Latency', val: liveTelemetry.latency, icon: Radio, color: 'text-[#00D4FF]' },
                { label: 'Sync Buffer', val: isExtracting ? '94%' : (liveTelemetry.pulseCount > 0 ? '68%' : '18%'), icon: Cpu, color: isExtracting ? 'text-amber-500' : 'text-slate-600' },
                { label: 'Security', val: 'ALPHA_LEVEL', icon: Shield, color: 'text-emerald-500' },
                { label: 'Host Load', val: liveTelemetry.systemLoad, icon: Zap, color: 'text-amber-400' }
              ].map((stat, i) => (
                <div key={i} className={`p-3 bg-white/[0.02] border border-white/5 group ${clickableStyle}`}>
                   <div className="flex items-center gap-3 mb-1">
                      <stat.icon className={`w-3 h-3 ${stat.color}`} />
                      <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest hidden lg:block">{stat.label}</span>
                   </div>
                   <p className="text-[10px] font-mono text-white tracking-widest text-center lg:text-left">{stat.val}</p>
                </div>
              ))}

              {latestPulseToast && (
                <div className="p-2.5 bg-[#00D4FF]/10 border border-[#00D4FF]/40 rounded animate-pulse">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00D4FF] animate-ping" />
                    <span className="text-[7px] font-black tracking-widest text-[#00D4FF] uppercase">Live Pulse</span>
                  </div>
                  <p className="text-[9px] font-mono text-white mt-1 truncate">{latestPulseToast}</p>
                </div>
              )}
           </div>
           
           <div className="p-4 border-t border-white/5 bg-black/60 hidden lg:block">
              <div className="flex items-center justify-between mb-2">
                 <div className="flex items-center gap-2">
                   <Users className="w-3 h-3 text-[#00D4FF]" />
                   <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Active Observers</span>
                 </div>
                 <span className="flex items-center gap-1">
                   <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                   <span className="text-[6px] font-mono text-emerald-400 tracking-wider">LIVE</span>
                 </span>
              </div>
              <p className="text-lg font-mono text-white tracking-wider">
                {liveTelemetry.activeObservers.toLocaleString()}
              </p>
              <div className="flex items-center justify-between mt-1 pt-1 border-t border-white/5">
                <span className="text-[7px] text-slate-500 font-mono">PULSE MATRIX</span>
                <span className="text-[8px] text-[#00D4FF] font-mono">#{liveTelemetry.pulseCount}</span>
              </div>
           </div>
        </aside>

        {/* CENTER SECTION */}
        <main className="flex-1 flex flex-col bg-[#05080a] relative overflow-hidden">
          
          <div ref={mainScrollRef} className={`flex-1 ${activeTab === "spatial" || activeTab === "nodes" ? "overflow-hidden p-0 h-full flex flex-col" : "overflow-y-auto custom-scrollbar p-4 lg:p-8 scroll-smooth"}`}>
            {activeTab === 'vision' ? (
              <div className="max-w-5xl mx-auto space-y-6">
                 {/* CINEMATIC FEED WIDGET */}
                 <div className="relative group rounded-sm overflow-hidden border border-[#00D4FF]/20 bg-black shadow-[0_0_40px_rgba(0,0,0,0.5)]">
                    <div className="aspect-video relative overflow-hidden">
                       <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 pointer-events-none" />
                       
                       {visionState.image ? (
                         <img src={`data:image/jpeg;base64,${visionState.image}`} className="w-full h-full object-cover transition-all duration-1000 grayscale-[0.2] group-hover:grayscale-0" alt="Animus Feed" />
                       ) : (
                         <div className="w-full h-full flex flex-col items-center justify-center space-y-6 bg-slate-950">
                            <Binary className="w-12 h-12 text-[#00D4FF]/10 animate-pulse" />
                            <p className="text-[8px] font-black uppercase tracking-[1em] text-[#00D4FF]/20">Awaiting Memory Link...</p>
                         </div>
                       )}

                       {/* INTEGRATED HUD OVERLAYS */}
                       <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-20 pointer-events-none">
                          <div className={`p-4 bg-black/60 backdrop-blur-md border-l-2 border-[#00D4FF] pointer-events-auto ${clickableStyle}`}>
                             <div className="flex items-center gap-2 mb-1">
                                <MapPin className="w-3 h-3 text-[#00D4FF]" />
                                <span className="text-[7px] font-black text-[#00D4FF] uppercase tracking-widest">Memory_Region</span>
                             </div>
                             <p className="text-xs font-mono text-white tracking-[0.2em]">{visionState.district}</p>
                          </div>
                          <div className={`p-4 bg-black/60 backdrop-blur-md border-r-2 border-white/30 text-right pointer-events-auto ${clickableStyle}`}>
                             <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest block mb-1">Seq_Index</span>
                             <span className="text-xl font-mono text-white leading-none">{visionState.sequence}</span>
                          </div>
                       </div>

                       {/* EXTRACTION WIDGET (CONTEXTUAL) */}
                       {visionState.loot_detected && (
                          <div className="absolute bottom-6 left-6 z-20 pointer-events-auto">
                             <div className={`flex items-center gap-4 p-4 border transition-all duration-500 ${isExtracting ? 'bg-[#00D4FF]/20 border-[#00D4FF] scale-105' : 'bg-black/80 border-amber-500/50 hover:border-amber-500'}`}>
                                <div className={`p-2 rounded-full ${isExtracting ? 'bg-[#00D4FF]/20' : 'bg-amber-500/10'}`}>
                                   <Package className={`w-4 h-4 ${isExtracting ? 'text-[#00D4FF] animate-bounce' : 'text-amber-500'}`} />
                                </div>
                                <div>
                                   <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Frag_Detected</p>
                                   <p className="text-[10px] font-mono text-white uppercase truncate max-w-[150px]">{visionState.loot_detected}</p>
                                </div>
                                {!isExtracting && (
                                   <button onClick={handleExtraction} className={`ml-4 p-2 bg-white/5 text-[#00D4FF] border border-[#00D4FF]/20 ${clickableStyle} hover:bg-[#00D4FF] hover:text-black`}>
                                      <Download className="w-4 h-4" />
                                   </button>
                                )}
                             </div>
                          </div>
                       )}

                       {isExtracting && (
                         <div className="absolute inset-0 bg-black/90 backdrop-blur-md z-30 flex flex-col items-center justify-center">
                            <div className="w-64 space-y-4">
                               <div className="flex justify-between items-end">
                                  <span className="text-[8px] font-black text-[#00D4FF] uppercase tracking-widest">Synchronizing Stream</span>
                                  <span className="text-sm font-mono text-white">{extractProgress}%</span>
                               </div>
                               <div className="h-[2px] bg-white/5 w-full relative">
                                  <div className="absolute h-full bg-[#00D4FF] shadow-[0_0_15px_#00D4FF] transition-all" style={{ width: `${extractProgress}%` }} />
                               </div>
                            </div>
                         </div>
                       )}
                    </div>
                 </div>

                 {/* DESCRIPTIVE WIDGET */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-[#080C10] border border-white/5 p-6">
                       <div className="flex items-center gap-3 mb-4">
                          <Info className="w-4 h-4 text-[#00D4FF]" />
                          <span className="text-[9px] font-black text-white uppercase tracking-widest">Memory Context</span>
                       </div>
                       <p className="text-xs text-slate-400 leading-relaxed mb-4">
                          Current genetic sequence corresponds to historical activities within the <span className="text-white">{visionState.district}</span>. 
                          The Animus is maintaining a stable coherence of <span className="text-emerald-500">{(visionState.coherence * 100).toFixed(1)}%</span>.
                       </p>
                       <div className="flex gap-4">
                          <span className={`text-[8px] font-mono text-[#00D4FF] border border-[#00D4FF]/20 px-2 py-1 ${clickableStyle}`}>PHASE_01: ACTIVE</span>
                          <span className={`text-[8px] font-mono text-slate-600 border border-white/10 px-2 py-1 ${clickableStyle}`}>PHASE_02: LOCKED</span>
                       </div>
                    </div>
                    <div className={`bg-[#080C10] border border-white/5 p-6 flex flex-col justify-center items-center ${clickableStyle}`}>
                       <Globe className="w-8 h-8 text-slate-800 mb-3" />
                       <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Regional Mapping</p>
                       <p className="text-xs font-mono text-white mt-2">GEO_CALIBRATION_PENDING</p>
                    </div>
                 </div>
              </div>
            ) : activeTab === 'chat' ? (
              <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in fade-in slide-in-from-bottom-5 duration-500">
                <div className="flex items-center gap-4 text-slate-600 mb-8 pb-4 border-b border-white/5">
                   <Terminal className="w-4 h-4" />
                   <span className="text-[9px] font-black uppercase tracking-[0.5em]">Session Telemetry Log</span>
                </div>
                {messages.map((m, i) => (
                   <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] px-8 py-6 border transition-all ${
                        m.role === 'user' 
                          ? 'bg-[#00D4FF]/5 border-[#00D4FF]/20 text-white' 
                          : m.type === 'extraction_success'
                          ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400 font-mono'
                          : 'bg-[#080C10] border-white/5 text-slate-300'
                      }`}>
                         <p className="text-sm leading-relaxed">{m.text}</p>
                         <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between opacity-20 text-[7px] font-mono uppercase tracking-[0.4em]">
                           <span>{m.context || 'NULL'}</span>
                           <span>{new Date(m.timestamp).toLocaleTimeString()}</span>
                         </div>
                      </div>
                   </div>
                ))}
                {isAiTyping && (
                  <div className="flex justify-start">
                    <div className="bg-[#080C10] border border-white/5 px-8 py-6 text-slate-500 italic animate-pulse">
                      Analyzing stream...
                    </div>
                  </div>
                )}
                {/* Autoscroll anchor for new telemetry logs */}
                <div ref={messagesEndRef} className="h-1" />
              </div>
            ) : activeTab === 'codex' ? (
              <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-right-5 duration-500 pb-20">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#00D4FF]/20 pb-4 gap-3">
                  <div className="flex items-center gap-4">
                    <BookOpen className="w-6 h-6 text-[#00D4FF]" />
                    <div>
                      <h2 className="text-xl font-black uppercase tracking-[0.4em] text-white">Sonic Codex // @{SUNO_PROFILE.handle}</h2>
                      <p className="text-[8px] font-mono text-emerald-400 tracking-widest uppercase mt-1">
                        {SUNO_PROFILE.genres.slice(0, 3).join(' • ')} // {SUNO_PROFILE.stats.exportedClipsCount} Tracks • {SUNO_PROFILE.stats.totalPlays} Plays • {SUNO_PROFILE.stats.totalUpvotes} Upvotes
                      </p>
                    </div>
                  </div>
                  <a
                    href={SUNO_PROFILE.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center gap-2 text-[9px] font-mono text-[#00D4FF] bg-[#00D4FF]/10 border border-[#00D4FF]/30 px-3 py-1.5 hover:bg-[#00D4FF] hover:text-black transition-all uppercase tracking-widest ${clickableStyle}`}
                  >
                    <ExternalLink className="w-3 h-3" /> Suno Profile
                  </a>
                </div>

                {/* COALESCENCE PROTOCOL MANIFESTO & VOICE PERSONAS */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 p-6 bg-[#060A0F] border border-[#00D4FF]/20 relative overflow-hidden">
                    <div className="text-[8px] font-mono text-[#00D4FF] uppercase tracking-[0.3em] mb-2">
                      Identity Manifesto // Coalescence Protocol (1 + 1 = 1)
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-mono whitespace-pre-line">
                      {SUNO_PROFILE.bio}
                    </p>
                  </div>
                  <div className="p-6 bg-[#060A0F] border border-purple-500/20 space-y-3">
                    <div className="text-[8px] font-mono text-purple-400 uppercase tracking-[0.3em]">
                      Exported Suno Personas ({SUNO_PERSONAS.length})
                    </div>
                    {SUNO_PERSONAS.map((persona) => (
                      <a
                        key={persona.id}
                        href={`https://suno.com/persona/${persona.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-3 p-2 bg-white/[0.02] border border-white/5 hover:border-purple-500/40 transition-all group"
                      >
                        <img src={persona.imageUrl} alt={persona.name} className="w-9 h-9 rounded-sm object-cover border border-white/10" />
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-black text-white uppercase tracking-wider group-hover:text-purple-400 transition-colors truncate">
                            {persona.name}
                          </div>
                          <div className="text-[8px] font-mono text-slate-500 truncate">
                            Root Clip: {persona.rootClipId.slice(0, 8)} • {persona.clipCount} clips
                          </div>
                        </div>
                        <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-purple-400 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {[
                    {
                      name: "The Zenith Void",
                      bpm: "138-142",
                      archetype: "Shadow-Prog",
                      desc: "Deep, cinematic atmospheres with rolling shadows. The archetype of the 'unseen observer'. Heavy Focus on low-frequency resonance.",
                      color: "border-slate-800",
                      icon: Moon
                    },
                    {
                      name: "The Kinetic Occult",
                      bpm: "145",
                      archetype: "Forest-Tech",
                      desc: "High-density glitch patterns over a thick, organic pulse. Represents the bridge between the digital and the primal forest spirits.",
                      color: "border-emerald-900/30",
                      icon: Zap
                    },
                    {
                      name: "Chrono-Phantasm",
                      bpm: "148",
                      archetype: "Dark-Psy",
                      desc: "Time-distorting delays and haunting melodic fragments. A recursive memory loop that explores the collapse of the persona.",
                      color: "border-purple-900/30",
                      icon: Activity
                    }
                  ].map((arch, i) => (
                    <div key={i} className={`p-6 bg-black/60 border ${arch.color} relative group overflow-hidden ${clickableStyle}`}>
                      <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 transform group-hover:scale-100 group-hover:opacity-10 transition-all">
                        <arch.icon className="w-12 h-12" />
                      </div>
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-[8px] font-mono text-[#00D4FF] uppercase tracking-widest">{arch.archetype}</span>
                        <span className="text-[10px] font-mono text-white/40">{arch.bpm} BPM</span>
                      </div>
                      <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2 group-hover:text-[#00D4FF] transition-colors">{arch.name}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed font-light">{arch.desc}</p>
                      <div className="mt-6 flex items-center gap-2">
                        <div className="h-[1px] flex-1 bg-white/5" />
                        <span className="text-[7px] font-black uppercase text-slate-600 tracking-widest">Localized</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-2 gap-4">
                    <div className="flex items-center gap-3">
                      <Disc className="w-4 h-4 text-emerald-500" />
                      <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white">
                        @emergenceofone Extractions // {SUNO_TRACKS.length} Suno Tracks
                      </span>
                    </div>

                    {/* DYNAMIC SORT DROPDOWN */}
                    <div className="flex items-center gap-2 bg-[#040608] border border-white/10 px-2.5 py-1 rounded-sm">
                      <span className="text-[7.5px] font-black uppercase text-slate-500 tracking-wider">Sort Extractions:</span>
                      <select
                        value={codexSortBy}
                        onChange={(e: any) => setCodexSortBy(e.target.value)}
                        className="bg-transparent text-[8.5px] font-mono text-[#00D4FF] focus:outline-none focus:ring-0 border-none cursor-pointer uppercase font-bold"
                      >
                        <option value="plays_desc" className="bg-slate-950 text-white">Plays (High ↓ Low)</option>
                        <option value="bpm_desc" className="bg-slate-950 text-white">BPM (High ↓ Low)</option>
                        <option value="bpm_asc" className="bg-slate-950 text-white">BPM (Low ↑ High)</option>
                        <option value="key_asc" className="bg-slate-950 text-white">Key (A - Z)</option>
                        <option value="key_desc" className="bg-slate-950 text-white">Key (Z - A)</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(() => {
                      return [...SUNO_TRACKS].sort((a, b) => {
                        if (codexSortBy === 'plays_desc') return b.playCount - a.playCount;
                        if (codexSortBy === 'bpm_asc') return a.bpm - b.bpm;
                        if (codexSortBy === 'bpm_desc') return b.bpm - a.bpm;
                        if (codexSortBy === 'key_asc') return a.harmonicKey.localeCompare(b.harmonicKey);
                        if (codexSortBy === 'key_desc') return b.harmonicKey.localeCompare(a.harmonicKey);
                        return b.playCount - a.playCount;
                      });
                    })().map((t) => {
                      const isPlayingThis = previewTrackId === t.id;
                      const mins = Math.floor(t.duration / 60);
                      const secs = Math.floor(t.duration % 60);
                      const durStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
                      return (
                        <div
                          key={t.id}
                          onClick={() => togglePreviewAudio(t.id, t.audioUrl)}
                          className={`flex items-center gap-4 p-4 bg-white/[0.02] border ${isPlayingThis ? 'border-[#00D4FF] bg-[#00D4FF]/10' : 'border-white/5 hover:bg-[#00D4FF]/5'} transition-all ${clickableStyle}`}
                        >
                          <div className="w-12 h-12 flex items-center justify-center bg-black border border-white/10 shrink-0 relative group overflow-hidden">
                            <img src={t.imageUrl} alt={t.title} className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:opacity-80 transition-opacity" />
                            <div className="relative z-10 w-7 h-7 rounded-full bg-black/70 flex items-center justify-center border border-[#00D4FF]/40">
                              {isPlayingThis ? (
                                <Pause className="w-3.5 h-3.5 text-[#00D4FF]" />
                              ) : (
                                <Play className="w-3.5 h-3.5 text-white group-hover:text-[#00D4FF] transition-colors ml-0.5" />
                              )}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <span className="text-[7.5px] font-black text-slate-400 uppercase tracking-widest">@{t.handle}</span>
                              <span className="text-[7px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1 py-[1px] rounded-[2px]">{t.bpm} BPM</span>
                              <span className="text-[7px] font-mono text-[#00D4FF] font-bold bg-[#00D4FF]/10 px-1 py-[1px] rounded-[2px]">{t.harmonicKey}</span>
                              <span className="text-[7px] font-mono text-purple-400 font-bold bg-purple-500/10 px-1 py-[1px] rounded-[2px]">{durStr}</span>
                            </div>
                            <p className="text-sm font-semibold text-white tracking-wide truncate">{t.title}</p>
                            <p className="text-[8px] font-mono text-slate-500 truncate mt-0.5">{t.tags}</p>
                          </div>
                          <div className="text-right hidden sm:flex flex-col items-end gap-1 shrink-0">
                            <p className="text-[7.5px] font-mono text-[#00D4FF] uppercase tracking-tighter">{t.playCount} PLAYS // ♥ {t.upvoteCount}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-[7.5px] font-black text-slate-500 uppercase tracking-wide">{t.playlists[0] || 'Catalog'}</span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  try {
                                    const saved = localStorage.getItem('gratial_canvas_nodes');
                                    const parsed = saved ? JSON.parse(saved) : [];
                                    const newNode = {
                                      id: `node_suno_${t.id}_${Date.now()}`,
                                      x: (parsed[0]?.x || 0) + 480,
                                      y: (parsed[0]?.y || 0) + (parsed.length * 90),
                                      width: 400,
                                      prompt: `Sonic Lattice: ${t.title}`,
                                      text: `**${t.title}** (@${t.handle}) is mapped to the Spatial Matrix.\n\nBPM: **${t.bpm}** | Key: **${t.harmonicKey}** | Genre: ${t.tags}\nPlays: **${t.playCount}** | Upvotes: **${t.upvoteCount}**`,
                                      prompts: ['Harmonic Frequency Modulation', 'Stem Matrix', 'Floor Synchronization'],
                                      status: 'ready',
                                      versionIndex: 0,
                                      versions: [{
                                        prompt: `Sonic Lattice: ${t.title}`,
                                        text: `Operating at ${t.bpm} BPM in key ${t.harmonicKey}.`,
                                        prompts: ['Harmonic Matrix']
                                      }],
                                      audioUrl: t.audioUrl,
                                      harmonicKey: t.harmonicKey,
                                      bpm: t.bpm,
                                      entityType: 'suno_track',
                                      category: 'ambient-nexus',
                                      createdAt: Date.now()
                                    };
                                    localStorage.setItem('gratial_canvas_nodes', JSON.stringify([...parsed, newNode]));
                                    setActiveTab('spatial');
                                  } catch (err) {
                                    console.error('Failed to project track to spatial canvas:', err);
                                  }
                                }}
                                className="text-[7px] font-mono font-bold bg-[#00D4FF]/10 text-[#00D4FF] border border-[#00D4FF]/30 px-1.5 py-0.5 rounded hover:bg-[#00D4FF] hover:text-black uppercase tracking-wider"
                                title="Project this track as a node on the Spatial Matrix"
                              >
                                + Matrix
                              </button>
                              <a
                                href={t.sunoUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-slate-500 hover:text-[#00D4FF]"
                                title="Open on Suno"
                              >
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeTab === 'aether' ? (
              <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
                <div className="border-b border-[#00D4FF]/20 pb-6">
                   <h2 className="text-xl font-black uppercase tracking-[0.4em] text-white">Aether Project // Strategy</h2>
                   <p className="text-[8px] font-mono text-[#00D4FF]/60 uppercase tracking-widest mt-2 underline">Status: Delta Sync Active // Coalescence Protocol (1 + 1 = 1)</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {[
                     { title: "Executive Summary", desc: "Achieving Economic Proof through sovereign Aether node orchestration.", icon: Target },
                     { title: "Emergence Math", desc: "Ψ (Potential) • Φ (Presence) = Compounding Intelligence (1 + 1 = 1).", icon: Binary },
                     { title: "Infrastructure", desc: "Aetherium Nexus visualization and Socratic Sieve operation.", icon: Cpu },
                     { title: "Safety", desc: "H.E.N.S. Protocol enforcement for distress pattern management.", icon: Shield },
                   ].map((item, i) => (
                      <div key={i} className="p-6 bg-white/[0.02] border border-white/5 hover:bg-[#00D4FF]/5 transition-all">
                         <item.icon className="w-5 h-5 text-[#00D4FF] mb-4" />
                         <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">{item.title}</h3>
                         <p className="text-xs text-slate-500">{item.desc}</p>
                      </div>
                   ))}
                </div>

                <div className="bg-[#080C10] border border-[#00D4FF]/20 p-8 text-center space-y-4">
                  <p className="text-[10px] font-black uppercase text-[#00D4FF] tracking-[0.3em]">Suno @emergenceofone Sonic Telemetry</p>
                  <p className="text-5xl font-mono text-white tracking-tighter">{SUNO_PROFILE.stats.exportedClipsCount} <span className="text-sm text-slate-500">TRACKS // {SUNO_PROFILE.stats.totalPlays} PLAYS</span></p>
                  <div className="h-[2px] bg-white/5 max-w-sm mx-auto mt-4">
                    <div className="h-full bg-emerald-500 w-full" />
                  </div>
                </div>

                {/* GALACTUS ORCHESTRATION STATUS */}
                <div className="border border-[#00D4FF]/20 bg-black/40 p-6 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-2 opacity-10">
                      <Lock className="w-24 h-24 text-[#00D4FF]" />
                   </div>
                   <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4 relative z-10">
                      <Music className="w-4 h-4 text-emerald-500" />
                      <span className="text-[9px] font-black uppercase tracking-[0.5em] text-white">Galactus & Suno Coalescence Integration: Active</span>
                   </div>
                   <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 relative z-10">
                      <div className="p-4 bg-white/[0.02]">
                         <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest block mb-2">Sovereignty Gate</span>
                         <span className="text-xs font-mono text-emerald-500">COALESCENCE_1+1=1 LIVE</span>
                      </div>
                      <div className="p-4 bg-white/[0.02]">
                         <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest block mb-2">Playlists Synced</span>
                         <span className="text-xs font-mono text-white">AMBIENT (5) + PUBLISHED (13)</span>
                      </div>
                      <div className="p-4 bg-white/[0.02]">
                         <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest block mb-2">Ingestion Pipeline</span>
                         <span className="text-xs font-mono text-[#00D4FF]">SUNO_@EMERGENCEOFONE_ACTIVE</span>
                      </div>
                   </div>
                </div>
              </div>
            ) : activeTab === 'nodes' ? (
              <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
                <div className="flex items-center justify-between border-b border-[#00D4FF]/20 pb-6">
                  <div className="flex items-center gap-4">
                    <Layers className="w-6 h-6 text-amber-500" />
                    <h2 className="text-xl font-black uppercase tracking-[0.4em] text-white">Neural Cluster // Visualizer</h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full">
                       <span className="text-[10px] font-mono text-amber-500">{vizBpm} BPM</span>
                    </div>
                    <div className={`w-2 h-2 rounded-full bg-emerald-500 animate-pulse`} />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                  {/* VISUALIZER CANVAS */}
                  <div className="lg:col-span-3 aspect-video bg-black rounded-sm border border-white/5 relative overflow-hidden group">
                    <canvas ref={canvasRef} role="img" aria-label="Audio spectrum visualization" className="w-full h-full" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)] pointer-events-none" />
                    
                    {/* HUD Overlay */}
                    <div className="absolute bottom-4 left-4 flex gap-4 pointer-events-none opacity-40 group-hover:opacity-100 transition-opacity">
                      <div className="text-[7px] font-mono text-white/60">LAYER: 0x82<br/>STABILITY: HIGH</div>
                      <div className="text-[7px] font-mono text-white/60">GEOM: {vizPattern.toUpperCase()}<br/>SIGNAL: 44.1kHz</div>
                    </div>
                  </div>

                  {/* CONTROL DECK */}
                  <div className="space-y-6">
                    <div>
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-4">Sync Modulator (BPM)</span>
                      <input 
                        type="range" min="130" max="180" value={vizBpm} 
                        onChange={(e) => setVizBpm(parseInt(e.target.value))}
                        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00D4FF]" 
                      />
                      <div className="flex justify-between mt-2 font-mono text-[8px] text-slate-600">
                        <span>130</span>
                        <span>180</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">Phase Patterns</span>
                      {[
                        { id: 'neural', label: 'Neural Pulse', icon: Activity },
                        { id: 'geometric', label: 'Cyber Grid', icon: LayoutGrid },
                        { id: 'flow', label: 'High Flow', icon: Zap }
                      ].map(p => (
                        <button 
                          key={p.id}
                          onClick={() => setVizPattern(p.id)}
                          className={`w-full flex items-center justify-between p-3 border transition-all ${vizPattern === p.id ? 'bg-[#00D4FF]/10 border-[#00D4FF] text-white' : 'bg-white/[0.02] border-white/5 text-slate-500 hover:border-white/20'}`}
                        >
                          <span className="text-[10px] font-black uppercase tracking-widest">{p.label}</span>
                          <p.icon className="w-3 h-3" />
                        </button>
                      ))}
                    </div>

                    <div className="space-y-3">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">Chromatic Tuning</span>
                      <div className="grid grid-cols-4 gap-2">
                        {['#00D4FF', '#FF0055', '#A855F7', '#10B981'].map(c => (
                          <button 
                            key={c}
                            onClick={() => setVizColor(c)}
                            className={`aspect-square rounded-sm border-2 transition-all ${vizColor === c ? 'border-white scale-110' : 'border-transparent opacity-40 hover:opacity-100'}`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Live Audio Reactive Source */}
                    <div className="p-3 bg-white/[0.02] border border-white/5 space-y-2 rounded-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-[8px] font-black text-[#00D4FF] uppercase tracking-widest">WebAudio Reactivity</span>
                        <span className={`w-1.5 h-1.5 rounded-full ${previewTrackId ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
                      </div>
                      <p className="text-[7.5px] font-mono text-slate-400">
                        {previewTrackId ? "Reactive to active Suno stream frequencies" : "Audio offline — using internal BPM oscillator"}
                      </p>
                      {plannerTracks.length > 0 && (
                        <div className="pt-2 border-t border-white/5 space-y-1">
                          <span className="text-[7px] text-slate-500 font-mono block uppercase">Quick Sonic Stream</span>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                const trk = plannerTracks[0];
                                if (trk) togglePreviewAudio(trk.id, trk.audioUrl);
                              }}
                              className={`flex-1 py-1.5 px-2 bg-[#00D4FF]/10 text-[#00D4FF] hover:bg-[#00D4FF] hover:text-black border border-[#00D4FF]/30 font-mono text-[8px] uppercase tracking-wider rounded ${clickableStyle}`}
                            >
                              {previewTrackId ? "Pause Stream" : "Play Set Starter"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : activeTab === 'set_planner' ? (
              <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#00D4FF]/20 pb-6 gap-4">
                  <div className="flex items-center gap-4">
                    <Disc className="w-6 h-6 text-fuchsia-500" />
                    <h2 className="text-xl font-black uppercase tracking-[0.4em] text-white">Set Planner // Sequence Grid</h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                     <span className="text-[10px] font-mono text-fuchsia-500 border border-fuchsia-500/20 px-3 py-1 bg-fuchsia-500/10">
                        Tracks: {plannerTracks.length} // Avg BPM: {Math.round(plannerTracks.reduce((sum, t) => sum + (Number(t.bpm) || 0), 0) / (plannerTracks.length || 1))}
                     </span>
                     
                     {/* Auto-Harmonize BPM Progression (138 -> 148 BPM) */}
                     <button
                       onClick={() => {
                         setPlannerTracks(prev => {
                           const sorted = [...prev].sort((a, b) => (Number(a.bpm) || 0) - (Number(b.bpm) || 0));
                           return sorted;
                         });
                         setDriveStatusMessage("Set Plan harmonized into ascending BPM progression (138 -> 148 BPM).");
                       }}
                       title="Sort set from lowest to highest BPM for a natural energy build"
                       className={`text-[8.5px] font-mono font-bold bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-black border border-emerald-500/30 px-3 py-1.5 uppercase tracking-widest ${clickableStyle}`}
                     >
                       ⚡ Harmonize BPM Ramp
                     </button>

                     {/* Export Set Plan as Sovereign JSON file */}
                     <button
                       onClick={() => {
                         const payload = {
                           name: "Ambient_OS_Set_Plan",
                           generatedAt: new Date().toISOString(),
                           profile: "Ambient (@emergenceofone)",
                           trackCount: plannerTracks.length,
                           avgBpm: Math.round(plannerTracks.reduce((sum, t) => sum + (Number(t.bpm) || 0), 0) / (plannerTracks.length || 1)),
                           tracks: plannerTracks
                         };
                         const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                         const url = URL.createObjectURL(blob);
                         const a = document.createElement('a');
                         a.href = url;
                         a.download = `Ambient_Set_Plan_${new Date().toISOString().split('T')[0]}.json`;
                         a.click();
                         URL.revokeObjectURL(url);
                         setDriveStatusMessage("Set Plan JSON downloaded successfully.");
                       }}
                       className={`text-[8.5px] font-mono font-bold bg-white/5 text-white hover:bg-white hover:text-black border border-white/10 px-3 py-1.5 uppercase tracking-widest ${clickableStyle}`}
                     >
                       Export Plan (.json)
                     </button>

                     {/* Backup Set Plan to Google Drive */}
                     {user && driveToken ? (
                       <button
                         onClick={() => {
                           const filename = prompt("Enter filename for Google Drive backup:", `Ambient_OS_Set_Plan_${new Date().toISOString().split('T')[0]}`);
                           if (filename) savePlanToDrive(filename);
                         }}
                         className={`text-[9px] font-mono font-bold bg-[#00D4FF]/20 text-[#00D4FF] hover:bg-[#00D4FF] hover:text-black border border-[#00D4FF]/40 px-3 py-1.5 uppercase tracking-widest ${clickableStyle}`}
                       >
                         Backup to GDrive
                       </button>
                     ) : null}
                  </div>
                </div>

                {driveStatusMessage && (
                  <div className="bg-black border border-amber-500/30 text-amber-500 p-4 font-mono text-xs flex justify-between items-center rounded-sm">
                    <span>⚡ COHERENCE FEEDBACK: {driveStatusMessage}</span>
                    <button onClick={() => setDriveStatusMessage(null)} className="text-[10px] hover:text-white underline">Acknowledge</button>
                  </div>
                )}

                <div className="space-y-4">
                   {plannerTracks.map((track, i) => {
                     const isPlayingThis = previewTrackId === track.id;
                     return (
                       <div key={track.id || i} className={`group relative flex flex-col md:flex-row items-center border ${isPlayingThis ? 'border-[#00D4FF] bg-[#00D4FF]/10' : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.05]'} p-4 transition-all hover:border-[#00D4FF]/30 gap-6`}>
                          <div className="flex items-center gap-3">
                            <div className="font-mono text-xs text-slate-600 w-6">0{i+1}</div>
                            {track.audioUrl && (
                              <button
                                onClick={() => togglePreviewAudio(track.id, track.audioUrl)}
                                className={`w-9 h-9 rounded-sm border border-[#00D4FF]/30 bg-black flex items-center justify-center relative overflow-hidden group/btn ${clickableStyle}`}
                                title={isPlayingThis ? 'Pause Suno Stream' : 'Play Suno Stream'}
                              >
                                {track.imageUrl && (
                                  <img src={track.imageUrl} alt={track.title} className="absolute inset-0 w-full h-full object-cover opacity-50" />
                                )}
                                <span className="relative z-10 text-[#00D4FF]">
                                  {isPlayingThis ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                                </span>
                              </button>
                            )}
                          </div>
                          <div className="flex-1 space-y-1 text-center md:text-left">
                             <div className="flex items-center justify-center md:justify-start gap-2">
                               <span className="text-sm font-bold text-white uppercase tracking-wider">{track.title}</span>
                               {track.sunoUrl && (
                                 <a href={track.sunoUrl} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-[#00D4FF]" title="Open on Suno">
                                   <ExternalLink className="w-3 h-3" />
                                 </a>
                               )}
                             </div>
                             <div className="text-[10px] text-slate-500 font-mono">{track.artist} {track.durationFormatted ? `// ${track.durationFormatted}` : ''}</div>
                          </div>
                          <div className="flex items-center gap-8 text-[10px] uppercase font-black tracking-widest text-slate-400">
                             <div className="flex flex-col items-center md:items-start gap-1">
                                <span className="text-[8px] text-slate-600">BPM</span>
                                <span className="text-emerald-400 font-mono text-xs">{track.bpm}</span>
                             </div>
                             <div className="flex flex-col items-center md:items-start gap-1">
                                <span className="text-[8px] text-slate-600">KEY</span>
                                <span className="text-amber-400 font-mono text-xs">{track.key}</span>
                             </div>
                             <div className="hidden md:flex flex-col items-end gap-1 w-32 border-l border-white/10 pl-4 pr-4">
                                <span className="text-[8px] text-slate-600">Transition Out</span>
                                <span className="text-[#00D4FF] text-right font-mono text-[9px] mt-0.5">{track.transition}</span>
                             </div>
                             
                             {/* Trash single track option */}
                             <button 
                               onClick={() => {
                                 setPlannerTracks(prev => prev.filter(t => t.id !== track.id));
                               }}
                               className={`p-2 bg-red-500/10 hover:bg-red-500 hover:text-white transition-colors border border-red-500/20 text-red-500 rounded ${clickableStyle}`}
                             >
                                <Trash2 className="w-3.5 h-3.5" />
                             </button>
                          </div>
                       </div>
                     );
                   })}
                </div>

                {/* Quick-Add from Suno @emergenceofone Catalog */}
                <div className="border border-[#00D4FF]/20 bg-[#060A0F] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-[#00D4FF] tracking-[0.25em]">
                      Quick-Append from @emergenceofone Suno Catalog ({SUNO_TRACKS.length} Available)
                    </span>
                    <button
                      onClick={() => setPlannerTracks(DEFAULT_SUNO_SET_PLAN)}
                      className={`text-[8px] font-mono uppercase text-slate-400 hover:text-[#00D4FF] border border-white/10 px-2.5 py-1 ${clickableStyle}`}
                    >
                      Reset Default 6-Track Set
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SUNO_TRACKS.map((st) => {
                      const alreadyInSet = plannerTracks.some((pt) => pt.id === st.id);
                      const mins = Math.floor(st.duration / 60);
                      const secs = Math.floor(st.duration % 60);
                      const durFormatted = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
                      return (
                        <button
                          key={st.id}
                          disabled={alreadyInSet}
                          onClick={() =>
                            setPlannerTracks((prev) => [
                              ...prev,
                              {
                                id: st.id,
                                title: st.title,
                                artist: `${st.artist} (@${st.handle})`,
                                bpm: st.bpm,
                                key: st.harmonicKey,
                                transition: `${st.playlists[0] || 'Suno'} // ${st.archetype}`,
                                audioUrl: st.audioUrl,
                                sunoUrl: st.sunoUrl,
                                imageUrl: st.imageUrl,
                                durationFormatted: durFormatted,
                              },
                            ])
                          }
                          className={`text-[9px] font-mono px-2.5 py-1 border transition-all ${
                            alreadyInSet
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 opacity-50 cursor-default'
                              : `border-white/10 bg-black hover:border-[#00D4FF] text-slate-300 hover:text-white ${clickableStyle}`
                          }`}
                        >
                          {alreadyInSet ? '✓ ' : '+ '}
                          {st.title} ({st.bpm} BPM)
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Adding new audio sequence segment builder */}
                <div className="border border-white/5 bg-black/40 p-6 space-y-4">
                   <h3 className="text-xs font-black uppercase text-[#00D4FF] tracking-[0.2em] border-b border-white/5 pb-2">Initialize Audio Sequence</h3>
                   <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div className="space-y-2">
                        <label className="text-[8px] font-black text-slate-500 uppercase">Track Title</label>
                        <input 
                          type="text" 
                          placeholder="Void Resonance" 
                          value={plannerTitleInput}
                          onChange={e => setPlannerTitleInput(e.target.value)}
                          className="w-full bg-black border border-white/10 p-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[8px] font-black text-slate-500 uppercase">Artist Signature</label>
                        <input 
                          type="text" 
                          placeholder="Artist Name" 
                          value={plannerArtistInput}
                          onChange={e => setPlannerArtistInput(e.target.value)}
                          className="w-full bg-black border border-white/10 p-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[8px] font-black text-slate-500 uppercase">Modulator (BPM)</label>
                        <input 
                          type="number" 
                          value={plannerBpmInput}
                          onChange={e => setPlannerBpmInput(Number(e.target.value))}
                          className="w-full bg-black border border-white/10 p-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[8px] font-black text-slate-500 uppercase">Harmonic Key</label>
                        <input 
                          type="text" 
                          placeholder="e.g. 8A" 
                          value={plannerKeyInput}
                          onChange={e => setPlannerKeyInput(e.target.value)}
                          className="w-full bg-black border border-white/10 p-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[8px] font-black text-slate-500 uppercase">Transition Exit</label>
                        <input 
                          type="text" 
                          placeholder="e.g. Echo Filter" 
                          value={plannerTransitionInput}
                          onChange={e => setPlannerTransitionInput(e.target.value)}
                          className="w-full bg-black border border-white/10 p-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]"
                        />
                      </div>
                   </div>
                   <button 
                     onClick={() => {
                       if (!plannerTitleInput.trim() || !plannerArtistInput.trim()) {
                         alert("Track title and artist signature inputs are required.");
                         return;
                       }
                       const newTrack = {
                         id: `tCustom_${Date.now()}`,
                         title: plannerTitleInput,
                         artist: plannerArtistInput,
                         bpm: plannerBpmInput,
                         key: plannerKeyInput,
                         transition: plannerTransitionInput
                       };
                       setPlannerTracks(prev => [...prev, newTrack]);
                       setPlannerTitleInput('');
                       setPlannerArtistInput('');
                     }}
                     className={`w-full py-3 bg-[#00D4FF]/10 text-[#00D4FF] border border-[#00D4FF]/30 font-black text-xs uppercase tracking-[0.2em] hover:bg-[#00D4FF] hover:text-black transition-all ${clickableStyle}`}
                   >
                     Commit Dynamic Sequence to Grid
                   </button>
                </div>
              </div>
            ) : activeTab === 'drive' ? (
              <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
                {/* Header card */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#00D4FF]/20 pb-6 gap-4">
                  <div className="flex items-center gap-4">
                    <Cloud className="w-6 h-6 text-[#00D4FF]" />
                    <h2 className="text-xl font-black uppercase tracking-[0.4em] text-white">Google Drive Bridge // Telemetry Center</h2>
                  </div>
                  <div className="flex items-center gap-3">
                     <span className="text-[10px] font-mono text-emerald-400 border border-emerald-500/20 px-3 py-1 bg-emerald-500/10">
                        {driveToken ? "STATUS: AUTHORIZED" : "STATUS: UNAUTHORIZED"}
                     </span>
                  </div>
                </div>

                {driveStatusMessage && (
                  <div className="bg-black border border-amber-500/30 text-amber-500 p-4 font-mono text-xs flex justify-between items-center rounded-sm">
                    <span>⚡ SYSTEM FEEDBACK: {driveStatusMessage}</span>
                    <button onClick={() => setDriveStatusMessage(null)} className="text-[10px] hover:text-white underline">Acknowledge</button>
                  </div>
                )}

                {/* Authentication card */}
                <div className="p-6 border border-[#00D4FF]/20 bg-black/50 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-2 opacity-5">
                    <HardDrive className="w-32 h-32 text-[#00D4FF]" />
                  </div>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">Secure OAuth Link</h3>
                      <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                        Authorize Ambient OS to interact with your Google Drive. This enables full persistence synchronization to save sound sequences, structural logs, and active local vaults.
                      </p>
                    </div>
                    {driveToken ? (
                      <div className="flex flex-col sm:flex-row gap-3">
                         <button
                           onClick={() => fetchDriveFiles(driveToken)}
                           className={`py-2 px-4 bg-[#00D4FF]/10 text-[#00D4FF] hover:bg-[#00D4FF] hover:text-black border border-[#00D4FF]/30 font-mono text-[10px] font-bold uppercase tracking-wider rounded ${clickableStyle}`}
                         >
                           Refetch GDrive Files
                         </button>
                         <button
                           onClick={() => setDriveToken(null)}
                           className={`py-2 px-4 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/30 font-mono text-[10px] font-bold uppercase tracking-wider rounded ${clickableStyle}`}
                         >
                           Sever GDrive Link
                         </button>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row gap-3">
                        <button
                          onClick={handleConnectDrive}
                          className={`py-3 px-5 bg-[#00D4FF] hover:bg-white text-black font-black text-xs uppercase tracking-widest flex items-center gap-2 rounded ${clickableStyle}`}
                        >
                          <Shield className="w-4 h-4" />
                          Establish GDrive Bridge
                        </button>
                        <button
                          onClick={() => {
                            const payload = {
                              appId,
                              exportedAt: new Date().toISOString(),
                              type: 'ambient_os_sovereign_backup',
                              vaultItems,
                              plannerTracks,
                              telemetry: liveTelemetry
                            };
                            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `Ambient_OS_Sovereign_Backup_${new Date().toISOString().split('T')[0]}.json`;
                            a.click();
                            URL.revokeObjectURL(url);
                            setDriveStatusMessage("Local JSON backup downloaded successfully.");
                          }}
                          className={`py-3 px-4 bg-white/5 hover:bg-emerald-500 hover:text-black border border-white/10 hover:border-emerald-500 text-white font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 rounded ${clickableStyle}`}
                        >
                          <Download className="w-3.5 h-3.5 text-emerald-400" />
                          Download Disk Backup (.json)
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {driveToken && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                     {/* Explorer Col */}
                     <div className="lg:col-span-2 space-y-4">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                           <span className="text-[10px] font-black uppercase text-white tracking-widest">Ambient File Scanner</span>
                           <label className="flex items-center gap-2 cursor-pointer text-xs font-mono select-none text-slate-400">
                             <input 
                               type="checkbox" 
                               checked={showAllDriveFiles} 
                               onChange={e => setShowAllDriveFiles(e.target.checked)}
                               className="accent-[#00D4FF] cursor-pointer"
                             />
                             <span>Show All Drive Files</span>
                           </label>
                        </div>

                        {isFetchingDrive ? (
                           <div className="p-12 border border-white/5 bg-white/[0.01] text-center font-mono text-xs text-slate-500 animate-pulse">
                              Scuba scanning Google Drive sectors...
                           </div>
                        ) : driveFiles.length === 0 ? (
                           <div className="p-12 border border-dashed border-white/10 text-center font-mono text-xs text-slate-500">
                              No compatible telemetry files located. Add sequences and click backing up.
                           </div>
                        ) : (
                           <div className="space-y-3 max-h-[400px] overflow-y-auto no-scrollbar pr-1">
                              {driveFiles.map(file => {
                                const isJson = file.name.endsWith('.json');
                                return (
                                 <div key={file.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-white/[0.02] border border-white/5 hover:border-[#00D4FF]/20 hover:bg-white/[0.03] transition-all gap-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                       <FileText className="w-4 h-4 text-amber-500 shrink-0" />
                                       <div className="min-w-0">
                                          <p className="text-xs font-mono text-white truncate max-w-sm">{file.name}</p>
                                          <p className="text-[7px] text-slate-500 font-mono uppercase mt-0.5">File ID: {file.id.substring(0, 15)}...</p>
                                       </div>
                                    </div>
                                    <div className="flex gap-2 self-end sm:self-auto">
                                       {isJson && (
                                         <button 
                                           onClick={() => loadPlanFromDrive(file.id)}
                                           className={`text-[8px] font-mono py-1 px-2.5 bg-[#00D4FF]/10 text-[#00D4FF] hover:bg-[#00D4FF] hover:text-black border border-[#00D4FF]/30 font-bold uppercase ${clickableStyle}`}
                                         >
                                            Load to App
                                         </button>
                                       )}
                                       <button 
                                         onClick={() => deleteDriveFile(file.id, file.name)}
                                         className={`text-[8px] font-mono py-1 px-2.5 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/30 font-bold uppercase ${clickableStyle}`}
                                       >
                                          Delete
                                       </button>
                                    </div>
                                 </div>
                                );
                              })}
                           </div>
                        )}
                     </div>

                     {/* Upload Custom Log Column */}
                     <div className="space-y-4">
                        <span className="text-[10px] font-black uppercase text-white tracking-widest block border-b border-white/5 pb-2">Save Direct Telemetry</span>
                        <div className="p-4 border border-white/5 bg-black/20 space-y-4">
                           <div className="space-y-1.5">
                              <label className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">Filename Title</label>
                              <input 
                                type="text" 
                                value={driveNoteTitle}
                                onChange={e => setDriveNoteTitle(e.target.value)}
                                className="w-full bg-black border border-white/10 p-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]"
                              />
                           </div>
                           <div className="space-y-1.5">
                              <label className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">Telemetric Logs / Observations</label>
                              <textarea 
                                rows={4}
                                placeholder="Structure custom sound structures or system signals here..."
                                value={driveNoteText}
                                onChange={e => setDriveNoteText(e.target.value)}
                                className="w-full bg-black border border-white/10 p-2 text-xs text-white focus:outline-none focus:border-[#00D4FF] resize-none"
                              />
                           </div>
                           <button 
                             onClick={uploadCustomNote}
                             disabled={isUploadingDrive}
                             className={`w-full py-2.5 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-black border border-emerald-500/20 font-black text-[10px] uppercase tracking-widest ${clickableStyle}`}
                           >
                             {isUploadingDrive ? "Uploading..." : "Write File to GDrive"}
                           </button>
                        </div>
                     </div>
                  </div>
                )}
              </div>
            ) : activeTab === 'ai_library' ? (
              <AiLibraryView 
                user={user}
                db={db}
                appId={appId}
                vaultItems={vaultItems}
                plannerTracks={plannerTracks}
                clickableStyle={clickableStyle}
                onAddTrackToPlanner={(track) => setPlannerTracks((prev) => [...prev, track])}
              />
            ) : activeTab === 'photos' ? (
              <PhotosBridgeView 
                user={user}
                driveToken={driveToken}
                onConnectGoogle={handleConnectDrive}
                onProjectToVision={(base64, meta) => {
                  setVisionState(prev => ({
                    ...prev,
                    image: base64,
                    district: meta.district || 'PHOTOS_RESERVOIR',
                    loot_detected: meta.name
                  }));
                  setActiveTab('vision');
                }}
                onSaveToVault={(item) => {
                  const newVaultItem = {
                    id: `photo_${Date.now()}`,
                    name: item.name,
                    district: item.district,
                    fragment: item.fragment,
                    sync_integrity: 99.2,
                    timestamp: Date.now()
                  };
                  setVaultItems(prev => [newVaultItem, ...prev]);
                }}
              />
            ) : activeTab === 'stems' ? (
              <StemVisualizerView 
                currentTrack={SUNO_TRACKS.find(t => t.id === previewTrackId) || SUNO_TRACKS[0]}
                allTracks={SUNO_TRACKS}
                onSelectTrack={(trk) => {
                  togglePreviewAudio(trk.id, trk.audioUrl);
                }}
                clickableStyle={clickableStyle}
              />
            ) : activeTab === 'spatial' || activeTab === 'nodes' ? (
              <div className="w-full h-full relative overflow-hidden bg-[#FAF9F5]">
                <SpatialCanvasView 
                  plannerTracks={plannerTracks}
                  vaultItems={vaultItems}
                  audioActive={Boolean(previewTrackId)}
                />
              </div>
            ) : (
              <div className="h-full flex items-center justify-center opacity-20 flex-col space-y-4">
                 <LayoutGrid className="w-12 h-12" />
                 <p className="text-[10px] font-black uppercase tracking-[0.5em]">Module Under Calibration</p>
              </div>
            )}
          </div>

          {/* CHAT INPUT */}
          {activeTab === 'chat' && (
            <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black via-black/90 to-transparent">
               <form onSubmit={handleSendMessage} className="relative max-w-4xl mx-auto group">
                  <input 
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="TRANSMIT TO CLOUD_CLUSTER..."
                    className="w-full bg-black border border-[#00D4FF]/20 px-8 py-5 text-sm text-white focus:outline-none focus:border-[#00D4FF]/50 tracking-widest transition-all"
                  />
                  <button type="submit" disabled={isAiTyping} className={`absolute right-6 top-1/2 -translate-y-1/2 text-[#00D4FF]/40 hover:text-[#00D4FF] p-2 ${clickableStyle} border-none shadow-none ring-0`}>
                    <Send className="w-5 h-5" />
                  </button>
               </form>
            </div>
          )}
        </main>

        {/* RIGHT SIDEBAR: Local Vault (Adaptive Drawer) */}
        <aside className={`
          ${isMobile 
            ? `fixed inset-y-0 right-0 z-[180] w-80 bg-black/95 backdrop-blur-2xl border-l border-[#00D4FF]/30 shadow-[0_0_50px_rgba(0,0,0,0.9)] transform transition-transform duration-300 ease-out ${rightSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`
            : `${rightSidebarOpen ? 'w-72 border-l border-[#00D4FF]/10' : 'w-0 border-l-0'} flex flex-col bg-black/40 overflow-hidden transition-all duration-300 ease-in-out`
          }
          flex flex-col overflow-hidden
        `}>
           <div className="p-4 border-b border-white/5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-2 overflow-hidden">
                    <Database className="w-4 h-4 text-[#00D4FF] shrink-0" />
                    <span className="text-[9px] font-black uppercase tracking-widest whitespace-nowrap">Local Vault</span>
                 </div>
                 <div className="flex items-center gap-2">
                   <span className="text-[8px] font-mono text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 bg-emerald-500/10 rounded">
                     {vaultItems.length} ARTIFACTS
                   </span>
                   {isMobile && (
                     <button 
                       onClick={() => setRightSidebarOpen(false)}
                       className="p-1 text-slate-400 hover:text-white"
                     >
                       <X className="w-4 h-4" />
                     </button>
                   )}
                 </div>
              </div>
              
              {/* Quick trigger button directly in vault sidebar */}
              <button
                onClick={handleExtraction}
                disabled={isExtracting}
                className={`w-full py-2 px-2 bg-[#00D4FF]/10 hover:bg-[#00D4FF] hover:text-black border border-[#00D4FF]/30 text-[#00D4FF] text-[8px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${clickableStyle}`}
              >
                <Download className={`w-3 h-3 ${isExtracting ? 'animate-bounce' : ''}`} />
                <span className="hidden lg:inline">{isExtracting ? `EXTRACTING (${extractProgress}%)` : 'EXTRACT MEM_FRAG'}</span>
              </button>

              {/* Local Vault Export */}
              <button
                onClick={() => {
                  const blob = new Blob([JSON.stringify({ appId, type: 'vault_backup', timestamp: Date.now(), items: vaultItems }, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `Ambient_Vault_${new Date().toISOString().split('T')[0]}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="w-full py-1.5 px-2 bg-white/5 hover:bg-white hover:text-black border border-white/10 text-white text-[8px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
              >
                <Download className="w-3 h-3" />
                <span className="hidden lg:inline">Export Vault (.json)</span>
              </button>

              {/* Sidebar Backup to GDrive */}
              {user && driveToken && vaultItems.length > 0 && (
                <button 
                  onClick={async () => {
                    setIsUploadingDrive(true);
                    setDriveStatusMessage("Backing up Vault to Cloud Drive...");
                    try {
                      const metadata = { name: `Ambient_OS_Vault_Backup_${new Date().toISOString().split('T')[0]}.json`, mimeType: 'application/json' };
                      const fileContent = JSON.stringify({ appId, type: 'vault_backup', timestamp: Date.now(), items: vaultItems }, null, 2);
                      const boundary = 'gdrive_upload_boundary_ambient';
                      const delimiter = `\r\n--${boundary}\r\n`;
                      const closeDelimiter = `\r\n--${boundary}--`;
                      const body = delimiter + 'Content-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(metadata) + delimiter + 'Content-Type: application/json\r\n\r\n' + fileContent + closeDelimiter;
                      
                      const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
                        method: 'POST',
                        headers: { Authorization: `Bearer ${driveToken}`, 'Content-Type': `multipart/related; boundary=${boundary}` },
                        body
                      });
                      if (!res.ok) throw new Error("Vault backup write failed");
                      setDriveStatusMessage("Local Vault backup uploaded to Google Drive!");
                      fetchDriveFiles(driveToken);
                    } catch (e) {
                      console.error(e);
                      setDriveStatusMessage("Failed to write Vault backup.");
                    } finally {
                      setIsUploadingDrive(false);
                    }
                  }}
                  className={`text-[8px] font-mono py-1.5 px-2 bg-emerald-500/10 hover:bg-emerald-500 hover:text-black transition-all border border-emerald-500/30 text-emerald-400 font-bold uppercase tracking-widest block text-center ${clickableStyle}`}
                >
                  Backup Vault to Drive
                </button>
              )}
           </div>
           
           <div ref={vaultScrollRef} className="flex-1 overflow-y-auto custom-scrollbar p-2 lg:p-4 space-y-3 scroll-smooth">
              {vaultItems.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-center p-4 border border-dashed border-white/10 rounded-sm space-y-3">
                   <Package className="w-8 h-8 text-slate-700 animate-pulse" />
                   <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest leading-relaxed">
                     Vault Awaiting First Memory Fragment
                   </p>
                   <button
                     onClick={handleExtraction}
                     className="px-3 py-1.5 bg-[#00D4FF]/10 text-[#00D4FF] border border-[#00D4FF]/30 text-[8px] font-mono uppercase tracking-wider hover:bg-[#00D4FF] hover:text-black"
                   >
                     Extract Now
                   </button>
                </div>
              ) : (
                vaultItems.map((item, i) => (
                   <div key={item.id || i} className={`bg-white/[0.03] border border-white/10 p-3 group rounded-sm ${clickableStyle} hover:border-[#00D4FF]/40`}>
                      <div className="flex justify-between items-center mb-1.5">
                         <span className="text-[9px] font-black text-white truncate group-hover:text-[#00D4FF]">{item.name}</span>
                         <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                      </div>
                      <div className="flex items-center justify-between text-[7px] font-mono text-slate-400 uppercase">
                         <span>{item.district || 'WATSON_DISTRICT'}</span>
                         <span className="text-[#00D4FF]">{item.fragment || 'MEM_FRAG'}</span>
                      </div>
                      <div className="mt-2 pt-1.5 border-t border-white/5 flex items-center justify-between text-[6px] font-mono text-slate-500">
                         <span>SYNC: {item.sync_integrity || 98.4}%</span>
                         <span>{new Date(item.timestamp || Date.now()).toLocaleTimeString()}</span>
                      </div>
                   </div>
                ))
              )}
           </div>
        </aside>

      </div>

      {/* FLOATING SCROLL-TO-TOP BUTTON */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          title="Scroll to Top of Section"
          className="fixed bottom-24 left-6 z-[170] p-2.5 bg-black/90 border border-[#00D4FF]/40 hover:border-[#00D4FF] hover:bg-[#00D4FF] text-[#00D4FF] hover:text-black rounded-full shadow-[0_0_20px_rgba(0,212,255,0.3)] transition-all animate-in fade-in duration-200 flex items-center gap-1.5 text-[8px] font-mono font-bold uppercase tracking-wider group"
        >
          <ArrowUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
          <span className="hidden sm:inline pr-1">TOP</span>
        </button>
      )}

      {/* FLOATING MOBILITY AUDIO DOCK */}
      {previewTrackId && (
        <div className="fixed bottom-24 right-4 lg:right-8 z-[170] max-w-sm w-[calc(100vw-2rem)] bg-black/95 backdrop-blur-2xl border border-[#00D4FF]/40 p-3 rounded shadow-[0_0_30px_rgba(0,212,255,0.2)] flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="relative w-9 h-9 rounded bg-[#00D4FF]/10 border border-[#00D4FF]/40 flex items-center justify-center shrink-0 overflow-hidden">
              <Disc className="w-5 h-5 text-[#00D4FF] animate-spin" style={{ animationDuration: '3s' }} />
            </div>
            <div className="min-w-0">
              {(() => {
                const track = SUNO_TRACKS.find(t => t.id === previewTrackId) || plannerTracks.find(t => t.id === previewTrackId);
                return (
                  <>
                    <p className="text-[10px] font-black text-white truncate">{track?.title || 'Live Suno Stream'}</p>
                    <div className="flex items-center gap-2 text-[7px] font-mono text-slate-400 mt-0.5">
                      <span className="text-[#00D4FF] font-bold">{track?.bpm || 138} BPM</span>
                      <span>•</span>
                      <span>KEY {track?.harmonicKey || '8A'}</span>
                      <span>•</span>
                      <span className="text-emerald-400 uppercase">STREAMING</span>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                if (previewAudioRef.current) {
                  if (previewAudioRef.current.paused) {
                    previewAudioRef.current.play().catch(() => {});
                  } else {
                    previewAudioRef.current.pause();
                  }
                }
              }}
              className="p-2 bg-[#00D4FF] text-black hover:bg-white rounded transition-all"
              title="Play / Pause [Space]"
            >
              {previewAudioRef.current?.paused ? <Play className="w-3.5 h-3.5 fill-black" /> : <Pause className="w-3.5 h-3.5 fill-black" />}
            </button>
            <button
              onClick={() => {
                if (previewAudioRef.current) {
                  previewAudioRef.current.pause();
                }
                setPreviewTrackId(null);
              }}
              className="p-2 bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded border border-white/10 transition-all"
              title="Stop Preview"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* COMMAND PALETTE MODAL */}
      {isCommandPaletteOpen && (
        <div 
          onClick={() => setIsCommandPaletteOpen(false)}
          className="fixed inset-0 z-[250] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/80 backdrop-blur-md animate-in fade-in"
        >
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="w-full max-w-xl bg-black/95 border border-[#00D4FF]/40 rounded-sm shadow-[0_0_60px_rgba(0,212,255,0.25)] overflow-hidden"
          >
            <div className="p-4 border-b border-[#00D4FF]/20 flex items-center gap-3">
              <Command className="w-5 h-5 text-[#00D4FF]" />
              <input
                autoFocus
                type="text"
                value={commandSearch}
                onChange={(e) => setCommandSearch(e.target.value)}
                placeholder="Type a command, route, or hotkey..."
                className="w-full bg-transparent text-sm text-white focus:outline-none font-mono tracking-wider placeholder:text-slate-600"
              />
              <button 
                onClick={() => setIsCommandPaletteOpen(false)}
                className="p-1 text-slate-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto custom-scrollbar p-2 space-y-1">
              {[
                { id: 'tab_chat', title: 'Open Telemetry Chat (Terminal & Gemini)', category: 'Navigation', shortcut: '1', action: () => { setActiveTab('chat'); setIsCommandPaletteOpen(false); } },
                { id: 'tab_vision', title: 'Open Aether Link (Cinematic Memory Stream)', category: 'Navigation', shortcut: '2', action: () => { setActiveTab('vision'); setIsCommandPaletteOpen(false); } },
                { id: 'tab_ai_library', title: 'Open AI Studio Sonic Library (Audio Dossiers)', category: 'Navigation', shortcut: '3', action: () => { setActiveTab('ai_library'); setIsCommandPaletteOpen(false); } },
                { id: 'tab_codex', title: 'Open Suno Codex & Lyrics Archive', category: 'Navigation', shortcut: '4', action: () => { setActiveTab('codex'); setIsCommandPaletteOpen(false); } },
                { id: 'tab_photos', title: 'Open Festival Photos & VJ Projection', category: 'Navigation', shortcut: '5', action: () => { setActiveTab('photos'); setIsCommandPaletteOpen(false); } },
                { id: 'tab_stems', title: 'Open Harmonic Engine & Stem Visualizer', category: 'Navigation', shortcut: '6', action: () => { setActiveTab('stems'); setIsCommandPaletteOpen(false); } },
                { id: 'tab_spatial', title: 'Open Gratial Spatial Matrix Canvas', category: 'Navigation', shortcut: '7', action: () => { setActiveTab('spatial'); setIsCommandPaletteOpen(false); } },
                { id: 'tab_aether', title: 'Open Aether Telemetry & Frequencies', category: 'Navigation', shortcut: '8', action: () => { setActiveTab('aether'); setIsCommandPaletteOpen(false); } },
                { id: 'tab_set_planner', title: 'Open DJ Set Planner (138->145 BPM)', category: 'Navigation', shortcut: '9', action: () => { setActiveTab('set_planner'); setIsCommandPaletteOpen(false); } },
                { id: 'tab_drive', title: 'Open Google Drive Bridge & Persistence', category: 'Navigation', shortcut: '0', action: () => { setActiveTab('drive'); setIsCommandPaletteOpen(false); } },
                { id: 'act_extract', title: 'Extract Genetic Memory Fragment', category: 'Actions', shortcut: 'E', action: () => { handleExtraction(); setIsCommandPaletteOpen(false); } },
                { id: 'act_export_vault', title: 'Export Local Vault JSON', category: 'Actions', shortcut: 'V', action: () => { 
                    const blob = new Blob([JSON.stringify({ appId, type: 'vault_backup', timestamp: Date.now(), items: vaultItems }, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `Ambient_Vault_${new Date().toISOString().split('T')[0]}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    setIsCommandPaletteOpen(false);
                  } 
                },
                { id: 'act_export_plan', title: 'Export Set Plan JSON', category: 'Actions', shortcut: 'P', action: () => {
                    const blob = new Blob([JSON.stringify({ title: "Ambient_OS_Live_Set_Plan", createdAt: new Date().toISOString(), totalTracks: plannerTracks.length, tracks: plannerTracks }, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `Ambient_Set_Plan_${new Date().toISOString().split('T')[0]}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    setIsCommandPaletteOpen(false);
                  }
                },
                { id: 'act_toggle_left', title: 'Toggle Left Vitals Sidebar', category: 'View Control', shortcut: '[', action: () => { setLeftSidebarOpen(p => !p); setIsCommandPaletteOpen(false); } },
                { id: 'act_toggle_right', title: 'Toggle Right Vault Sidebar', category: 'View Control', shortcut: ']', action: () => { setRightSidebarOpen(p => !p); setIsCommandPaletteOpen(false); } },
                { id: 'act_fullscreen', title: 'Toggle Fullscreen HUD Display', category: 'View Control', shortcut: 'F', action: () => { toggleFullscreen(); setIsCommandPaletteOpen(false); } },
                { id: 'act_glitch', title: 'Pulse Coherence Glitch Trigger', category: 'Actions', shortcut: 'G', action: () => { setIsGlitching(true); setTimeout(() => setIsGlitching(false), 300); setIsCommandPaletteOpen(false); } },
                { id: 'act_help', title: 'Open Keyboard Shortcuts Guide', category: 'Help', shortcut: '?', action: () => { setIsHelpModalOpen(true); setIsCommandPaletteOpen(false); } }
              ]
                .filter(item => 
                  !commandSearch || 
                  item.title.toLowerCase().includes(commandSearch.toLowerCase()) || 
                  item.category.toLowerCase().includes(commandSearch.toLowerCase()) ||
                  item.shortcut.toLowerCase() === commandSearch.toLowerCase()
                )
                .map((item) => (
                  <button
                    key={item.id}
                    onClick={item.action}
                    className="w-full text-left px-3 py-2 rounded-sm hover:bg-[#00D4FF]/10 border border-transparent hover:border-[#00D4FF]/30 flex items-center justify-between group transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-[7px] font-mono uppercase px-1.5 py-0.5 rounded bg-white/5 text-slate-400 group-hover:text-[#00D4FF] border border-white/10">
                        {item.category}
                      </span>
                      <span className="text-xs font-mono text-slate-200 group-hover:text-white">
                        {item.title}
                      </span>
                    </div>
                    {item.shortcut && (
                      <kbd className="px-2 py-0.5 bg-black border border-white/20 rounded text-[9px] font-mono text-[#00D4FF]">
                        {item.shortcut}
                      </kbd>
                    )}
                  </button>
                ))
              }
            </div>

            <div className="p-2.5 border-t border-white/5 bg-black/60 flex items-center justify-between text-[7px] font-mono text-slate-500">
              <span>Navigate: [1-8] • Extract: [E] • Toggle Panels: [ / ]</span>
              <span>ESC to Close</span>
            </div>
          </div>
        </div>
      )}

      {/* KEYBOARD SHORTCUTS GUIDE MODAL */}
      {isHelpModalOpen && (
        <div 
          onClick={() => setIsHelpModalOpen(false)}
          className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-black/95 border border-[#00D4FF]/40 p-6 rounded-sm shadow-[0_0_60px_rgba(0,212,255,0.25)] space-y-6"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <Keyboard className="w-5 h-5 text-[#00D4FF]" />
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white">Animus Control Engine // Keybindings</h3>
              </div>
              <button onClick={() => setIsHelpModalOpen(false)} className="text-slate-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              {[
                { key: '⌘K / Ctrl+K', desc: 'Command Palette' },
                { key: '1 - 8', desc: 'Instant Tab Routing' },
                { key: 'Space', desc: 'Audio Play / Pause' },
                { key: '[', desc: 'Toggle Vitals Sidebar' },
                { key: ']', desc: 'Toggle Vault Sidebar' },
                { key: 'E', desc: 'Extract Memory Frag' },
                { key: 'F', desc: 'Toggle Fullscreen' },
                { key: 'G', desc: 'Coherence Glitch' },
                { key: '?', desc: 'Shortcuts Cheat Sheet' },
                { key: 'Esc', desc: 'Dismiss Modals' }
              ].map((sc, i) => (
                <div key={i} className="p-2.5 bg-white/[0.03] border border-white/5 rounded flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">{sc.desc}</span>
                  <kbd className="px-2 py-0.5 bg-black border border-[#00D4FF]/40 rounded text-[9px] text-[#00D4FF] font-bold">
                    {sc.key}
                  </kbd>
                </div>
              ))}
            </div>

            <div className="text-center pt-2">
              <button
                onClick={() => setIsHelpModalOpen(false)}
                className="px-6 py-2 bg-[#00D4FF]/10 border border-[#00D4FF]/40 hover:bg-[#00D4FF] hover:text-black text-[#00D4FF] text-[9px] font-mono font-bold uppercase tracking-widest rounded transition-all"
              >
                Acknowledge Protocol
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER NAVIGATION (MOBILE-OPTIMIZED) */}
      <nav className="h-18 lg:h-20 shrink-0 bg-black/95 backdrop-blur-md border-t border-[#00D4FF]/10 z-[160] overflow-x-auto no-scrollbar touch-pan-x">
        <div className="flex items-center justify-start lg:justify-center h-full min-w-max px-4 sm:px-8 gap-4 sm:gap-8 lg:gap-16">
          {[
            { id: 'chat', icon: MessageSquare, label: 'Telemetry', num: '1' },
            { id: 'vision', icon: Monitor, label: 'Aether Link', num: '2' },
            { id: 'ai_library', icon: Brain, label: 'AI Library', num: '3' },
            { id: 'codex', icon: BookOpen, label: 'Codex', num: '4' },
            { id: 'photos', icon: Camera, label: 'Photos', num: '5' },
            { id: 'stems', icon: Activity, label: 'Stems / Key', num: '6' },
            { id: 'spatial', icon: Layers, label: 'Spatial Matrix', num: '7' },
            { id: 'aether', icon: Wifi, label: 'Aether', num: '8' },
            { id: 'set_planner', icon: Disc, label: 'Planner', num: '9' },
            { id: 'drive', icon: HardDrive, label: 'Drive Bridge', num: '0' }
          ].map(t => (
            <button 
              key={t.id} 
              onClick={() => setActiveTab(t.id)} 
              className={`${navButtonStyle} ${activeTab === t.id ? 'text-[#00D4FF]' : 'text-slate-600 hover:text-slate-300'} active:scale-90`}
            >
              <div className="relative">
                <t.icon className={`w-4 h-4 transition-transform ${activeTab === t.id ? 'scale-110 text-[#00D4FF]' : 'group-hover:scale-110'}`} />
                <span className="absolute -top-1.5 -right-2 text-[6px] font-mono text-slate-500 font-bold hidden sm:inline">
                  {t.num}
                </span>
              </div>
              <span className="text-[8px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] whitespace-nowrap">{t.label}</span>
              {activeTab === t.id && (
                <div className="absolute inset-0 border border-[#00D4FF]/30 shadow-[inset_0_0_10px_rgba(0,212,255,0.15)] rounded-sm pointer-events-none" />
              )}
              {activeTab === t.id && (
                <div className="w-4 h-[2px] bg-[#00D4FF] shadow-[0_0_10px_#00D4FF] mt-1" />
              )}
            </button>
          ))}
        </div>
      </nav>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scan {
          0% { transform: translateY(-100%); opacity: 0; }
          10% { opacity: 0.2; }
          90% { opacity: 0.2; }
          100% { transform: translateY(110vh); opacity: 0; }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 212, 255, 0.1); }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(0, 212, 255, 0.3); }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}

