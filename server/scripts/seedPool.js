import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { config } from '../src/config.js';
import DemoPool from '../src/models/DemoPool.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const poolPath = path.resolve(here, '../../pool.json');

if (!fs.existsSync(poolPath)) {
  console.error(`[seed] pool.json not found at ${poolPath}`);
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(poolPath, 'utf8'));
const entries = raw.filter((e) => e && e.login && !String(e.login).startsWith('PASTE'));

await mongoose.connect(config.mongoUri);

let upserted = 0;
for (const entry of entries) {
  await DemoPool.findOneAndUpdate(
    { tier: Number(entry.tier), login: String(entry.login) },
    {
      $set: {
        tier: Number(entry.tier),
        login: String(entry.login),
        password: entry.password,
        investorPassword: entry.investorPassword || null,
        server: entry.server,
      },
      // Only set the status on first insert so re-seeding never frees up an assigned account.
      $setOnInsert: { status: 'available' },
    },
    { upsert: true }
  );
  upserted += 1;
}

console.log(`[seed] upserted ${upserted} pool account(s); skipped ${raw.length - entries.length} placeholder(s)`);
await mongoose.disconnect();
