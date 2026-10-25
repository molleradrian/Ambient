import { Router } from 'express';
import os from 'os';

const router = Router();

// Store connected SSE response clients
const sseClients = new Set<any>();

// Tracking metrics
let recentPulses: Array<{
  id: string;
  type: string;
  magnitude: number;
  telemetryData: string;
  source: string;
  timestamp: number;
}> = [];

// Base baseline for active observers
const BASE_OBSERVERS = 12400;

function calculateLiveTelemetry() {
  const cpus = os.cpus();
  const freeMem = os.freemem();
  const totalMem = os.totalmem();
  const memoryUsagePct = Math.round(((totalMem - freeMem) / totalMem) * 100);

  // Compute active observers count:
  // Base (12,400) + connected SSE clients * 7 + pulse boost + natural minor sinusoidal drift
  const time = Date.now();
  const drift = Math.round(Math.sin(time / 4000) * 18 + Math.cos(time / 9500) * 11);
  const activeObservers = BASE_OBSERVERS + (sseClients.size * 12) + (recentPulses.length * 5) + drift;

  // Latency simulated / host load based
  const latencyMs = Math.max(12, Math.min(48, Math.round(16 + (memoryUsagePct * 0.15) + (Math.random() * 4 - 2))));

  // Bitrate calculated dynamically
  const bitrateMbps = (5.8 + (Math.sin(time / 5000) * 0.8) + (sseClients.size * 0.3)).toFixed(1);

  return {
    activeObservers,
    bitrate: `${bitrateMbps} MBPS`,
    latency: `${latencyMs}MS`,
    systemLoad: `${memoryUsagePct}%`,
    connectedClients: sseClients.size,
    pulseCount: recentPulses.length,
    timestamp: time,
    uptimeSeconds: Math.round(process.uptime()),
    recentPulses: recentPulses.slice(-5)
  };
}

/**
 * GET /api/telemetry
 * Returns a single snapshot of system telemetry.
 */
router.get('/', (_req, res) => {
  res.json(calculateLiveTelemetry());
});

/**
 * GET /api/telemetry/stream
 * Server-Sent Events (SSE) stream pushing updates every 1.5 seconds.
 */
router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.flushHeaders?.();

  sseClients.add(res);

  // Send initial data immediately
  res.write(`data: ${JSON.stringify(calculateLiveTelemetry())}\n\n`);

  req.on('close', () => {
    sseClients.delete(res);
  });
});

/**
 * POST /api/telemetry/pulse
 * Compatible with Metropolis and ObservX telemetry emitter bridges.
 */
router.post('/pulse', (req, res) => {
  const { type, magnitude, telemetryData, source } = req.body;
  const pulse = {
    id: `pulse_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    type: type || 'general_pulse',
    magnitude: typeof magnitude === 'number' ? magnitude : 50,
    telemetryData: telemetryData || 'COSMIC_HARMONIC_WAVE',
    source: source || 'Aetherium Network Node',
    timestamp: Date.now()
  };

  recentPulses.push(pulse);
  if (recentPulses.length > 50) {
    recentPulses = recentPulses.slice(-50);
  }

  // Broadcast immediate update to all active SSE subscribers
  const payload = calculateLiveTelemetry();
  const sseMsg = `data: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(sseMsg);
    } catch {
      sseClients.delete(client);
    }
  }

  res.status(200).json({ status: 'PULSE_RECORDED', pulse });
});

// Periodic heartbeat broadcast for SSE clients
setInterval(() => {
  if (sseClients.size === 0) return;
  const data = calculateLiveTelemetry();
  const sseMsg = `data: ${JSON.stringify(data)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(sseMsg);
    } catch {
      sseClients.delete(client);
    }
  }
}, 1500);

export default router;
