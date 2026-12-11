import crypto from 'node:crypto';
import { config } from '../config.js';
import Trade from '../models/Trade.js';
import DemoAccount from '../models/DemoAccount.js';

const PROVISIONING_BASE = 'https://mt-provisioning-api-v1.agiliumtrade.agiliumtrade.ai';

let apiInstance = null;

async function getSdk() {
  if (apiInstance) return apiInstance;
  // Import the node build explicitly. The package maps the ESM "import"
  // condition to its browser bundle, which blows up with "window is not defined"
  // the moment the SDK touches anything platform specific.
  const mod = await import('metaapi.cloud-sdk/esm-node');
  const MetaApiClass = mod.default || mod.MetaApi || mod;
  const options = config.metaapi.region ? { region: config.metaapi.region } : {};
  apiInstance = new MetaApiClass(config.metaapi.token, options);
  return apiInstance;
}

/**
 * Live demo-account generation through MetaApi.
 * Tries each configured server once. Throws if every server fails so that
 * provisionDemo() can fall through to the next strategy.
 */
export async function provisionViaMetaApi({ tier, email, name }) {
  const { token, profileId, servers, accountType, keyword, phone } = config.metaapi;
  if (!token || !profileId) throw new Error('METAAPI_NOT_CONFIGURED');

  // One transaction id per attempt; reused across retries of the same attempt.
  const transactionId = crypto.randomBytes(16).toString('hex');
  const failures = [];

  for (const serverName of servers) {
    const body = {
      balance: tier,
      email,
      leverage: 100,
      serverName,
      name,
      accountType,
      phone,
      keywords: [keyword],
    };

    const res = await fetch(
      `${PROVISIONING_BASE}/users/current/provisioning-profiles/${profileId}/mt5-demo-accounts`,
      {
        method: 'POST',
        headers: {
          'auth-token': token,
          'transaction-id': transactionId,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    );

    if (res.ok) {
      const data = await res.json();
      return {
        login: String(data.login),
        password: data.password,
        investorPassword: data.investorPassword || null,
        server: serverName,
      };
    }

    const text = await res.text().catch(() => '');
    if (res.status === 429) {
      let retry = '';
      try { retry = JSON.parse(text).recommendedRetryTime; } catch { /* ignore */ }
      throw new Error(`METAAPI_RATE_LIMITED ${retry}`.trim());
    }
    failures.push(`${serverName} -> ${res.status} ${text}`);
  }

  throw new Error('METAAPI_GENERATION_DISABLED :: ' + failures.join(' || '));
}

/**
 * Attach a provisioned login to MetaApi so we can stream and persist every deal.
 * Runs in the background after the visitor already has their credentials.
 *
 * No provisioningProfileId here on purpose. A profile only carries a servers.dat
 * for account generation; when it is passed on a normal account MetaApi resolves
 * the broker through that file and rejects a perfectly good login with
 * E_BROKEN_FILE. Plain accounts must use MetaApi's own broker list.
 */
export async function attachAccount(accountDoc) {
  try {
    const api = await getSdk();

    // Reuse the MetaApi account on a second pass instead of creating a duplicate.
    let account;
    if (accountDoc.metaapiAccountId) {
      account = await api.metatraderAccountApi.getAccount(accountDoc.metaapiAccountId);
    } else {
      account = await api.metatraderAccountApi.createAccount({
        name: `${config.appName}-${accountDoc.login}`.trim(),
        type: 'cloud',
        login: String(accountDoc.login),
        password: accountDoc.investorPassword || accountDoc.password,
        server: accountDoc.server,
        platform: 'mt5',
        application: 'MetaApi',
        magic: config.metaapi.magic,
      });

      accountDoc.metaapiAccountId = account.id;
      accountDoc.status = 'attaching';
      await accountDoc.save();
    }

    await account.deploy();
    await account.waitConnected();

    const connection = account.getStreamingConnection();
    await connection.connect();
    await connection.waitSynchronized();
    connection.addSynchronizationListener(createDealListener(accountDoc.login));

    accountDoc.status = 'active';
    await accountDoc.save();
    console.log(`[metaapi] attached ${accountDoc.login} (${accountDoc.metaapiAccountId})`);
  } catch (err) {
    console.error(`[metaapi] attach failed for ${accountDoc.login}: ${err.message}`);
    accountDoc.status = 'capture_failed';
    try { await accountDoc.save(); } catch { /* ignore */ }
  }
}

/**
 * Streaming capture only lives inside this process, so a restart silently stops
 * every feed. On boot, walk the accounts that never made it to 'active' and
 * attach them again. Not awaited by the caller: each one can take a minute.
 */
export async function rehydrateAccounts() {
  const pending = await DemoAccount.find({ status: { $ne: 'active' } });
  if (!pending.length) return;

  console.log(`[metaapi] re-attaching ${pending.length} account(s)`);
  for (const doc of pending) {
    await attachAccount(doc);
  }
}

function createDealListener(login) {
  return {
    onDealAdded: (_instanceIndex, deal) => persistDeal(login, deal),
    onDealUpdated: (_instanceIndex, deal) => persistDeal(login, deal),
  };
}

async function persistDeal(login, deal) {
  if (!deal || !deal.id) return;
  try {
    await Trade.findOneAndUpdate(
      { accountLogin: login, dealId: String(deal.id) },
      {
        $set: {
          positionId: deal.positionId ? String(deal.positionId) : undefined,
          symbol: deal.symbol,
          type: deal.type,
          entryType: deal.entryType,
          volume: deal.volume,
          price: deal.price,
          profit: deal.profit,
          commission: deal.commission,
          swap: deal.swap,
          time: deal.time ? new Date(deal.time) : new Date(),
        },
      },
      { upsert: true }
    );
  } catch (err) {
    console.error(`[metaapi] failed to persist deal ${deal.id}: ${err.message}`);
  }
}
