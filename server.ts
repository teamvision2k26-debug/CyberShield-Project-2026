import { app } from './server/app';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import express, { Request, Response } from 'express';

const isProduction =
  process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

// Dev server strictly runs on port 3000 (AI Studio's proxy sits on 8080).
// Production (Cloud Run) listens on process.env.PORT (default 8080), falling back to 3000 if already bound by a proxy.
const devPort = 3000;
const prodPort = Number(process.env.PORT) || 8080;

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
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
    const cwdDist = path.resolve(process.cwd(), 'dist');
    const moduleDir = path.dirname(fileURLToPath(import.meta.url));
    const distPath = fs.existsSync(path.join(cwdDist, 'index.html'))
      ? cwdDist
      : fs.existsSync(path.join(moduleDir, 'index.html'))
        ? moduleDir
        : cwdDist;

    if (fs.existsSync(path.join(distPath, 'index.html'))) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    } else {
      console.warn(`Warning: Static dist/index.html not found at ${distPath}`);
      app.get('/', (_req: Request, res: Response) => {
        res.status(200).json({ status: 'ok', service: 'CyberShield Server' });
      });
    }
  }

  const targetPort = isProduction ? prodPort : devPort;
  const server = app.listen(targetPort, '0.0.0.0', () => {
    console.log(
      `CyberShield Server (${isProduction ? 'production' : 'development'}) running on http://0.0.0.0:${targetPort}`
    );
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (isProduction && err.code === 'EADDRINUSE' && targetPort !== 3000) {
      console.warn(`Port ${targetPort} in use; falling back to port 3000`);
      app.listen(3000, '0.0.0.0', () => {
        console.log('CyberShield Server (production) running on http://0.0.0.0:3000');
      });
      return;
    }
    console.error('Server listen error:', err);
    process.exit(1);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CyberShield Server:', err);
  process.exit(1);
});

export default app;
