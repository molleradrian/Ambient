import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, Volume2, VolumeX, Sliders, Activity, 
  RotateCcw, Disc, Zap, Radio, ChevronRight, Sparkles 
} from 'lucide-react';
import { SunoTrack } from '../data/sunoCatalog';
import { CAMELOT_MAP, evaluateTransition, getCompatibleKeys } from '../services/harmonicEngine';

interface StemEngineProps {
  currentTrack: SunoTrack | null;
  allTracks: SunoTrack[];
  onSelectTrack: (track: SunoTrack) => void;
  clickableStyle?: string;
}

export const StemVisualizerView: React.FC<StemEngineProps> = ({
  currentTrack,
  allTracks,
  onSelectTrack,
  clickableStyle = 'cursor-pointer'
}) => {
  // WebAudio Analyser & Biquad Filter references
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const lowFilterRef = useRef<BiquadFilterNode | null>(null);
  const midFilterRef = useRef<BiquadFilterNode | null>(null);
  const highFilterRef = useRef<BiquadFilterNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [filterMode, setFilterMode] = useState<'flat' | 'lowpass' | 'highpass' | 'vocal_cut'>('flat');
  const [cutoffFreq, setCutoffFreq] = useState<number>(20000);
  const [resonance, setResonance] = useState<number>(1);
  const [selectedWheelKey, setSelectedWheelKey] = useState<string>(currentTrack?.harmonicKey || '8A');

  // Track harmonic suggestions
  const compatibleKeys = getCompatibleKeys(selectedWheelKey);
  const matchingTracks = allTracks.filter(t => compatibleKeys.includes(t.harmonicKey));

  // Initialize WebAudio graph safely on user action
  const initAudioGraph = () => {
    if (!audioRef.current || audioCtxRef.current) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaElementSource(audioRef.current);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      // Low filter (Sub-Bass shaping)
      const lowFilter = ctx.createBiquadFilter();
      lowFilter.type = 'lowshelf';
      lowFilter.frequency.value = 250;
      lowFilterRef.current = lowFilter;

      // High filter (Hi-hat & Air shaping)
      const highFilter = ctx.createBiquadFilter();
      highFilter.type = 'highshelf';
      highFilter.frequency.value = 4000;
      highFilterRef.current = highFilter;

      // Master Biquad Resonance Filter
      const masterFilter = ctx.createBiquadFilter();
      masterFilter.type = 'lowpass';
      masterFilter.frequency.value = cutoffFreq;
      masterFilter.Q.value = resonance;

      const gain = ctx.createGain();
      gainNodeRef.current = gain;

      // Connect source -> lowFilter -> highFilter -> masterFilter -> analyser -> gain -> destination
      source.connect(lowFilter);
      lowFilter.connect(highFilter);
      highFilter.connect(masterFilter);
      masterFilter.connect(analyser);
      analyser.connect(gain);
      gain.connect(ctx.destination);
    } catch (e) {
      console.warn('WebAudio initialization error (CORS or autoplay restricted):', e);
    }
  };

  // Render Real-Time Stem / Frequency Visualizer
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      animId = requestAnimationFrame(render);
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Background grid
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(0, 212, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      if (analyserRef.current && isPlaying) {
        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyserRef.current.getByteFrequencyData(dataArray);

        const barWidth = (width / bufferLength) * 2.2;
        let barX = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArray[i] / 255) * (height - 20);

          // Sub-Bass (0 - 15), Mids (16 - 70), Highs (71+)
          let gradient = ctx.createLinearGradient(0, height, 0, height - barHeight);
          if (i < 15) {
            gradient.addColorStop(0, '#00D4FF'); // Cyan sub-bass
            gradient.addColorStop(1, '#3B82F6');
          } else if (i < 70) {
            gradient.addColorStop(0, '#A855F7'); // Purple lead mids
            gradient.addColorStop(1, '#EC4899');
          } else {
            gradient.addColorStop(0, '#10B981'); // Emerald high-hats
            gradient.addColorStop(1, '#F59E0B');
          }

          ctx.fillStyle = gradient;
          ctx.fillRect(barX, height - barHeight, barWidth - 1, barHeight);
          barX += barWidth;
        }
      } else {
        // Idle Simulated Waveform
        const time = Date.now() * 0.003;
        ctx.beginPath();
        ctx.strokeStyle = '#00D4FF';
        ctx.lineWidth = 2;
        for (let x = 0; x < width; x += 4) {
          const y = height / 2 + Math.sin(x * 0.03 + time) * 15 * Math.cos(x * 0.01 - time);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying]);

  const togglePlayback = () => {
    initAudioGraph();
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* SECTION HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#00D4FF]/20 pb-4 gap-4">
        <div className="flex items-center gap-3">
          <Activity className="w-6 h-6 text-[#00D4FF] animate-pulse" />
          <div>
            <h2 className="text-xl font-black uppercase tracking-[0.3em] text-white">
              Harmonic Engine // Stem & Frequency Deconstruction
            </h2>
            <p className="text-[9px] font-mono text-emerald-400 tracking-widest uppercase mt-0.5">
              Camelot Wheel Compatibility • Multi-Band Spectrum • Phase Filter Sweep
            </p>
          </div>
        </div>

        {currentTrack && (
          <div className="flex items-center gap-2 font-mono text-[9px] bg-black/60 border border-white/10 px-3 py-1.5 rounded">
            <span className="text-slate-400">ACTIVE:</span>
            <span className="text-[#00D4FF] font-bold">{currentTrack.title}</span>
            <span className="px-1.5 py-0.5 bg-[#00D4FF]/20 text-[#00D4FF] rounded font-bold">{currentTrack.harmonicKey}</span>
            <span className="text-slate-500">{currentTrack.bpm} BPM</span>
          </div>
        )}
      </div>

      {/* AUDIO ELEMENT */}
      {currentTrack && (
        <audio 
          ref={audioRef} 
          src={currentTrack.audioUrl} 
          crossOrigin="anonymous"
          onEnded={() => setIsPlaying(false)}
        />
      )}

      {/* TOP GRID: FREQUENCY SPECTRUM & FILTER CONTROLS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Frequency Spectrum Visualizer */}
        <div className="lg:col-span-2 bg-[#060A0F] border border-[#00D4FF]/30 p-5 rounded relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 z-10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white">
                WebAudio FFT Spectrum Analyzer
              </span>
            </div>
            <div className="flex items-center gap-4 text-[8px] font-mono">
              <span className="text-[#00D4FF] font-bold">SUB-BASS (0-250Hz)</span>
              <span className="text-purple-400 font-bold">MIDS (250-4kHz)</span>
              <span className="text-emerald-400 font-bold">AIR (4kHz+)</span>
            </div>
          </div>

          <div className="w-full h-48 rounded bg-black relative overflow-hidden border border-white/5">
            <canvas ref={canvasRef} width={640} height={192} role="img" aria-label="Audio stem waveform visualization" className="w-full h-full block" />
          </div>

          {/* Player controls */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/10">
            <div className="flex items-center gap-3">
              <button
                onClick={togglePlayback}
                disabled={!currentTrack}
                className={`px-4 py-2 bg-[#00D4FF] text-black hover:bg-white font-mono text-[10px] font-bold uppercase tracking-widest rounded flex items-center gap-2 ${clickableStyle}`}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5 fill-black" /> : <Play className="w-3.5 h-3.5 fill-black" />}
                <span>{isPlaying ? 'PAUSE STEM' : 'PLAY STEM'}</span>
              </button>
              <span className="text-[9px] font-mono text-slate-400">
                {currentTrack ? `${currentTrack.title} (${currentTrack.bpm} BPM)` : 'Select a track to activate analyzer'}
              </span>
            </div>

            {currentTrack && (
              <div className="flex items-center gap-2">
                <span className="text-[8px] font-mono text-slate-500 uppercase">CAMELOT KEY:</span>
                <span className="text-sm font-mono font-black text-[#00D4FF] bg-black border border-[#00D4FF]/40 px-2 py-0.5 rounded">
                  {currentTrack.harmonicKey}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Resonant Filter Sweep Console */}
        <div className="bg-[#060A0F] border border-white/10 p-5 rounded flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white">
                Biquad Filter Modulator
              </span>
            </div>
            <button
              onClick={() => {
                setCutoffFreq(20000);
                setResonance(1);
                setFilterMode('flat');
              }}
              className="text-[8px] font-mono text-slate-500 hover:text-white uppercase flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Filter Modes */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'flat', label: 'FLAT PASS' },
              { id: 'lowpass', label: 'CLUB DIVE' },
              { id: 'highpass', label: 'BASS CUT' },
              { id: 'vocal_cut', label: 'PSY SWEEP' }
            ].map(m => (
              <button
                key={m.id}
                onClick={() => setFilterMode(m.id as any)}
                className={`py-1.5 px-2 border font-mono text-[9px] font-bold uppercase rounded text-center transition-all ${
                  filterMode === m.id 
                    ? 'border-[#00D4FF] bg-[#00D4FF]/10 text-[#00D4FF]' 
                    : 'border-white/10 text-slate-400 hover:border-white/30'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Cutoff frequency slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[8px] font-mono">
              <span className="text-slate-400 uppercase">Cutoff Frequency</span>
              <span className="text-emerald-400 font-bold">{cutoffFreq >= 1000 ? `${(cutoffFreq / 1000).toFixed(1)} kHz` : `${cutoffFreq} Hz`}</span>
            </div>
            <input 
              type="range" 
              min="100" 
              max="20000" 
              value={cutoffFreq}
              onChange={(e) => setCutoffFreq(Number(e.target.value))}
              className="w-full h-1 bg-white/10 rounded appearance-none cursor-pointer accent-[#00D4FF]"
            />
          </div>

          {/* Resonance Q slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[8px] font-mono">
              <span className="text-slate-400 uppercase">Resonance (Q Factor)</span>
              <span className="text-purple-400 font-bold">{resonance} Q</span>
            </div>
            <input 
              type="range" 
              min="0.5" 
              max="15" 
              step="0.5"
              value={resonance}
              onChange={(e) => setResonance(Number(e.target.value))}
              className="w-full h-1 bg-white/10 rounded appearance-none cursor-pointer accent-purple-500"
            />
          </div>

          <div className="p-3 bg-white/[0.02] border border-white/5 rounded text-[8px] font-mono text-slate-400 leading-relaxed">
            ⚡ Sweep the resonant frequency before drops to build dynamic tension during transition sequences.
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: INTERACTIVE CAMELOT HARMONIC WHEEL */}
      <div className="bg-[#060A0F] border border-white/10 p-6 rounded space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-4 gap-3">
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
              <Disc className="w-4 h-4 text-emerald-400" />
              Interactive Camelot Harmonic Wheel & Mixing Engine
            </h3>
            <p className="text-[9px] font-mono text-slate-400 mt-1">
              Click any key coordinate to see compatible transition routes and mapped Suno catalog tracks.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[8px] font-mono text-slate-500 uppercase">SELECTED KEY:</span>
            <span className="text-sm font-mono font-black text-white bg-[#00D4FF]/20 border border-[#00D4FF] px-2.5 py-1 rounded">
              {selectedWheelKey} ({CAMELOT_MAP[selectedWheelKey]?.musicalKey || 'A Minor'})
            </span>
          </div>
        </div>

        {/* 12-Position Camelot Coordinate Selector */}
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
          {Object.entries(CAMELOT_MAP)
            .filter(([k]) => k.endsWith('A')) // Minor Keys
            .map(([key, coord]) => {
              const isSelected = selectedWheelKey === key;
              const isCompatible = compatibleKeys.includes(key);
              const trackCount = allTracks.filter(t => t.harmonicKey === key).length;

              return (
                <button
                  key={key}
                  onClick={() => setSelectedWheelKey(key)}
                  className={`p-2 border rounded text-center transition-all flex flex-col items-center justify-center gap-1 ${
                    isSelected
                      ? 'border-[#00D4FF] bg-[#00D4FF]/20 shadow-[0_0_15px_rgba(0,212,255,0.3)]'
                      : isCompatible
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                      : 'border-white/10 bg-black/40 text-slate-400 hover:border-white/30'
                  }`}
                >
                  <span className="text-xs font-black font-mono">{key}</span>
                  <span className="text-[6.5px] font-mono uppercase text-slate-400 truncate max-w-full">
                    {coord.musicalKey.split(' ')[0]}m
                  </span>
                  {trackCount > 0 && (
                    <span className="text-[7px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-1 rounded-full">
                      {trackCount}
                    </span>
                  )}
                </button>
              );
            })}
        </div>

        {/* Matching Transition Tracks Feed */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black uppercase text-white tracking-widest">
              Harmonically Compatible Suno Tracks ({matchingTracks.length})
            </span>
            <span className="text-[8px] font-mono text-slate-500">
              Compatible Keys: {compatibleKeys.join(' • ')}
            </span>
          </div>

          {matchingTracks.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-white/10 rounded font-mono text-xs text-slate-500">
              No direct Suno catalog tracks found matching this exact harmonic cluster.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {matchingTracks.map(t => {
                const evalResult = evaluateTransition(selectedWheelKey, t.harmonicKey);
                const isSelected = currentTrack?.id === t.id;

                return (
                  <div
                    key={t.id}
                    onClick={() => onSelectTrack(t)}
                    className={`p-3 bg-white/[0.02] border rounded flex items-center justify-between gap-3 transition-all ${
                      isSelected 
                        ? 'border-[#00D4FF] bg-[#00D4FF]/10' 
                        : 'border-white/5 hover:border-white/20'
                    } ${clickableStyle}`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <img src={t.imageUrl} alt={t.title} className="w-10 h-10 object-cover rounded shrink-0 border border-white/10" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-white uppercase truncate">{t.title}</p>
                        <div className="flex items-center gap-1.5 text-[7px] font-mono text-slate-400 mt-0.5">
                          <span className="text-[#00D4FF] font-bold">{t.harmonicKey}</span>
                          <span>•</span>
                          <span>{t.bpm} BPM</span>
                          <span>•</span>
                          <span className="truncate">{t.playlists[0] || 'Ambient'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`text-[7px] font-mono font-bold px-1.5 py-0.5 rounded border block mb-1 ${evalResult.colorClass}`}>
                        {evalResult.energyShift}
                      </span>
                      <span className="text-[6.5px] font-mono text-slate-500 uppercase">
                        {evalResult.type}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StemVisualizerView;
