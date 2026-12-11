import express from 'express';
import { config } from '../config.js';
import DemoAccount from '../models/DemoAccount.js';
import Trade from '../models/Trade.js';
import { provisionDemo } from '../services/provision.js';
import { attachAccount } from '../services/metaapi.js';
import { sendCredentialsEmail } from '../services/email.js';

const router = express.Router();

const EMAIL_RE = /^\S+@\S+\.\S+$/;

router.get('/config', (_req, res) => {
  res.json({ ok: true, appName: config.appName, tiers: config.tiers });
});

// Visitor asks for a demo account.
router.post('/demo-request', async (req, res) => {
  const { tier, email, name } = req.body || {};
  const tierNum = Number(tier);

  if (!config.tiers.includes(tierNum)) {
    return res.status(400).json({ ok: false, error: 'Please choose a valid account size.' });
  }
  if (!email || !EMAIL_RE.test(email)) {
    return res.status(400).json({ ok: false, error: 'A valid email address is required.' });
  }
  if (!name || !String(name).trim()) {
    return res.status(400).json({ ok: false, error: 'Your name is required.' });
  }

  let result;
  try {
    result = await provisionDemo({ tier: tierNum, email, name: String(name).trim() });
  } catch (err) {
    console.error(`[provision] failed: ${err.message}`);
    return res.status(502).json({ ok: false, error: 'Could not create an account right now. Please try again shortly.' });
  }

  const account = await DemoAccount.create({
    tier: tierNum,
    email,
    name: String(name).trim(),
    login: result.login,
    password: result.password,
    investorPassword: result.investorPassword || null,
    server: result.server,
    source: result.source,
    status: 'active',
  });

  // Answer immediately, then deliver the email and start trade capture in the background.
  res.json({
    ok: true,
    account: {
      login: account.login,
      password: account.password,
      server: account.server,
      tier: account.tier,
      source: account.source,
    },
  });

  sendCredentialsEmail({ to: email, name: account.name, account, tier: tierNum }).catch((err) =>
    console.error(`[email] failed for ${email}: ${err.message}`)
  );
  attachAccount(account).catch(() => { /* attachAccount logs its own errors */ });
});

router.get('/account/:login', async (req, res) => {
  const account = await DemoAccount.findOne({ login: req.params.login }).lean();
  if (!account) return res.status(404).json({ ok: false, error: 'Account not found' });
  res.json({
    ok: true,
    account: {
      login: account.login,
      server: account.server,
      tier: account.tier,
      source: account.source,
      status: account.status,
      createdAt: account.createdAt,
    },
  });
});

// Trades captured for a login.
router.get('/trades/:login', async (req, res) => {
  const trades = await Trade.find({ accountLogin: req.params.login })
    .sort({ time: 1 })
    .lean();
  res.json({
    ok: true,
    trades: trades.map((t) => ({
      dealId: t.dealId,
      positionId: t.positionId,
      symbol: t.symbol,
      type: t.type,
      entryType: t.entryType,
      volume: t.volume,
      price: t.price,
      profit: t.profit,
      commission: t.commission,
      swap: t.swap,
      time: t.time,
    })),
  });
});

export default router;
