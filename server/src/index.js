import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { connectDb } from './db.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';
import { rehydrateAccounts } from './services/metaapi.js';

const app = express();

const here = path.dirname(fileURLToPath(import.meta.url));
// Built client, relative to this file so the cwd does not matter.
const clientDist = path.resolve(here, '../../client/dist');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Keep-alive target for an uptime pinger. Render's free tier idles after ~15
// minutes without inbound traffic, so point a cron at this every 10 minutes.
// Kept outside /api and deliberately cheap: no database, no config reads.
app.get('/ping', (_req, res) => {
  res.status(200).json({ ok: true, ts: Date.now() });
});

app.get('/api/health', (_req, res) => res.json({ ok: true, app: config.appName }));

app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

// Unknown API paths answer JSON, never the SPA shell, so the client's error
// handling still gets a parseable body.
app.use('/api', (_req, res) => res.status(404).json({ ok: false, error: 'Not found' }));

// One process serves both halves in production. Only mounted when a build is
// present, so `npm run dev` on the API alone keeps working.
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));

  // Client-side routing: hand every non-API GET back to the SPA.
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));

  console.log(`[server] serving client from ${clientDist}`);
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[error]', err);
  res.status(500).json({ ok: false, error: err.message });
});

connectDb()
  .then(() => {
    app.listen(config.port, () => {
      console.log(`[server] ${config.appName} api listening on http://localhost:${config.port}`);
      console.log(`[server] provision order: ${config.provisionOrder.join(' -> ')}`);
      console.log(`[server] email provider: ${config.email.provider}`);
    });

    // Trade capture lives in this process, so restarting it drops every feed.
    // Re-attach in the background; it can take a minute per account.
    rehydrateAccounts().catch((err) => console.error(`[metaapi] rehydrate failed: ${err.message}`));
  })
  .catch((err) => {
    console.error(`[db] connection failed: ${err.message}`);
    process.exit(1);
  });
