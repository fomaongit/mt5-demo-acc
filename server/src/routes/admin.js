import express from 'express';
import { config } from '../config.js';
import DemoPool from '../models/DemoPool.js';
import DemoAccount from '../models/DemoAccount.js';

const router = express.Router();

// Every admin route requires the x-admin-key header.
router.use((req, res, next) => {
  if (req.header('x-admin-key') !== config.adminKey) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }
  next();
});

// Available pool stock per tier.
router.get('/pool', async (_req, res) => {
  const pool = {};
  for (const tier of config.tiers) {
    pool[tier] = await DemoPool.countDocuments({ tier, status: 'available' });
  }
  pool.total = await DemoPool.countDocuments({ status: 'available' });
  res.json({ ok: true, pool });
});

// Every account handed out, newest first.
router.get('/accounts', async (_req, res) => {
  const accounts = await DemoAccount.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json({
    ok: true,
    accounts: accounts.map((a) => ({
      tier: a.tier,
      email: a.email,
      name: a.name,
      login: a.login,
      server: a.server,
      source: a.source,
      status: a.status,
      createdAt: a.createdAt,
    })),
  });
});

export default router;
