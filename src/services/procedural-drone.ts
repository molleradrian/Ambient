/**
 * Procedural WebAudio Drone Engine for Ambient (Port 3012)
 * Synthesizes zero-asset binaural sub-drones, pink noise atmospheric floor,
 * and resonant harmonic overtones for relaxation and focus.
 */

export type DronePreset = 'chronos_binaural' | 'deep_space' | 'emerald_labyrinth' | 'zen_theta';

export interface DronePresetConfig {
  name: string;
  baseFreq: number;
  binauralDelta: number;
  filterCutoff: number;
  harmonics: number[];
  noiseAmount: number;
}

export const DRONE_PRESETS: Record<DronePreset, DronePresetConfig> = {
  chronos_binaural: {
    name: 'Chronos Binaural (55 Hz / Alpha)',
    baseFreq: 55,
    binauralDelta: 0.5,
    filterCutoff: 380,
    harmonics: [110, 165],
    noiseAmount: 0.04
  },
  deep_space: {
    name: 'Deep Space Sub (40 Hz / Delta)',
    baseFreq: 40,
    binauralDelta: 0.2,
    filterCutoff: 220,
    harmonics: [80, 120],
    noiseAmount: 0.06
  },
  emerald_labyrinth: {
    name: 'Emerald Labyrinth (65.4 Hz / C2)',
    baseFreq: 65.4,
    binauralDelta: 0.4,
    filterCutoff: 440,
    harmonics: [130.8, 196.2, 261.6],
    noiseAmount: 0.03
  },
  zen_theta: {
    name: 'Zen Theta Flow (108 Hz / Theta)',
    baseFreq: 108,
    binauralDelta: 0.6,
    filterCutoff: 520,
    harmonics: [216, 324],
    noiseAmount: 0.02
  }
};

export class ProceduralDroneEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private oscLeft: OscillatorNode | null = null;
  private oscRight: OscillatorNode | null = null;
  private panLeft: StereoPannerNode | null = null;
  private panRight: StereoPannerNode | null = null;
  private harmonicOscs: OscillatorNode[] = [];
  private noiseNode: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private isPlaying = false;
  private currentPreset: DronePreset = 'chronos_binaural';
  private currentVolume = 0.4;

  public init(): void {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioContextClass();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(400, this.ctx.currentTime);
    this.filter.Q.setValueAtTime(2.5, this.ctx.currentTime);
    this.filter.connect(this.masterGain);
  }

  public start(presetKey: DronePreset = 'chronos_binaural', volume = 0.4): void {
    this.init();
    if (!this.ctx || !this.masterGain || !this.filter) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.isPlaying) {
      this.stop();
    }

    this.currentPreset = presetKey;
    this.currentVolume = volume;
    const cfg = DRONE_PRESETS[presetKey];

    // Filter frequency
    this.filter.frequency.setValueAtTime(cfg.filterCutoff, this.ctx.currentTime);

    // Left Binaural Channel
    this.oscLeft = this.ctx.createOscillator();
    this.oscLeft.type = 'sawtooth';
    this.oscLeft.frequency.setValueAtTime(cfg.baseFreq, this.ctx.currentTime);

    this.panLeft = this.ctx.createStereoPanner();
    this.panLeft.pan.setValueAtTime(-0.8, this.ctx.currentTime);

    const gainLeft = this.ctx.createGain();
    gainLeft.gain.setValueAtTime(0.3, this.ctx.currentTime);

    this.oscLeft.connect(gainLeft);
    gainLeft.connect(this.panLeft);
    this.panLeft.connect(this.filter);

    // Right Binaural Channel (frequency + binauralDelta)
    this.oscRight = this.ctx.createOscillator();
    this.oscRight.type = 'sine';
    this.oscRight.frequency.setValueAtTime(cfg.baseFreq + cfg.binauralDelta, this.ctx.currentTime);

    this.panRight = this.ctx.createStereoPanner();
    this.panRight.pan.setValueAtTime(0.8, this.ctx.currentTime);

    const gainRight = this.ctx.createGain();
    gainRight.gain.setValueAtTime(0.3, this.ctx.currentTime);

    this.oscRight.connect(gainRight);
    gainRight.connect(this.panRight);
    this.panRight.connect(this.filter);

    this.oscLeft.start();
    this.oscRight.start();

    // Harmonics
    this.harmonicOscs = [];
    cfg.harmonics.forEach((hFreq, i) => {
      if (!this.ctx || !this.filter) return;
      const hOsc = this.ctx.createOscillator();
      hOsc.type = 'sine';
      hOsc.frequency.setValueAtTime(hFreq, this.ctx.currentTime);

      const hGain = this.ctx.createGain();
      hGain.gain.setValueAtTime(0.12 / (i + 1), this.ctx.currentTime);

      hOsc.connect(hGain);
      hGain.connect(this.filter);
      hOsc.start();
      this.harmonicOscs.push(hOsc);
    });

    // Pink / Atmospheric Noise floor buffer
    this.generatePinkNoise(cfg.noiseAmount);

    // Smooth envelope ramp up
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), this.ctx.currentTime + 1.5);

    this.isPlaying = true;
  }

  private generatePinkNoise(noiseAmount: number): void {
    if (!this.ctx || !this.filter) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      output[i] *= 0.11;
      b6 = white * 0.115926;
    }

    this.noiseNode = this.ctx.createBufferSource();
    this.noiseNode.buffer = noiseBuffer;
    this.noiseNode.loop = true;

    this.noiseGain = this.ctx.createGain();
    this.noiseGain.gain.setValueAtTime(noiseAmount, this.ctx.currentTime);

    this.noiseNode.connect(this.noiseGain);
    this.noiseGain.connect(this.filter);
    this.noiseNode.start();
  }

  public stop(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;

    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.8);

    setTimeout(() => {
      if (this.oscLeft) {
        try { this.oscLeft.stop(); this.oscLeft.disconnect(); } catch (_) {}
      }
      if (this.oscRight) {
        try { this.oscRight.stop(); this.oscRight.disconnect(); } catch (_) {}
      }
      this.harmonicOscs.forEach(o => {
        try { o.stop(); o.disconnect(); } catch (_) {}
      });
      this.harmonicOscs = [];

      if (this.noiseNode) {
        try { this.noiseNode.stop(); this.noiseNode.disconnect(); } catch (_) {}
      }
      this.isPlaying = false;
    }, 850);
  }

  public setVolume(volume: number): void {
    this.currentVolume = volume;
    if (this.masterGain && this.ctx && this.isPlaying) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(Math.max(0.001, volume), this.ctx.currentTime);
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getCurrentPreset(): DronePreset {
    return this.currentPreset;
  }
}

export const proceduralDrone = new ProceduralDroneEngine();
