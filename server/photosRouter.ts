import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

const router = Router();

interface GooglePhotosMediaItem {
  id: string;
  description?: string;
  productUrl: string;
  baseUrl: string;
  mimeType: string;
  mediaMetadata: {
    creationTime: string;
    width: string;
    height: string;
    photo?: Record<string, any>;
    video?: Record<string, any>;
  };
  filename: string;
}

// Helper to extract Bearer token from header or query param
function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  if (typeof req.query.token === 'string') {
    return req.query.token;
  }
  return null;
}

/**
 * GET /api/photos/festival
 * List all imported Google Photos from the festival archive
 */
router.get('/festival', (req: Request, res: Response) => {
  try {
    const festivalDir = path.join(process.cwd(), 'public', 'festival');
    const fallbackDir = path.join(process.cwd(), 'dist', 'festival');
    const dir = fs.existsSync(festivalDir) ? festivalDir : (fs.existsSync(fallbackDir) ? fallbackDir : null);

    if (!dir) {
      return res.json({ photos: [] });
    }

    const files = fs.readdirSync(dir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
    const photos = files.map((filename, index) => {
      const stat = fs.statSync(path.join(dir, filename));
      return {
        id: `fest_${index + 1}_${filename.replace(/\.[^/.]+$/, '')}`,
        filename,
        title: `Festival Frame #${index + 1}`,
        url: `/festival/${filename}`,
        sizeBytes: stat.size,
        date: stat.mtime.toLocaleDateString(),
        district: 'FESTIVAL_SONIC_RESERVOIR'
      };
    });

    return res.json({ photos });
  } catch (err: any) {
    console.error('[Festival Photos error]:', err);
    return res.status(500).json({ error: 'Failed to read festival photos', message: err.message });
  }
});

/**
 * GET /api/photos/media
 * Fetch recent media items from Google Photos Library API
 */
router.get('/media', async (req: Request, res: Response) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Missing Google OAuth Access Token with photoslibrary.readonly scope.' });
  }

  const pageSize = Number(req.query.pageSize) || 25;
  const pageToken = typeof req.query.pageToken === 'string' ? req.query.pageToken : '';

  try {
    const url = new URL('https://photoslibrary.googleapis.com/v1/mediaItems');
    url.searchParams.set('pageSize', Math.min(50, Math.max(1, pageSize)).toString());
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errBody = await response.text();
      return res.status(response.status).json({
        error: 'Google Photos API error',
        details: errBody,
        status: response.status
      });
    }

    const data = await response.json();
    return res.json({
      mediaItems: data.mediaItems || [],
      nextPageToken: data.nextPageToken || null
    });
  } catch (error: any) {
    console.error('[Google Photos /media error]:', error);
    return res.status(500).json({ error: 'Internal server error querying Google Photos', message: error.message });
  }
});

/**
 * GET /api/photos/albums
 * Fetch user photo albums
 */
router.get('/albums', async (req: Request, res: Response) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Missing Google OAuth Access Token.' });
  }

  const pageSize = Number(req.query.pageSize) || 20;
  const pageToken = typeof req.query.pageToken === 'string' ? req.query.pageToken : '';

  try {
    const url = new URL('https://photoslibrary.googleapis.com/v1/albums');
    url.searchParams.set('pageSize', Math.min(50, Math.max(1, pageSize)).toString());
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errBody = await response.text();
      return res.status(response.status).json({
        error: 'Google Photos Albums API error',
        details: errBody,
        status: response.status
      });
    }

    const data = await response.json();
    return res.json({
      albums: data.albums || [],
      nextPageToken: data.nextPageToken || null
    });
  } catch (error: any) {
    console.error('[Google Photos /albums error]:', error);
    return res.status(500).json({ error: 'Internal server error querying albums', message: error.message });
  }
});

/**
 * POST /api/photos/search
 * Search media items by albumId or content categories
 */
router.post('/search', async (req: Request, res: Response) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Missing Google OAuth Access Token.' });
  }

  const { albumId, pageSize = 25, pageToken, filters } = req.body || {};

  try {
    const body: Record<string, any> = {
      pageSize: Math.min(50, Math.max(1, Number(pageSize) || 25))
    };
    if (albumId) body.albumId = albumId;
    if (pageToken) body.pageToken = pageToken;
    if (filters) body.filters = filters;

    const response = await fetch('https://photoslibrary.googleapis.com/v1/mediaItems:search', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const errBody = await response.text();
      return res.status(response.status).json({
        error: 'Google Photos Search API error',
        details: errBody,
        status: response.status
      });
    }

    const data = await response.json();
    return res.json({
      mediaItems: data.mediaItems || [],
      nextPageToken: data.nextPageToken || null
    });
  } catch (error: any) {
    console.error('[Google Photos /search error]:', error);
    return res.status(500).json({ error: 'Internal server error searching Google Photos', message: error.message });
  }
});

/**
 * GET /api/photos/proxy
 * Stream image with proper dimensions & CORS headers for WebGL/Canvas integration
 */
router.get('/proxy', async (req: Request, res: Response) => {
  const rawUrl = req.query.url;
  if (!rawUrl || typeof rawUrl !== 'string') {
    return res.status(400).json({ error: 'Missing photo url parameter' });
  }

  const width = req.query.w ? Number(req.query.w) : 1920;
  const height = req.query.h ? Number(req.query.h) : 1080;

  // Google Photos image resizing modifier (e.g. =w1920-h1080)
  let targetUrl = rawUrl;
  if (!targetUrl.includes('=w') && !targetUrl.includes('=h')) {
    targetUrl = `${targetUrl}=w${width}-h${height}`;
  }

  try {
    const upstreamRes = await fetch(targetUrl);
    if (!upstreamRes.ok) {
      return res.status(upstreamRes.status).send('Failed to fetch photo from Google CDN');
    }

    const contentType = upstreamRes.headers.get('content-type') || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Access-Control-Allow-Origin', '*');

    const arrayBuffer = await upstreamRes.arrayBuffer();
    return res.send(Buffer.from(arrayBuffer));
  } catch (err: any) {
    console.error('[Google Photos /proxy error]:', err);
    return res.status(500).send('Photo proxy fetch failed');
  }
});

export default router;
