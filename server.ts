import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import soundcloudRouter from './server/soundcloudRouter';
import aiRouter from './server/aiRouter';
import sunoRouter from './server/sunoRouter';
import telemetryRouter from './server/telemetryRouter';
import photosRouter from './server/photosRouter';
import gratialRouter from './server/gratialRouter';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Middleware
  app.use(express.json());

  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', '*');
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
    res.setHeader('Content-Security-Policy', 'frame-ancestors *');
    res.setHeader('X-Frame-Options', 'ALLOWALL');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  // API Routes
  app.use('/api/audio', soundcloudRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/suno', sunoRouter);
  app.use('/api/telemetry', telemetryRouter);
  app.use('/api/photos', photosRouter);
  app.use('/api/gratial', gratialRouter);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
