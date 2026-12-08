import { app } from './server/app';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import express, { Request, Response } from 'express';

// AI Studio dev server strictly runs on port 3000 (do not use Cloud Run process.env.PORT which is internal 8080)
const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Setup Vite middleware in dev or static file serving in production
async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CyberShield Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

export default app;
