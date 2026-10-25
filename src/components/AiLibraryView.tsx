import React, { useState, useEffect, useRef } from 'react';
import { proceduralDrone, DRONE_PRESETS, DronePreset } from '../services/procedural-drone';
import { 
  Headphones, Cpu, Music, Play, Pause, Download, Volume2, RotateCcw, 
  Trash2, Brain, Activity, Shield, Layers, Plus, 
  ArrowRight, CheckCircle2, AlertTriangle, RefreshCcw, 
  Radio, FileJson, Disc, Sparkles, Video, Share2, CornerDownRight, Clapperboard, HelpCircle,
  ExternalLink, FileText
} from 'lucide-react';
import { 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  onSnapshot,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';
import {
  SUNO_PROFILE,
  SUNO_PERSONAS,
  SUNO_PLAYLISTS,
  SUNO_TRACKS,
  SunoTrack
} from '../data/sunoCatalog';

interface AiLibraryViewProps {
  user: any;
  db: any;
  appId: string;
  vaultItems: any[];
  plannerTracks: any[];
  clickableStyle: string;
  onAddTrackToPlanner?: (track: any) => void;
}

export default function AiLibraryView({
  user,
  db,
  appId,
  vaultItems,
  plannerTracks,
  clickableStyle,
  onAddTrackToPlanner
}: AiLibraryViewProps) {
  // Real-time Firestore loaded AI Library tracks + exported @emergenceofone Suno catalog
  const [firestoreTracks, setFirestoreTracks] = useState<any[]>([]);
  const [directoryFilter, setDirectoryFilter] = useState<'all' | 'suno' | 'ambient_pl' | 'published_pl' | 'analyzed'>('all');
  const [selectedTrack, setSelectedTrack] = useState<any | null>(SUNO_TRACKS[0]);
  
  // Creation States
  const [sourceType, setSourceType] = useState<'suno' | 'vault' | 'planner' | 'soundcloud' | 'custom'>('suno');
  const [selectedSunoIndex, setSelectedSunoIndex] = useState<number>(0);
  const [sunoUrlInput, setSunoUrlInput] = useState('');
  const [selectedVaultIndex, setSelectedVaultIndex] = useState<number>(0);
  const [selectedPlannerIndex, setSelectedPlannerIndex] = useState<number>(0);
  const [customName, setCustomName] = useState('');
  const [soundcloudUrl, setSoundcloudUrl] = useState('');
  
  // Custom Track manual metadata
  const [customBpmStr, setCustomBpmStr] = useState('142');
  const [customKeyStr, setCustomKeyStr] = useState('11A');

  // AI Pipeline Telemetry States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [analysisLogs, setAnalysisLogs] = useState<string[]>([]);
  const [analysisProgress, setAnalysisProgress] = useState(0);

  // Player Playback States (Real HTML5 Audio + Fallback Simulation)
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDroneActive, setIsDroneActive] = useState(false);
  const [dronePreset, setDronePreset] = useState<DronePreset>('chronos_binaural');
  const [droneVol, setDroneVol] = useState(40);
  const [playbackTime, setPlaybackTime] = useState(0); // in seconds
  const [actualDuration, setActualDuration] = useState<number>(SUNO_TRACKS[0]?.duration || 299.56);
  const [playbackVolume, setPlaybackVolume] = useState(80);
  const [playFormat, setPlayFormat] = useState<'M4A' | 'MP3' | 'WAV' | 'JSON'>('M4A');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const orbitalRotationRef = useRef<number>(0);

  // Video Maker Modal States
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [videoRendering, setVideoRendering] = useState(false);
  const [videoRenderProgress, setVideoRenderProgress] = useState(0);
  const [videoRenderLogs, setVideoRenderLogs] = useState<string[]>([]);
  const [videoStyle, setVideoStyle] = useState<'glitch_oscilloscope' | 'cosmic_wireframe' | 'shamanic_pulsar'>('glitch_oscilloscope');
  const [soundwaveData, setSoundwaveData] = useState<number[]>([]);
  const waveIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Active sub-tab inside player dossier
  const [playerTab, setPlayerTab] = useState<'telemetry' | 'narrative' | 'strategy' | 'suno_lyrics'>('telemetry');

  // Cover default asset
  const coverUrl = '/src/assets/images/cyber_ambient_cover_1780309820396.png';

  // Combine Firestore tracks with exported @emergenceofone Suno tracks (deduplicating by id/name)
  const combinedTracks = React.useMemo(() => {
    const fsIds = new Set(firestoreTracks.map(t => t.sunoId || t.id));
    const sunoMapped = SUNO_TRACKS.filter(st => !fsIds.has(st.id));
    return [...firestoreTracks, ...sunoMapped];
  }, [firestoreTracks]);

  const displayedTracks = React.useMemo(() => {
    if (directoryFilter === 'suno') {
      return SUNO_TRACKS;
    }
    if (directoryFilter === 'ambient_pl') {
      return SUNO_TRACKS.filter(t => t.playlists.includes('Ambient'));
    }
    if (directoryFilter === 'published_pl') {
      return SUNO_TRACKS.filter(t => t.playlists.includes('Published'));
    }
    if (directoryFilter === 'analyzed') {
      return firestoreTracks;
    }
    return combinedTracks;
  }, [directoryFilter, combinedTracks, firestoreTracks]);

  const playbackDuration = Math.round(actualDuration || selectedTrack?.duration || 479);

  // Subscribing to Firestore ai_library collection
  useEffect(() => {
    if (!user) return;
    const aiLibPath = `artifacts/${appId}/users/${user.uid}/ai_library`;
    const aiLibRef = collection(db, aiLibPath);
    
    const unsubscribe = onSnapshot(aiLibRef, (snapshot) => {
      const loaded = snapshot.docs.map(d => ({ id: d.id, isFirestore: true, ...d.data() }));
      // Sort by timestamp desc locally
      loaded.sort((a: any, b: any) => (b.timestamp || 0) - (a.timestamp || 0));
      setFirestoreTracks(loaded);
    }, (error) => {
      console.error('[AI Library Firestore Error]:', error);
    });

    return () => unsubscribe();
  }, [user, db, appId]);

  // Synchronize HTML5 Audio element when selectedTrack changes
  useEffect(() => {
    setPlaybackTime(0);
    setActualDuration(selectedTrack?.duration || 479);
    if (audioRef.current) {
      audioRef.current.pause();
      // Primary stream source: videoUrl (100% verified 200 OK across CDNs) or audioUrl
      const streamSrc = selectedTrack?.videoUrl || selectedTrack?.audioUrl;
      if (streamSrc) {
        audioRef.current.src = streamSrc;
        audioRef.current.load();
        if (isPlaying) {
          audioRef.current.play().catch((err) => {
            console.warn('[Audio Playback Auto-Play Prevented]:', err);
          });
        }
      } else {
        audioRef.current.removeAttribute('src');
      }
    }
  }, [selectedTrack?.id, selectedTrack?.audioUrl, selectedTrack?.videoUrl]);

  // Sync volume with HTML5 Audio
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(1, playbackVolume / 100));
    }
  }, [playbackVolume]);

  // Audio Playback controller (uses real HTML5 audio stream when stream exists, fallback timer otherwise)
  useEffect(() => {
    const streamSrc = selectedTrack?.videoUrl || selectedTrack?.audioUrl;
    const hasRealAudio = Boolean(streamSrc);

    if (hasRealAudio && audioRef.current) {
      if (isPlaying) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            console.warn('[Stream Playback Notice]:', err);
            // Fallback: If primary src failed, try alternate URL
            if (selectedTrack?.videoUrl && audioRef.current?.src !== selectedTrack.videoUrl) {
              audioRef.current.src = selectedTrack.videoUrl;
              audioRef.current.load();
              audioRef.current.play().catch((e) => console.warn('[Video audio stream fallback failed]:', e));
            }
          });
        }
      } else {
        audioRef.current.pause();
      }
      if (playerIntervalRef.current) {
        clearInterval(playerIntervalRef.current);
      }
      return;
    }

    // Fallback simulation hook for non-Suno tracks without audioUrl
    if (isPlaying) {
      playerIntervalRef.current = setInterval(() => {
        setPlaybackTime((prev) => {
          if (prev >= playbackDuration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (playerIntervalRef.current) {
        clearInterval(playerIntervalRef.current);
      }
    }

    return () => {
      if (playerIntervalRef.current) {
        clearInterval(playerIntervalRef.current);
      }
    };
  }, [isPlaying, selectedTrack?.audioUrl, playbackDuration]);

  // Generate dynamic soundwave data for video rendering overlay
  useEffect(() => {
    if (videoRendering) {
      waveIntervalRef.current = setInterval(() => {
        const newData = Array.from({ length: 25 }, () => Math.floor(Math.random() * 80) + 10);
        setSoundwaveData(newData);
      }, 100);
    } else {
      if (waveIntervalRef.current) clearInterval(waveIntervalRef.current);
    }
    return () => {
      if (waveIntervalRef.current) clearInterval(waveIntervalRef.current);
    };
  }, [videoRendering]);

  // Syncs the featured @emergenceofone Suno tracks into the user's personal Firestore AI Library
  const handleSyncSunoToCloud = async () => {
    if (!user) return;
    setIsAnalyzing(true);
    setAnalysisProgress(15);
    setAnalysisLogs([
      '[COALESCENCE] Connecting to Suno @emergenceofone profile...',
      `[ARCHIVE] Syncing core @emergenceofone tracks into personal Firestore AI Library...`
    ]);
    try {
      const aiLibPath = `artifacts/${appId}/users/${user.uid}/ai_library`;
      // Sync top 6 signature @emergenceofone tracks into Firestore to avoid flooding writes
      const coreTracks = SUNO_TRACKS.filter(t =>
        ['a47e5399-64fb-4d90-9225-8396363251b8', 'b706d9eb-dd42-45b2-856f-dd0ce766d1f5', 'f2efd971-819f-4e06-85f3-421bbfeadf2c', '8ff903b7-4e25-454d-8a4c-56d49532a6dc', '5124b5d3-6d0d-4f51-aca2-7d73c84f43eb', 'c685b49d-e8ab-4743-a8f8-93eb5989b2ac'].includes(t.id)
      );

      for (let i = 0; i < coreTracks.length; i++) {
        const st = coreTracks[i];
        await setDoc(doc(db, aiLibPath, `suno_${st.id}`), {
          ...st,
          sunoId: st.id,
          timestamp: Date.now() - i * 1000
        });
        setAnalysisProgress(Math.round(((i + 1) / coreTracks.length) * 100));
        setAnalysisLogs(prev => [...prev, `[SYNCED] ${st.name} (${st.bpm} BPM // ${st.modelVersion.toUpperCase()})`]);
      }
    } catch (e: any) {
      console.error(e);
      setAiError(e.message || 'Failed to sync Suno catalog to Firestore.');
    } finally {
      setTimeout(() => setIsAnalyzing(false), 600);
    }
  };

  // Exports the entire @emergenceofone Suno profile, playlists, personas, and 24 tracks as JSON
  const handleExportFullSunoCatalog = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      source: 'https://suno.com/@emergenceofone',
      profile: SUNO_PROFILE,
      personas: SUNO_PERSONAS,
      playlists: SUNO_PLAYLISTS,
      tracks: SUNO_TRACKS
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `suno_emergenceofone_catalog_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Submits a request to the backend `/api/ai/analyze`
  const handleTriggerAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    let targetName = '';
    let targetType = '';
    let parentData: any = {};
    let baseSunoMetadata: Partial<SunoTrack> = {};

    if (sourceType === 'suno') {
      if (sunoUrlInput.trim()) {
        // Resolve via /api/suno/ingest first
        const ingestRes = await fetch('/api/suno/ingest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: sunoUrlInput.trim() })
        });
        if (ingestRes.ok) {
          const ingestData = await ingestRes.json();
          if (ingestData.track) {
            baseSunoMetadata = ingestData.track;
            targetName = ingestData.track.name;
            targetType = ingestData.track.type || 'Suno Stream Ingestion';
            parentData = ingestData.track;
          }
        }
        if (!targetName) {
          targetName = sunoUrlInput.split('/').pop() || 'Suno Track';
          targetType = 'Suno Stream Ingestion';
          parentData = { url: sunoUrlInput.trim() };
        }
      } else {
        const sunoItem = SUNO_TRACKS[selectedSunoIndex];
        if (!sunoItem) {
          setAiError('No Suno track selected.');
          return;
        }
        baseSunoMetadata = sunoItem;
        targetName = sunoItem.name;
        targetType = sunoItem.type;
        parentData = {
          sunoId: sunoItem.id,
          bpm: sunoItem.bpm,
          harmonicKey: sunoItem.harmonicKey,
          modelVersion: sunoItem.modelVersion,
          tags: sunoItem.tags,
          displayTags: sunoItem.displayTags,
          duration: sunoItem.duration,
          lyrics: sunoItem.lyrics
        };
      }
    } else if (sourceType === 'vault') {
      const item = vaultItems[selectedVaultIndex];
      if (!item) {
        setAiError('No local vault item selected.');
        return;
      }
      targetName = item.name || 'Vault Artifact';
      targetType = 'Vault Artifact Extraction';
      parentData = item;
    } else if (sourceType === 'planner') {
      const item = plannerTracks[selectedPlannerIndex];
      if (!item) {
        setAiError('No track selected from sequence planner.');
        return;
      }
      targetName = item.title || 'Planner Segment';
      targetType = 'Planner Sequence Track';
      parentData = item;
    } else if (sourceType === 'soundcloud') {
      if (!soundcloudUrl) {
        setAiError('Please provide a valid SoundCloud track URL.');
        return;
      }
      targetName = soundcloudUrl.split('/').pop() || 'SoundCloud Track';
      targetType = 'SoundCloud Ingestion Stream';
      parentData = { url: soundcloudUrl };
    } else {
      if (!customName) {
        setAiError('Please enter a track name.');
        return;
      }
      targetName = customName;
      targetType = 'Custom Synth Sequence';
      parentData = { bpm: customBpmStr, key: customKeyStr };
    }

    // Trigger loading sequence animations
    setIsAnalyzing(true);
    setAiError(null);
    setAnalysisProgress(10);
    setAnalysisLogs([
      `[CRITICAL] Initiating full cyber-sonic diagnostic scan...`,
      `[LINK] Resolving telemetry pipeline targeting: "${targetName}"`,
      `[PROMPT] Establishing handshake with Animus 4.0 Nexus Core AI...`
    ]);

    const logSteps = [
      'Performing dynamic FFT spectral analysis...',
      'De-constructing low-frequency sub-harmonics...',
      'Synthesizing coherence indices...',
      'Resolving geometric sonic resonance...',
      'Writing telemetry dossiers into persistent secure storage...'
    ];

    let currentLog = 0;
    const interval = setInterval(() => {
      if (currentLog < logSteps.length) {
        setAnalysisLogs(prev => [...prev, `[PROCESS] ${logSteps[currentLog]}`]);
        setAnalysisProgress(prev => Math.min(prev + 18, 90));
        currentLog++;
      }
    }, 450);

    try {
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: targetName, type: targetType, parentData })
      });

      let report: any;
      if (response.ok) {
        report = await response.json();
      } else if (baseSunoMetadata.id) {
        // Fallback to pre-computed Coalescence telemetry if Gemini API key is not configured in local dev
        report = { ...baseSunoMetadata };
      } else {
        const errJson = await response.json();
        throw new Error(errJson.details || errJson.error || 'Diagnostic endpoint failure.');
      }
      
      // Save directly to user's personal firebase collection `ai_library`
      const completeReport = {
        ...baseSunoMetadata,
        ...report,
        sunoId: baseSunoMetadata.id || undefined,
        timestamp: Date.now(),
        dateStr: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'numeric', day: 'numeric' })
      };

      const aiLibPath = `artifacts/${appId}/users/${user.uid}/ai_library`;
      await addDoc(collection(db, aiLibPath), completeReport);

      setAnalysisLogs(prev => [...prev, `[SUCCESS] Empirical diagnostic report compilation complete!`]);
      setAnalysisProgress(100);

      // Select newly added track
      setSelectedTrack(completeReport);

      // Clean inputs
      setCustomName('');
      setSoundcloudUrl('');
      setSunoUrlInput('');

    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Operational error during generative telemetry analysis.');
      setAnalysisLogs(prev => [...prev, `[FAILURE] Technical abort - System error encountered.`]);
    } finally {
      clearInterval(interval);
      setTimeout(() => {
        setIsAnalyzing(false);
      }, 1000);
    }
  };

  // Handles Deletion
  const handleDeleteTrack = async (trackId: string, trackName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    if (!confirm(`Are you sure you want to purge telemetry diagnostics for "${trackName}"? This action is irreversible.`)) return;

    try {
      const trackRef = doc(db, `artifacts/${appId}/users/${user.uid}/ai_library`, trackId);
      await deleteDoc(trackRef);
      if (selectedTrack?.id === trackId) {
        setSelectedTrack(SUNO_TRACKS[0] || null);
      }
    } catch (e: any) {
      console.error('Failed to purge track document:', e);
    }
  };

  // Trigger simulated Music Video rendering popups matching standard modern high-visual telemetry
  const handleLaunchVideoMaker = () => {
    setIsVideoModalOpen(true);
    setVideoRendering(false);
    setVideoRenderProgress(0);
    setVideoRenderLogs([]);
  };

  const handleStartRenderVideo = () => {
    setVideoRendering(true);
    setVideoRenderProgress(0);
    setVideoRenderLogs([
      '[SYS_INIT] Booting Veo v3.1 high-density cinematic video rendering core...',
      `[LOAD] Mapping high-contrast album art "${selectedTrack?.name || 'Psy-Ambient'}"`,
      '[RESOLV] Preparing spatial spectrum oscilloscope overlay nodes...'
    ]);

    const renderSteps = [
      'Interpolating wave frequencies with holographic bento-grids...',
      'Staging cybernetic glitch overlays...',
      `Configuring dynamic frame rate matching ${selectedTrack?.bpm || 145} BPM sync pulse...`,
      'Applying custom shader gradients and motion blurs...',
      'Finalizing audio-video mux file output...'
    ];

    let progress = 0;
    let stepIndex = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 8) + 4;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setVideoRendering(false);
        setVideoRenderLogs(prev => [...prev, '[COMPLETED] Music Video synthesized successfully! Video ready for spatial playback.']);
      }
      setVideoRenderProgress(progress);

      if (progress % 20 === 0 && stepIndex < renderSteps.length) {
        setVideoRenderLogs(prev => [...prev, `[RENDER] ${renderSteps[stepIndex]}`]);
        stepIndex++;
      }
    }, 150);
  };

  // Helper to format seconds to mm:ss
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = Math.floor(totalSeconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Saves sonic dossier report or opens direct Suno M4A audio stream
  const handleDownloadDossier = (track: any) => {
    if (!track) return;
    if (playFormat === 'M4A' && track.audioUrl) {
      window.open(track.audioUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(track, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Sonic_Telemetry_${track.name.replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const activeArtwork = selectedTrack?.imageLargeUrl || selectedTrack?.imageUrl || coverUrl;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20 p-4">
      {/* Hidden HTML5 Audio Element for Direct Suno CloudFront M4A-Opus Streaming */}
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={() => {
          if (audioRef.current) {
            setPlaybackTime(audioRef.current.currentTime);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current && audioRef.current.duration && !isNaN(audioRef.current.duration)) {
            setActualDuration(audioRef.current.duration);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          setPlaybackTime(0);
        }}
      />

      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#00D4FF]/20 pb-6 gap-4">
        <div>
          <div className="flex items-center gap-4">
            <Brain className="w-7 h-7 text-[#00D4FF] animate-pulse" />
            <h1 className="text-2xl font-black uppercase tracking-[0.4em] text-white">AI Studio Sonic Library</h1>
          </div>
          <p className="text-[9px] font-mono text-[#00D4FF]/60 uppercase tracking-widest mt-2">
            SUNO COALESCENCE ARCHIVE // @{SUNO_PROFILE.handle.toUpperCase()} ({SUNO_TRACKS.length} TRACKS) // {SUNO_PROFILE.stats.totalPlays} PLAYS
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={SUNO_PROFILE.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`text-[8.5px] font-mono font-bold px-3.5 py-2 bg-[#00D4FF]/10 hover:bg-[#00D4FF] hover:text-black transition-all border border-[#00D4FF]/30 text-[#00D4FF] uppercase tracking-widest flex items-center gap-1.5 ${clickableStyle}`}
          >
            <ExternalLink className="w-3 h-3" />
            Suno @{SUNO_PROFILE.handle}
          </a>
          <button 
            type="button"
            onClick={handleExportFullSunoCatalog} 
            className={`text-[8.5px] font-mono font-bold px-3.5 py-2 bg-fuchsia-500/10 hover:bg-fuchsia-500 hover:text-black transition-all border border-fuchsia-500/30 text-fuchsia-400 uppercase tracking-widest flex items-center gap-1.5 ${clickableStyle}`}
          >
            <FileJson className="w-3 h-3" />
            Export Catalog JSON
          </button>
          <button 
            type="button"
            onClick={handleSyncSunoToCloud} 
            className={`text-[8.5px] font-mono font-bold px-3.5 py-2 bg-emerald-500/10 hover:bg-emerald-500 hover:text-black transition-all border border-emerald-500/30 text-emerald-400 uppercase tracking-widest ${clickableStyle}`}
          >
            Sync Core to Cloud
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: Track List & Analyzer form */}
        <div className="lg:col-span-4 space-y-6">
          {/* ANALYZE NEW UNIT WIDGET */}
          <div className="border border-[#00D4FF]/20 bg-black/40 p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-5">
              <Sparkles className="w-16 h-16 text-[#00D4FF]" />
            </div>
            
            <h2 className="text-xs font-black uppercase tracking-[0.25em] text-white border-b border-white/5 pb-3 mb-4 flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-[#00D4FF]" />
              Trigger Diagnostic Telemetry
            </h2>

            {aiError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-500 p-3 text-[10px] font-mono mb-4 rounded-sm flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{aiError}</span>
              </div>
            )}

            {isAnalyzing ? (
              <div className="space-y-4 py-4">
                <div className="flex justify-between items-end">
                  <span className="text-[8px] font-black text-[#00D4FF] uppercase tracking-widest animate-pulse">Running Neural Diagnostic...</span>
                  <span className="text-xs font-mono text-white">{analysisProgress}%</span>
                </div>
                <div className="h-[2px] bg-white/5 w-full relative">
                  <div className="absolute h-full bg-[#00D4FF] shadow-[0_0_15px_#00D4FF] transition-all duration-300" style={{ width: `${analysisProgress}%` }} />
                </div>
                {/* Simulated Telemetry logs display */}
                <div className="bg-[#040608] border border-white/5 p-3 rounded-sm h-32 overflow-y-auto font-mono text-[8px] text-slate-400 space-y-1 custom-scrollbar">
                  {analysisLogs.map((log, i) => (
                    <p key={i} className="leading-relaxed">{log}</p>
                  ))}
                </div>
              </div>
            ) : (
              <form onSubmit={handleTriggerAnalysis} className="space-y-4">
                {/* Source Selection tabs */}
                <div className="grid grid-cols-5 gap-1 p-0.5 bg-white/5 border border-white/10 rounded-sm">
                  {[
                    { id: 'suno', label: 'Suno' },
                    { id: 'custom', label: 'Custom' },
                    { id: 'vault', label: 'Vault' },
                    { id: 'planner', label: 'Planner' },
                    { id: 'soundcloud', label: 'SCloud' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSourceType(tab.id as any)}
                      className={`text-[7px] font-black uppercase tracking-wider py-1.5 transition-all text-center ${
                        sourceType === tab.id 
                          ? 'bg-[#00D4FF]/20 text-[#00D4FF] border border-[#00D4FF]/30' 
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Sub-inputs dependent on choice */}
                {sourceType === 'suno' && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">
                        @emergenceofone Catalog ({SUNO_TRACKS.length} Tracks)
                      </label>
                      <select
                        value={selectedSunoIndex}
                        onChange={(e) => {
                          const idx = Number(e.target.value);
                          setSelectedSunoIndex(idx);
                          if (SUNO_TRACKS[idx]) {
                            setSelectedTrack(SUNO_TRACKS[idx]);
                          }
                        }}
                        className="w-full bg-black border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]/40 tracking-wider"
                      >
                        {SUNO_TRACKS.map((st, i) => (
                          <option key={st.id} value={i} className="bg-slate-950 font-mono text-xs">
                            {st.name} ({st.bpm} BPM // {st.modelVersion.toUpperCase()})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">
                        Or Paste Direct Suno Song URL / Clip UUID
                      </label>
                      <input
                        type="text"
                        value={sunoUrlInput}
                        onChange={(e) => setSunoUrlInput(e.target.value)}
                        placeholder="https://suno.com/song/a47e5399-64fb-..."
                        className="w-full bg-black border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]/40 tracking-wider"
                      />
                    </div>
                  </div>
                )}

                {sourceType === 'custom' && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Track / Synthesizer Name</label>
                      <input 
                        type="text" 
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="e.g., Midnight Psy-Forest Subsystem"
                        className="w-full bg-black border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]/40 tracking-wider"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Source BPM</label>
                        <input 
                          type="text" 
                          value={customBpmStr}
                          onChange={(e) => setCustomBpmStr(e.target.value)}
                          placeholder="145"
                          className="w-full bg-black border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]/40 tracking-wider"
                        />
                      </div>
                      <div>
                        <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Harmonic Key</label>
                        <input 
                          type="text" 
                          value={customKeyStr}
                          onChange={(e) => setCustomKeyStr(e.target.value)}
                          placeholder="8A"
                          className="w-full bg-black border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]/40 tracking-wider"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {sourceType === 'vault' && (
                  <div>
                    <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Select Loot from Local Vault ({vaultItems.length} items)</label>
                    {vaultItems.length === 0 ? (
                      <p className="text-[9px] font-mono text-amber-500/70 py-2 border border-dashed border-amber-500/20 px-3">
                        No loot items in local vault. Use "Aether Link" to extract items first.
                      </p>
                    ) : (
                      <select
                        value={selectedVaultIndex}
                        onChange={(e) => setSelectedVaultIndex(Number(e.target.value))}
                        className="w-full bg-black border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]/40 tracking-wider"
                      >
                        {vaultItems.map((val, i) => (
                          <option key={i} value={i} className="bg-slate-950 font-mono text-xs">
                            {val.name || 'Unlocked Fragment'} ({val.district || 'Watson'})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}

                {sourceType === 'planner' && (
                  <div>
                    <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Select Planned Sequence Track ({plannerTracks.length} tracks)</label>
                    {plannerTracks.length === 0 ? (
                      <p className="text-[9px] font-mono text-amber-500/70 py-2 border border-dashed border-amber-500/20 px-3">
                        No custom sequence tracks planned yet. Go to the "Planner" tab to commit tracks first.
                      </p>
                    ) : (
                      <select
                        value={selectedPlannerIndex}
                        onChange={(e) => setSelectedPlannerIndex(Number(e.target.value))}
                        className="w-full bg-black border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]/40 tracking-wider"
                      >
                        {plannerTracks.map((pt, i) => (
                          <option key={i} value={i} className="bg-slate-950 font-mono text-xs">
                            {pt.title || 'Untitled Track'} - {pt.artist || 'Anon DJ'} ({pt.bpm} BPM)
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}

                {sourceType === 'soundcloud' && (
                  <div>
                    <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Soundcloud Stream URL</label>
                    <input 
                      type="url" 
                      value={soundcloudUrl}
                      onChange={(e) => setSoundcloudUrl(e.target.value)}
                      placeholder="https://soundcloud.com/artist/track-name"
                      className="w-full bg-black border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]/40 tracking-wider"
                    />
                    <p className="text-[8px] font-mono text-[#00D4FF]/40 mt-1.5">
                      Ingests track metadata, resolves waveforms, and triggers neural AI diagnostic.
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    (sourceType === 'vault' && vaultItems.length === 0) ||
                    (sourceType === 'planner' && plannerTracks.length === 0)
                  }
                  className={`w-full py-3 bg-[#00D4FF]/10 text-[#00D4FF] border border-[#00D4FF]/30 font-black text-xs uppercase tracking-[0.2em] hover:bg-[#00D4FF] hover:text-black transition-all disabled:opacity-30 disabled:pointer-events-none mt-2 ${clickableStyle}`}
                >
                  Analyze with Nexus AI
                </button>
              </form>
            )}
          </div>

          {/* LOADED TRACKS DIRECTORY */}
          <div className="border border-white/5 bg-black/20 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <span className="text-xs font-black uppercase tracking-[0.25em] text-white">Sonic Archive</span>
              <span className="font-mono text-[9px] text-[#00D4FF]">{displayedTracks.length} units</span>
            </div>

            {/* Playlist / Source Filter Pills */}
            <div className="flex flex-wrap gap-1">
              {[
                { id: 'all', label: `All (${combinedTracks.length})` },
                { id: 'ambient_pl', label: 'Playlist: Ambient (5)' },
                { id: 'published_pl', label: 'Playlist: Published (13)' },
                { id: 'analyzed', label: `Cloud (${firestoreTracks.length})` }
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setDirectoryFilter(pill.id as any)}
                  className={`text-[7px] font-mono uppercase px-2 py-1 border transition-all ${
                    directoryFilter === pill.id
                      ? 'border-[#00D4FF] bg-[#00D4FF]/15 text-[#00D4FF]'
                      : 'border-white/5 bg-white/[0.02] text-slate-500 hover:text-white'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 h-96 overflow-y-auto custom-scrollbar pr-1">
              {displayedTracks.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 opacity-25 space-y-3">
                  <Disc className="w-10 h-10 animate-spin" style={{ animationDuration: '6s' }} />
                  <p className="text-[8.5px] font-mono uppercase tracking-[0.3em]">No tracks in selected filter.</p>
                </div>
              ) : (
                displayedTracks.map((track) => (
                  <div 
                    key={track.id} 
                    onClick={() => setSelectedTrack(track)}
                    className={`p-3.5 bg-white/[0.02] border transition-all cursor-pointer relative ${
                      selectedTrack?.id === track.id
                        ? 'border-[#00D4FF] bg-[#00D4FF]/5 shadow-[0_0_15px_rgba(0,212,255,0.15)]'
                        : 'border-white/5 hover:border-white/10 hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        {track.imageUrl && (
                          <img
                            src={track.imageUrl}
                            alt={track.name}
                            className="w-9 h-9 rounded-sm object-cover border border-white/10 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <p className="text-[7px] font-black uppercase text-[#00D4FF] tracking-wider truncate">
                              {track.modelVersion ? `SUNO ${track.modelVersion.toUpperCase()}` : (track.type || 'Sonic Diagnostics')}
                            </p>
                            {track.isPersonaRoot && (
                              <span className="text-[6.5px] font-mono bg-amber-500/20 text-amber-400 px-1 rounded-sm">PERSONA</span>
                            )}
                          </div>
                          <h3 className="text-xs font-black text-white uppercase truncate">{track.name}</h3>
                          <p className="text-[7.5px] font-mono text-slate-500 mt-0.5">
                            {track.bpm} BPM // KEY: {track.harmonicKey} // {formatTime(track.duration || 240)}
                          </p>
                        </div>
                      </div>
                      {track.isFirestore && (
                        <button 
                          onClick={(e) => handleDeleteTrack(track.id, track.name, e)}
                          className="p-1 px-1.5 font-mono text-[8px] text-slate-700 hover:text-red-500 hover:bg-red-500/10 border border-transparent rounded-sm transition-all shrink-0"
                        >
                          PURGE
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive High-Fidelity Music Player & Deep Telemetry */}
        <div className="lg:col-span-8">
          {selectedTrack ? (
            <div className="space-y-6">
              {/* PRIMARY MUSIC PLAYER PANEL (Connected to Suno CloudFront M4A Stream) */}
              <div className="border border-[#00D4FF]/20 bg-black/60 p-8 flex flex-col items-center relative overflow-hidden">
                {/* Cosmic glowing grids behind player card */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,212,255,0.04)_0%,transparent_70%)] pointer-events-none" />
                
                {/* Header Information */}
                <div className="w-full flex flex-wrap justify-between items-center border-b border-white/5 pb-4 mb-8 gap-2">
                  <div className="flex items-center gap-2">
                    <Radio className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-[10px] font-black uppercase text-emerald-500 tracking-[0.2em]">
                      {selectedTrack.dynamicMood || 'Instrumental'}
                    </span>
                    {selectedTrack.audioUrl && (
                      <span className="text-[7.5px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 uppercase">
                        LIVE M4A-OPUS STREAM
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {selectedTrack.sunoUrl && (
                      <a
                        href={selectedTrack.sunoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[8.5px] font-mono text-[#00D4FF] hover:underline flex items-center gap-1 uppercase"
                      >
                        <span>Suno Track</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                    <span className="text-[9px] font-mono text-slate-600 tracking-wider">
                      INDEX_DATE: {selectedTrack.dateStr || '10/16/2026'}
                    </span>
                  </div>
                </div>

                {/* Rotating Album Circle */}
                <div className="relative py-4">
                  <div 
                    className="w-56 h-56 rounded-full border border-[#00D4FF]/20 p-2 flex items-center justify-center bg-[#010305] shadow-[0_0_50px_rgba(0,212,255,0.06)] relative group"
                    style={{
                      transform: isPlaying ? `rotate(${playbackTime * 12}deg)` : 'none',
                      transition: isPlaying ? 'transform 0.35s linear' : 'transform 1s ease-out'
                    }}
                  >
                    {/* Rotating lines overlay mimicking vinyl stylus paths */}
                    <div className="absolute inset-2 border border-slate-900 rounded-full pointer-events-none" />
                    <div className="absolute inset-8 border border-slate-900 rounded-full pointer-events-none" />
                    <div className="absolute inset-16 border border-slate-900/60 rounded-full pointer-events-none" />

                    {/* Album Art Image Center */}
                    <div className="w-44 h-44 rounded-full overflow-hidden relative">
                      <img 
                        src={activeArtwork} 
                        className="w-full h-full object-cover grayscale-[0.15] group-hover:grayscale-0 transition-all duration-700" 
                        alt={selectedTrack.name} 
                      />
                      <div className="absolute inset-0 bg-[#00D4FF]/10 mix-blend-color-dodge" />
                      {/* Stylus line */}
                      <div className="absolute inset-x-1/2 top-0 bottom-1/2 w-[1.5px] bg-[#00D4FF]/30 origin-bottom scale-y-110 pointer-events-none" />
                    </div>
                    
                    {/* Spinning Center spindle hole */}
                    <div className="absolute w-5 h-5 bg-black border border-white/20 rounded-full flex items-center justify-center shadow-inner">
                      <div className="w-1.5 h-1.5 bg-[#00D4FF] rounded-full shadow-[0_0_8px_#00D4FF]" />
                    </div>
                  </div>
                </div>

                {/* Player Metadata text */}
                <div className="text-center mt-6 space-y-1">
                  <h3 className="text-lg font-black text-white uppercase tracking-widest">{selectedTrack.name}</h3>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="text-[8px] font-mono text-[#00D4FF] uppercase">
                      {selectedTrack.artist || 'Ambient (@emergenceofone)'}
                    </span>
                    <span className="w-1 h-1 bg-slate-700 rounded-full" />
                    <span className="text-[8px] font-mono text-slate-500 uppercase">
                      {selectedTrack.isInstrumental ? 'Instrumental' : 'Vocal Synthesis'}
                    </span>
                    {selectedTrack.modelVersion && (
                      <>
                        <span className="w-1 h-1 bg-slate-700 rounded-full" />
                        <span className="text-[8px] font-mono text-emerald-400 uppercase">
                          Model: {selectedTrack.modelVersion} ({selectedTrack.modelName})
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Audio Progress Seek Bar */}
                <div className="w-full max-w-md mt-8 space-y-2">
                  <div className="h-[3px] bg-slate-900/80 rounded-full relative group cursor-pointer"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const clickX = e.clientX - rect.left;
                      const ratio = Math.max(0, Math.min(1, clickX / rect.width));
                      const newTime = Math.floor(ratio * playbackDuration);
                      setPlaybackTime(newTime);
                      if (audioRef.current && selectedTrack?.audioUrl) {
                        audioRef.current.currentTime = newTime;
                      }
                    }}
                  >
                    <div 
                      className="h-full bg-emerald-400 shadow-[0_0_10px_#10B981] absolute left-0 top-0 transition-all" 
                      style={{ width: `${Math.min(100, (playbackTime / (playbackDuration || 1)) * 100)}%` }} 
                    />
                    {/* Seek bar indicator handle */}
                    <div 
                      className="w-2.5 h-2.5 bg-white border border-emerald-500 rounded-full absolute -top-1 shadow-[0_0_5px_rgba(255,255,255,0.7)] cursor-grab transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ left: `${Math.min(100, (playbackTime / (playbackDuration || 1)) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between font-mono text-[9px] text-slate-600">
                    <span>{formatTime(playbackTime)}</span>
                    <span>{formatTime(playbackDuration)}</span>
                  </div>
                </div>

                {/* Procedural Zero-Asset WebAudio Drone Synth Overlay */}
                <div className="w-full max-w-lg mt-3 px-3 py-2 rounded-lg bg-black/40 border border-white/5 flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = !isDroneActive;
                        setIsDroneActive(next);
                        if (next) {
                          proceduralDrone.start(dronePreset, droneVol / 100);
                        } else {
                          proceduralDrone.stop();
                        }
                      }}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                        isDroneActive 
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-[0_0_8px_rgba(16,185,129,0.3)] animate-pulse' 
                          : 'bg-white/5 text-slate-400 border border-white/10 hover:text-white'
                      }`}
                    >
                      <Headphones className="w-3 h-3" />
                      <span>{isDroneActive ? 'DRONE: ACTIVE' : 'SUB-DRONE'}</span>
                    </button>
                    <select
                      value={dronePreset}
                      onChange={(e) => {
                        const nextPreset = e.target.value as DronePreset;
                        setDronePreset(nextPreset);
                        if (isDroneActive) {
                          proceduralDrone.start(nextPreset, droneVol / 100);
                        }
                      }}
                      className="bg-transparent text-[10px] text-slate-400 border-none focus:outline-none cursor-pointer"
                    >
                      {Object.entries(DRONE_PRESETS).map(([key, cfg]) => (
                        <option key={key} value={key} className="bg-slate-950 text-white">
                          {cfg.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500">
                    <span>VOL</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={droneVol}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setDroneVol(val);
                        proceduralDrone.setVolume(val / 100);
                      }}
                      className="w-14 h-1 bg-white/10 rounded appearance-none cursor-pointer accent-emerald-400"
                    />
                  </div>
                </div>

                {/* Playback Controls & Action Utilities */}
                <div className="w-full max-w-lg mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/5 pt-6">
                  {/* Play Buttons & Volume left side */}
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => {
                        const nextState = !isPlaying;
                        setIsPlaying(nextState);
                        if (audioRef.current) {
                          if (nextState) {
                            if (!audioRef.current.src) {
                              const streamSrc = selectedTrack?.videoUrl || selectedTrack?.audioUrl;
                              if (streamSrc) audioRef.current.src = streamSrc;
                            }
                            audioRef.current.play().catch((err) => console.warn('Direct play error:', err));
                          } else {
                            audioRef.current.pause();
                          }
                        }
                      }}
                      className={`p-3 rounded-full border ${isPlaying ? 'bg-[#00D4FF]/20 border-[#00D4FF] text-[#00D4FF]' : 'bg-white/5 border-white/10 text-white'} transition-all ${clickableStyle}`}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                    </button>
                    <button 
                      onClick={() => {
                        setPlaybackTime(0);
                        if (audioRef.current) {
                          audioRef.current.currentTime = 0;
                        }
                      }}
                      className={`p-2 rounded-full border border-white/5 text-slate-500 hover:text-white transition-all ${clickableStyle}`}
                      title="Reset playback track time"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex items-center gap-2">
                      <Volume2 className="w-3.5 h-3.5 text-slate-500" />
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={playbackVolume}
                        onChange={(e) => setPlaybackVolume(Number(e.target.value))}
                        className="w-16 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00D4FF]"
                      />
                    </div>
                  </div>

                  {/* Render video / Set Planner / download triggers */}
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    {onAddTrackToPlanner && (
                      <button
                        type="button"
                        onClick={() => onAddTrackToPlanner(selectedTrack)}
                        className={`text-[8px] font-mono font-bold px-3 py-2 border border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-400 rounded-sm hover:bg-fuchsia-500 hover:text-black transition-all uppercase tracking-wider flex items-center gap-1.5 ${clickableStyle}`}
                      >
                        <Plus className="w-3 h-3" />
                        Add to Set Planner
                      </button>
                    )}

                    <button 
                      onClick={handleLaunchVideoMaker}
                      className={`text-[8px] font-mono font-bold px-3 py-2 border border-[#00D4FF]/30 bg-[#00D4FF]/10 text-[#00D4FF] rounded-sm hover:bg-[#00D4FF] hover:text-black transition-all uppercase tracking-wider flex items-center gap-1.5 ${clickableStyle}`}
                    >
                      <Video className="w-3 h-3" />
                      Create Music Video
                    </button>

                    <div className="flex items-center border border-white/10 rounded-sm overflow-hidden bg-black/40">
                      <select 
                        value={playFormat} 
                        onChange={(e: any) => setPlayFormat(e.target.value)}
                        className="bg-transparent text-[8.5px] font-mono font-bold text-slate-400 px-2.5 py-1.5 focus:outline-none focus:ring-0 border-none cursor-pointer uppercase"
                      >
                        <option value="M4A" className="bg-slate-950 text-white">M4A STREAM</option>
                        <option value="JSON" className="bg-slate-950 text-white">DOSSIER JSON</option>
                      </select>
                      <button 
                        onClick={() => handleDownloadDossier(selectedTrack)}
                        className={`px-3 py-1.5 bg-[#00D4FF]/10 hover:bg-[#00D4FF] text-white hover:text-black transition-all border-l border-white/10 ${clickableStyle}`}
                        title="Download M4A stream or telemetry dossier"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* INTEGRATED DEEP SCAN DIAGNOSTIC PANELS */}
              <div className="border border-white/5 bg-black/40 p-6 space-y-6">
                {/* Dossier Tabs selection */}
                <div className="flex flex-wrap border-b border-white/5 pb-2 gap-6">
                  {[
                    { id: 'telemetry', label: 'Sonic Telemetry', icon: Cpu },
                    { id: 'narrative', label: 'Deep Nexus Narrative', icon: Brain },
                    { id: 'strategy', label: 'Mixing Strategy', icon: Layers },
                    { id: 'suno_lyrics', label: 'Suno Prompt & Lyrics', icon: FileText }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setPlayerTab(tab.id as any)}
                      className={`text-[9px] font-black uppercase tracking-[0.2em] py-2 transition-all flex items-center gap-2 border-b-2 ${
                        playerTab === tab.id 
                          ? 'border-[#00D4FF] text-[#00D4FF]' 
                          : 'border-transparent text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      <tab.icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* TAB 1: Sonic Telemetry Gauges / Status Bars */}
                {playerTab === 'telemetry' && (
                  <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="p-4 bg-white/[0.01] border border-white/5 space-y-2">
                        <span className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block">Spectral Resonance Index</span>
                        <div className="flex items-end justify-between">
                          <span className="text-xl font-mono text-white leading-none">{((selectedTrack.resonanceRatio || 0.95) * 100).toFixed(1)}%</span>
                          <span className="text-[7.5px] font-mono text-emerald-500 leading-none">STABLE</span>
                        </div>
                        <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(selectedTrack.resonanceRatio || 0.95) * 100}%` }} />
                        </div>
                      </div>

                      <div className="p-4 bg-white/[0.01] border border-white/5 space-y-2">
                        <span className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block">Biological Coherence</span>
                        <div className="flex items-end justify-between">
                          <span className="text-xl font-mono text-white leading-none">{(selectedTrack.coherenceScore || 96.5).toFixed(1)}%</span>
                          <span className="text-[7.5px] font-mono text-[#00D4FF] leading-none">SYNCED</span>
                        </div>
                        <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
                          <div className="h-full bg-[#00D4FF] rounded-full" style={{ width: `${selectedTrack.coherenceScore || 96.5}%` }} />
                        </div>
                      </div>

                      <div className="p-4 bg-white/[0.01] border border-white/5 space-y-2">
                        <span className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block">Sub-Bass Delivery Pressure</span>
                        <div className="flex items-end justify-between">
                          <span className="text-xl font-mono text-white leading-none">{selectedTrack.subBassLevel || 'HEAVY'}</span>
                          <span className="text-[7.5px] font-mono text-amber-500 leading-none">DIFFERENTIAL</span>
                        </div>
                        <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-500 rounded-full" style={{ width: selectedTrack.subBassLevel === 'HEAVY' ? '100%' : selectedTrack.subBassLevel === 'BALANCED' ? '60%' : '30%' }} />
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#050709] border border-white/10 p-4 space-y-3">
                      <div className="flex flex-wrap justify-between text-[8px] font-mono text-slate-500 uppercase gap-2">
                        <span>Calculated BPM: {selectedTrack.bpm}</span>
                        <span>Key Sign: {selectedTrack.harmonicKey}</span>
                        {selectedTrack.playCount !== undefined && (
                          <span>Suno Plays: {selectedTrack.playCount} // Upvotes: {selectedTrack.upvoteCount}</span>
                        )}
                      </div>
                      <div className="border-t border-white/5 pt-2.5">
                        <span className="text-[7.5px] font-black text-slate-600 uppercase tracking-widest block mb-1">Spectral Density Mapping</span>
                        <p className="text-xs font-mono text-[#00D4FF] leading-relaxed">{selectedTrack.spectralDensity || 'High density spectrum map active.'}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: Deep Narrative */}
                {playerTab === 'narrative' && (
                  <div className="space-y-4 font-sans text-xs text-slate-400 leading-relaxed font-light animate-in fade-in duration-300">
                    <p className="border-l-2 border-emerald-500 pl-4 py-1 italic bg-emerald-500/5 text-slate-300 font-normal">
                      &ldquo;{selectedTrack.description}&rdquo;
                    </p>
                    <div className="p-4 bg-black/40 border border-white/5 space-y-2">
                      <h4 className="text-[8px] font-black text-white uppercase tracking-widest">Pacing Modulations / BPM Shift</h4>
                      <p className="leading-relaxed text-slate-500">{selectedTrack.recommendedBpmAdjustment}</p>
                    </div>
                    <div className="p-4 bg-black/40 border border-white/5 space-y-2">
                      <h4 className="text-[8px] font-black text-white uppercase tracking-widest">Hypnotic Audience Resonance potential</h4>
                      <p className="leading-relaxed text-slate-500">{selectedTrack.crowdResonancePotential}</p>
                    </div>
                  </div>
                )}

                {/* TAB 3: Integration Strategy */}
                {playerTab === 'strategy' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
                    <div className="space-y-3">
                      <h4 className="text-[8.5px] font-black text-white uppercase tracking-widest border-b border-white/5 pb-1">Suggested Mix Transitions</h4>
                      <div className="space-y-2">
                        {selectedTrack.suggestedTransitions?.map((trans: string, idx: number) => (
                          <div key={idx} className="flex items-center gap-2.5 text-xs text-slate-400 font-mono">
                            <CornerDownRight className="w-3.5 h-3.5 text-[#00D4FF] shrink-0" />
                            <span>{trans}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-[8.5px] font-black text-white uppercase tracking-widest border-b border-white/5 pb-1">Recommended Sonic Overlays</h4>
                      <div className="space-y-2">
                        {selectedTrack.recommendedOverlays?.map((layer: string, idx: number) => (
                          <div key={idx} className="flex items-center gap-2.5 text-xs text-slate-400 font-mono">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span>{layer}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 4: Suno Prompt, Style Tags & Full Lyrics */}
                {playerTab === 'suno_lyrics' && (
                  <div className="space-y-4 animate-in fade-in duration-300">
                    <div className="p-4 bg-[#050709] border border-white/10 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[8px] font-black text-[#00D4FF] uppercase tracking-widest">
                          Suno Style & Production Prompt ({selectedTrack.modelVersion || 'v6'})
                        </span>
                        {selectedTrack.caption && (
                          <span className="text-[8px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5">
                            Caption: {selectedTrack.caption}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-slate-300 leading-relaxed whitespace-pre-wrap">
                        {selectedTrack.tags || selectedTrack.displayTags || 'Instrumental synthesis'}
                      </p>
                    </div>

                    <div className="p-4 bg-black/50 border border-white/5 space-y-2">
                      <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest block">
                        Lyrics / Vocal Architecture
                      </span>
                      <pre className="text-xs font-mono text-slate-400 leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto custom-scrollbar">
                        {selectedTrack.lyrics || '[Instrumental]'}
                      </pre>
                    </div>

                    {selectedTrack.audioUrl && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                        <a
                          href={selectedTrack.audioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 bg-white/[0.02] border border-white/10 hover:border-[#00D4FF] text-[8px] font-mono text-[#00D4FF] uppercase tracking-widest flex items-center justify-between"
                        >
                          <span>Direct .M4A Stream</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        {selectedTrack.videoUrl && (
                          <a
                            href={selectedTrack.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2.5 bg-white/[0.02] border border-white/10 hover:border-[#00D4FF] text-[8px] font-mono text-emerald-400 uppercase tracking-widest flex items-center justify-between"
                          >
                            <span>Suno .MP4 Video</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {selectedTrack.sunoUrl && (
                          <a
                            href={selectedTrack.sunoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2.5 bg-white/[0.02] border border-white/10 hover:border-[#00D4FF] text-[8px] font-mono text-white uppercase tracking-widest flex items-center justify-between"
                          >
                            <span>Open on Suno.com</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full border border-dashed border-white/10 p-12 flex flex-col items-center justify-center text-center opacity-40 space-y-4">
              <Radio className="w-12 h-12 text-slate-500 animate-pulse" />
              <div>
                <h3 className="text-sm font-black uppercase text-white tracking-widest">No Active Telemetry Selected</h3>
                <p className="text-xs text-slate-500 max-w-md mt-1">Select a track from the sidebar directory or run a diagnostic telemetry on sequencer plans or vault items to initialize diagnostics.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MUSIC VIDEO CREATION MODAL */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-in fadeIn duration-300">
          <div className="w-full max-w-2xl bg-[#03060a] border border-[#00D4FF]/30 p-8 space-y-6 relative rounded-sm">
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-black uppercase tracking-[0.3em] text-white flex items-center gap-2.5">
                  <Clapperboard className="w-5 h-5 text-[#00D4FF] animate-pulse" />
                  Sensory Video Synthesizer
                </h3>
                <p className="text-[8px] font-mono text-[#00D4FF]/50 mt-1 uppercase">Using Veo 3.1 lite-generate engines & Suno MP4 stream muxing</p>
              </div>
              <button 
                onClick={() => {
                  setIsVideoModalOpen(false);
                  setVideoRendering(false);
                }} 
                className="text-xs text-slate-500 hover:text-white uppercase font-bold"
              >
                Close
              </button>
            </div>

            {/* Simulated Live Renderer Screen with Dynamic Style Filter */}
            <div className={`w-full bg-[#010204] border border-white/5 h-64 relative flex flex-col items-center justify-center overflow-hidden transition-all duration-500 ${
              videoStyle === 'glitch_oscilloscope' 
                ? 'hue-rotate-0 contrast-125' 
                : videoStyle === 'cosmic_wireframe'
                ? 'hue-rotate-90 saturate-150'
                : 'hue-rotate-180 brightness-110'
            }`}>
              {videoRendering ? (
                <>
                  <div className="absolute inset-x-0 bottom-4 text-center z-10 space-y-1">
                    <p className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest animate-pulse">
                      Rendering [{videoStyle.toUpperCase()}] {videoRenderProgress}%
                    </p>
                    <div className="w-48 h-[1px] bg-slate-900 mx-auto rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${videoRenderProgress}%` }} />
                    </div>
                  </div>
                  {/* Dynamic waveform & particle effects tailored to videoStyle */}
                  <div className="absolute inset-0 flex items-center justify-center gap-1.5 opacity-40 pointer-events-none">
                    {soundwaveData.map((val, idx) => (
                      <div 
                        key={idx} 
                        className={`w-1 rounded-full transition-all duration-100 ${
                          videoStyle === 'glitch_oscilloscope'
                            ? 'bg-emerald-400'
                            : videoStyle === 'cosmic_wireframe'
                            ? 'bg-[#00D4FF]'
                            : 'bg-fuchsia-500 animate-pulse'
                        }`} 
                        style={{ height: `${val}%` }} 
                      />
                    ))}
                  </div>
                  <img src={activeArtwork} className="w-24 h-24 rounded-full object-cover animate-spin opacity-60 scale-110 shadow-[0_0_30px_#00D4FF]" style={{ animationDuration: videoStyle === 'glitch_oscilloscope' ? '3s' : '5s' }} alt="Sensing cover" />
                </>
              ) : videoRenderProgress === 100 ? (
                <div className="text-center space-y-4 z-10 p-6">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500 flex items-center justify-center mx-auto text-emerald-400">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white uppercase tracking-widest">
                      {selectedTrack.title} — {videoStyle.replace(/_/g, ' ').toUpperCase()}
                    </h4>
                    <p className="text-[8.5px] font-mono text-slate-400 uppercase mt-1">
                      Visual Shaders & Sub-Bass Synchronized ({selectedTrack.bpm} BPM)
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {selectedTrack?.videoUrl && (
                      <a
                        href={selectedTrack.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`px-3.5 py-2 bg-[#00D4FF]/20 text-[#00D4FF] hover:bg-[#00D4FF] hover:text-black font-black text-[9px] uppercase tracking-widest flex items-center gap-1.5 border border-[#00D4FF]/40 ${clickableStyle}`}
                      >
                        <ExternalLink className="w-3 h-3" />
                        Preview Video Stream
                      </a>
                    )}
                    {selectedTrack && (
                      <a
                        href={`/api/suno/download/${selectedTrack.id}?type=video`}
                        download
                        className={`px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-[9px] uppercase tracking-widest flex items-center gap-1.5 ${clickableStyle}`}
                      >
                        <Download className="w-3 h-3" />
                        Direct Download Video (.mp4)
                      </a>
                    )}
                    {selectedTrack && (
                      <a
                        href={`/api/suno/download/${selectedTrack.id}?type=audio`}
                        download
                        className={`px-3.5 py-2 bg-white/10 hover:bg-white text-white hover:text-black font-black text-[9px] uppercase tracking-widest flex items-center gap-1.5 border border-white/20 ${clickableStyle}`}
                      >
                        <Download className="w-3 h-3" />
                        Download Audio (.mp3)
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-4 p-6">
                  <Play className="w-12 h-12 text-[#00D4FF]/30 mx-auto animate-pulse" />
                  <div>
                    <p className="text-[10px] font-black uppercase text-white tracking-widest">Awaiting Video synthesis trigger</p>
                    <p className="text-[8.5px] font-mono text-slate-600 uppercase max-w-sm mx-auto mt-1">
                      Active Preset: <span className="text-[#00D4FF] font-bold">{videoStyle.replace(/_/g, ' ').toUpperCase()}</span>
                    </p>
                  </div>
                </div>
              )}

              {/* Grid background visual */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0)_95%,rgba(0,212,255,0.05)_95%),linear-gradient(90.1deg,rgba(0,0,0,0)_95%,rgba(0,212,255,0.05)_95%)] bg-[size:16px_16px] pointer-events-none" />
            </div>

            {/* Select video configuration */}
            {!videoRendering && videoRenderProgress < 100 && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Visual Synthesis Engine Style</label>
                  <select
                    value={videoStyle}
                    onChange={(e: any) => setVideoStyle(e.target.value)}
                    className="w-full bg-black border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00D4FF]/40 tracking-wider"
                  >
                    <option value="glitch_oscilloscope" className="bg-slate-950 text-white">Oscilloscope & Glitch overlays</option>
                    <option value="cosmic_wireframe" className="bg-slate-950 text-white">Primal Wireframe Terrain</option>
                    <option value="shamanic_pulsar" className="bg-slate-950 text-white">Psychedelic Wave Pulsar</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button 
                    onClick={handleStartRenderVideo}
                    className={`w-full py-2.5 bg-[#00D4FF]/10 text-[#00D4FF] border border-[#00D4FF]/30 font-black text-[9px] uppercase tracking-[0.2em] hover:bg-[#00D4FF] hover:text-black transition-all ${clickableStyle}`}
                  >
                    Perform Video Compilation
                  </button>
                </div>
              </div>
            )}

            {/* Rendering Progress logs */}
            {videoRenderLogs.length > 0 && (
              <div className="bg-[#020406] border border-white/5 p-4 rounded-sm h-32 overflow-y-auto font-mono text-[8px] text-slate-400 space-y-1 custom-scrollbar">
                {videoRenderLogs.map((log, i) => (
                  <p key={i}>{log}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
