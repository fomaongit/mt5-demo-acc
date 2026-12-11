import { config } from '../config.js';
import DemoPool from '../models/DemoPool.js';
import { provisionViaMetaApi } from './metaapi.js';

/**
 * Pool strategy: hand out a pre-created MT5 demo account from the seeded pool.
 * This is the guaranteed path — the login is real and loginnable.
 */
export async function provisionViaPool({ tier, email }) {
  const doc = await DemoPool.findOneAndUpdate(
    { tier, status: 'available' },
    { $set: { status: 'assigned', assignedEmail: email, assignedAt: new Date() } },
    { new: true }
  );
  if (!doc) throw new Error(`POOL_EMPTY_${tier}`);

  return {
    login: doc.login,
    password: doc.password,
    investorPassword: doc.investorPassword || null,
    server: doc.server,
  };
}

/**
 * Deriv MT5 API spike — not wired up yet.
 * See claude.txt Step 2: request one demo via Deriv's mt5_new_account, verify it
 * logs into a real MT5 terminal, and only then implement this properly.
 */
export async function provisionViaDeriv() {
  throw new Error('DERIV_NOT_CONFIGURED');
}

/**
 * Single entry point. Walks PROVISION_ORDER and returns the first strategy that
 * succeeds. Every strategy returns { login, password, investorPassword, server }.
 */
export async function provisionDemo({ tier, email, name }) {
  const failures = [];

  for (const step of config.provisionOrder) {
    try {
      if (step === 'pool') {
        return { ...(await provisionViaPool({ tier, email, name })), source: 'pool' };
      }
      if (step === 'metaapi') {
        return { ...(await provisionViaMetaApi({ tier, email, name })), source: 'generated' };
      }
      if (step === 'deriv') {
        return { ...(await provisionViaDeriv({ tier, email, name })), source: 'deriv' };
      }
      failures.push(`${step}: unknown strategy`);
    } catch (err) {
      console.warn(`[provision] "${step}" failed: ${err.message}`);
      failures.push(`${step}: ${err.message}`);
    }
  }

  throw new Error('ALL_PROVISIONING_FAILED :: ' + failures.join(' | '));
}
