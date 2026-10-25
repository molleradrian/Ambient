import { Router } from 'express';
import {
  SUNO_PROFILE,
  SUNO_PERSONAS,
  SUNO_PLAYLISTS,
  SUNO_TRACKS,
  DEFAULT_SUNO_SET_PLAN
} from '../src/data/sunoCatalog';

const router = Router();

/**
 * GET /api/suno/catalog
 * Returns the full exported @emergenceofone Suno profile, personas, playlists, and 24 tracks.
 */
router.get('/catalog', (_req, res) => {
  return res.status(200).json({
    exportedAt: '2026-10-17T23:00:00Z',
    profile: SUNO_PROFILE,
    personas: SUNO_PERSONAS,
    playlists: SUNO_PLAYLISTS,
    tracks: SUNO_TRACKS,
    defaultSetPlan: DEFAULT_SUNO_SET_PLAN
  });
});

/**
 * GET /api/suno/track/:id
 * Looks up a specific track from the @emergenceofone Suno catalog by clip UUID.
 */
router.get('/track/:id', (req, res) => {
  const track = SUNO_TRACKS.find((t) => t.id === req.params.id);
  if (!track) {
    return res.status(404).json({ error: 'Suno clip ID not found in @emergenceofone catalog.' });
  }
  return res.status(200).json(track);
});

/**
 * GET /api/suno/download/:id
 * Direct attachment download proxy for Suno audio/video streams.
 * Pipes directly with Content-Disposition: attachment to force browser download.
 */
router.get('/download/:id', async (req, res) => {
  const { id } = req.params;
  const isVideo = req.query.type === 'video';
  const track = SUNO_TRACKS.find((t) => t.id.toLowerCase() === id.toLowerCase());

  // Determine media URL (fallback to cdn1.suno.ai/id.mp4 which contains audio & video)
  let targetUrl = isVideo ? (track?.videoUrl || `https://cdn1.suno.ai/${id}.mp4`) : (track?.audioUrl || `https://cdn1.suno.ai/${id}.mp4`);

  const cleanTitle = (track?.title || `Suno_Clip_${id}`).replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = isVideo ? `${cleanTitle}.mp4` : `${cleanTitle}.mp3`;

  try {
    const https = await import('https');
    const http = await import('http');

    const downloadStream = (url: string) => {
      const client = url.startsWith('https') ? https : http;
      client.get(url, (upstreamRes) => {
        if (upstreamRes.statusCode && upstreamRes.statusCode >= 300 && upstreamRes.statusCode < 400 && upstreamRes.headers.location) {
          // Handle redirect
          return downloadStream(upstreamRes.headers.location);
        }
        if (upstreamRes.statusCode !== 200) {
          return res.status(upstreamRes.statusCode || 502).json({ error: `Upstream returned ${upstreamRes.statusCode}` });
        }

        const contentType = isVideo ? 'video/mp4' : (upstreamRes.headers['content-type'] || 'audio/mpeg');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', contentType);
        if (upstreamRes.headers['content-length']) {
          res.setHeader('Content-Length', upstreamRes.headers['content-length']);
        }
        upstreamRes.pipe(res);
      }).on('error', (err) => {
        console.error(`[Download Proxy Stream Error for ${id}]:`, err);
        if (!res.headersSent) {
          res.status(500).json({ error: 'Failed to download stream.' });
        }
      });
    };

    downloadStream(targetUrl);
  } catch (err: any) {
    console.error(`[Download Proxy Error for ${id}]:`, err);
    return res.status(500).json({ error: `Failed to pipe download stream: ${err.message}` });
  }
});

/**
 * POST /api/suno/ingest
 * Resolves a Suno track by clipId or Suno URL (e.g. https://suno.com/song/<uuid>).
 * If the clip is in the exported @emergenceofone catalog, returns its full telemetry dossier immediately.
 * Otherwise, constructs direct CloudFront/CDN stream endpoints for the clip UUID.
 */
router.post('/ingest', async (req, res) => {
  try {
    const { clipId, url, title } = req.body;

    // Extract UUID from clipId or URL
    const uuidRegex = /([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})/;
    const match = (clipId || url || '').match(uuidRegex);
    const resolvedId = match ? match[1].toLowerCase() : null;

    if (resolvedId) {
      const existing = SUNO_TRACKS.find((t) => t.id.toLowerCase() === resolvedId);
      if (existing) {
        return res.status(200).json({
          status: 'CATALOG_MATCH',
          track: existing
        });
      }

      // Construct direct Suno CDN endpoints for any valid Suno Clip UUID
      const customSunoTrack = {
        id: resolvedId,
        name: title || `Suno Clip ${resolvedId.slice(0, 8)}`,
        title: title || `Suno Clip ${resolvedId.slice(0, 8)}`,
        artist: 'Ambient (@emergenceofone)',
        handle: 'emergenceofone',
        sunoUrl: `https://suno.com/song/${resolvedId}`,
        embedUrl: `https://suno.com/embed/${resolvedId}`,
        audioUrl: `https://d2lwuy8qc234o3.cloudfront.net/1/clip/${resolvedId}.m4a`,
        videoUrl: `https://cdn1.suno.ai/${resolvedId}.mp4`,
        imageUrl: `https://cdn2.suno.ai/image_${resolvedId}.jpeg`,
        imageLargeUrl: `https://cdn2.suno.ai/image_large_${resolvedId}.jpeg`,
        modelVersion: 'v6',
        modelName: 'chirp-goose',
        duration: 240,
        createdAt: new Date().toISOString(),
        dateStr: new Date().toLocaleDateString('en-US'),
        playCount: 1,
        upvoteCount: 1,
        bpm: 138,
        harmonicKey: '8A',
        isInstrumental: true,
        isRemix: false,
        displayTags: 'suno stream, coalescence protocol',
        tags: 'Direct Suno CloudFront m4a-opus ingestion stream.',
        lyrics: '[Instrumental]',
        playlists: [],
        type: 'Suno Direct Stream Ingestion',
        archetype: 'Zenith Void',
        district: 'SUNO_CLOUD_INGEST',
        resonanceRatio: 0.95,
        coherenceScore: 96.8,
        subBassLevel: 'HEAVY',
        spectralDensity: 'Direct m4a-opus progressive stream decoded via Suno CloudFront edge.',
        description: 'Ingested Suno audio artifact linked to the Animus 4.0 Nexus telemetry matrix.',
        dynamicMood: 'Coalescence Stream',
        recommendedBpmAdjustment: 'Calibrate to 138–145 BPM grid.',
        crowdResonancePotential: 'High signal fidelity across low-frequency sub-bass channels.',
        suggestedTransitions: ['Phrase-locked bass swap', 'Resonant high-pass sweep'],
        recommendedOverlays: ['Spectral Delay Matrix', 'Sub-Bass Mono Lock']
      };

      return res.status(200).json({
        status: 'DIRECT_STREAM_RESOLVED',
        track: customSunoTrack
      });
    }

    return res.status(400).json({
      error: 'Provide a valid Suno song URL (https://suno.com/song/<uuid>) or clip UUID.'
    });
  } catch (err: any) {
    console.error('[Suno Ingestion Error]:', err);
    return res.status(500).json({ error: err.message || 'Failed to ingest Suno stream.' });
  }
});

export default router;
