import { useEffect, useState } from "react";
import { Layers, Lock, RefreshCw } from "lucide-react";
import { getAdminPool, getAdminAccounts } from "../api.js";

const STORAGE_KEY = "adminKey";

function formatTier(value) {
  const n = Number(value);
  return Number.isNaN(n) ? String(value) : n.toLocaleString("en-US");
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

function SourceChip({ source }) {
  const accent = source === "pool";
  return (
    <span className={"chip" + (accent ? " chip--accent" : "")}>
      <Layers size={11} />
      {source || "-"}
    </span>
  );
}

export default function Admin() {
  const [adminKey, setAdminKey] = useState(
    () => localStorage.getItem(STORAGE_KEY) || ""
  );
  const [pool, setPool] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, adminKey);
  }, [adminKey]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [poolData, accountsData] = await Promise.all([
        getAdminPool(adminKey),
        getAdminAccounts(adminKey),
      ]);
      setPool((poolData && poolData.pool) || null);
      setAccounts((accountsData && accountsData.accounts) || []);
    } catch (err) {
      setPool(null);
      setAccounts([]);
      setError(
        err.status === 401
          ? "Invalid admin key"
          : err.message || "Could not load admin data."
      );
    } finally {
      setLoading(false);
    }
  }

  const poolTiers = pool
    ? Object.entries(pool).filter(([key]) => key !== "total")
    : [];
  const poolTotal = pool && pool.total != null ? pool.total : null;

  return (
    <div className="stack stack--xl reveal">
      <div className="stack" style={{ gap: 6 }}>
        <span className="eyebrow">Restricted</span>
        <h1 className="section-title">Console</h1>
        <p className="tiny muted">
          Read-only overview of the demo pool and issued accounts.
        </p>
      </div>

      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
      >
        <div className="input-wrap">
          <span className="input-wrap__icon">
            <Lock size={17} />
          </span>
          <input
            className="input"
            style={{ width: 300 }}
            type="password"
            value={adminKey}
            placeholder="Admin key"
            autoComplete="off"
            onChange={(e) => setAdminKey(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn--primary" disabled={loading}>
          <span className="btn__lead">
            <RefreshCw size={16} />
          </span>
          {loading ? "Loading" : "Load"}
        </button>
      </form>

      {error ? <div className="alert alert--error">{error}</div> : null}

      {pool ? (
        <div className="stats">
          {poolTiers.map(([tier, count]) => (
            <div className="stat" key={tier}>
              <div className="stat__value mono">{count}</div>
              <div className="stat__label">{formatTier(tier)} · free</div>
            </div>
          ))}
          {poolTotal != null ? (
            <div className="stat">
              <div className="stat__value mono stat__value--up">{poolTotal}</div>
              <div className="stat__label">Total free</div>
            </div>
          ) : null}
        </div>
      ) : null}

      {accounts.length > 0 ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Tier</th>
                <th>Email</th>
                <th>Name</th>
                <th>Login</th>
                <th>Server</th>
                <th>Source</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((account, index) => (
                <tr key={account.login || index}>
                  <td className="num">{formatTier(account.tier)}</td>
                  <td>{account.email}</td>
                  <td>{account.name}</td>
                  <td className="num">{account.login}</td>
                  <td className="mono tiny">{account.server}</td>
                  <td>
                    <SourceChip source={account.source} />
                  </td>
                  <td>{account.status}</td>
                  <td className="mono tiny">{formatDate(account.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
