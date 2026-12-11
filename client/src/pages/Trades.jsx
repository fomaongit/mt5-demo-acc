import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Box,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Orb } from "../components/CoreLoader.jsx";
import { getTrades } from "../api.js";

const ENTRY_LABELS = {
  DEAL_ENTRY_IN: "Open",
  DEAL_ENTRY_OUT: "Close",
};

function entryLabel(entryType) {
  return ENTRY_LABELS[entryType] || entryType || "-";
}

function isBuy(type) {
  const value = String(type || "").toUpperCase();
  if (value.includes("SELL")) return false;
  return true;
}

function formatPrice(value) {
  if (value === null || value === undefined) return "-";
  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 5,
  });
}

function formatVolume(value) {
  if (value === null || value === undefined) return "-";
  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatMoney(value) {
  const n = Number(value) || 0;
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

export default function Trades() {
  const { login } = useParams();
  const navigate = useNavigate();

  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loginInput, setLoginInput] = useState(login || "");

  useEffect(() => {
    setLoginInput(login || "");
  }, [login]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setTrades([]);

    getTrades(login)
      .then((data) => {
        if (!active) return;
        setTrades((data && data.trades) || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Could not load trades.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [login]);

  const stats = useMemo(() => {
    let net = 0;
    let wins = 0;
    let losses = 0;
    trades.forEach((trade) => {
      const profit = Number(trade.profit) || 0;
      net += profit;
      if (profit > 0) wins += 1;
      else if (profit < 0) losses += 1;
    });
    return { net, wins, losses };
  }, [trades]);

  function goToLogin(event) {
    event.preventDefault();
    const next = loginInput.trim();
    if (next) navigate(`/trades/${encodeURIComponent(next)}`);
  }

  return (
    <div className="stack stack--xl reveal">
      <div className="row row--between">
        <div className="stack" style={{ gap: 6 }}>
          <span className="eyebrow">Trade capture</span>
          <h1 className="section-title">Executed trades</h1>
          <p className="tiny muted">
            Login <span className="mono">{login || "-"}</span>
          </p>
        </div>

        <form className="row" onSubmit={goToLogin}>
          <div className="input-wrap">
            <span className="input-wrap__icon">
              <Search size={17} />
            </span>
            <input
              className="input"
              style={{ width: 220 }}
              value={loginInput}
              placeholder="Account login"
              inputMode="numeric"
              onChange={(e) => setLoginInput(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn--secondary">
            <span className="btn__lead">
              <ArrowRight size={16} />
            </span>
            Load
          </button>
        </form>
      </div>

      {loading ? (
        <div className="empty">
          <Orb size="sm" />
          <p className="tiny muted">Attaching to the trade feed…</p>
        </div>
      ) : error ? (
        <div className="alert alert--error">{error}</div>
      ) : trades.length === 0 ? (
        <div className="empty">
          <span className="empty__icon">
            <Box size={22} />
          </span>
          <p className="muted" style={{ margin: 0 }}>
            No trades captured yet.
          </p>
          <p className="tiny muted" style={{ margin: 0, maxWidth: 340 }}>
            Open a position in MetaTrader 5 and it will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="stats">
            <div className="stat">
              <div
                className={
                  "stat__value mono" +
                  (stats.net > 0
                    ? " stat__value--up"
                    : stats.net < 0
                    ? " stat__value--down"
                    : "")
                }
              >
                {stats.net > 0 ? "+" : ""}
                {formatMoney(stats.net)}
              </div>
              <div className="stat__label">Net P/L</div>
            </div>

            <div className="stat">
              <div className="stat__value mono">{trades.length}</div>
              <div className="stat__label">Deals captured</div>
            </div>

            <div className="stat">
              <div className="stat__value mono stat__value--up">
                {stats.wins}
              </div>
              <div className="stat__label">Wins</div>
            </div>

            <div className="stat">
              <div className="stat__value mono stat__value--down">
                {stats.losses}
              </div>
              <div className="stat__label">Losses</div>
            </div>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Side</th>
                  <th>Entry</th>
                  <th>Volume</th>
                  <th>Price</th>
                  <th>P/L</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((trade, index) => {
                  const profit = Number(trade.profit) || 0;
                  const buy = isBuy(trade.type);

                  return (
                    <tr key={trade.dealId || `${trade.positionId}-${index}`}>
                      <td className="mono">{trade.symbol}</td>
                      <td>
                        <span className={"chip " + (buy ? "chip--buy" : "chip--sell")}>
                          {buy ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                          {buy ? "Buy" : "Sell"}
                        </span>
                      </td>
                      <td>{entryLabel(trade.entryType)}</td>
                      <td className="num">{formatVolume(trade.volume)}</td>
                      <td className="num">{formatPrice(trade.price)}</td>
                      <td className={"num " + (profit > 0 ? "up" : profit < 0 ? "down" : "")}>
                        {profit > 0 ? "+" : ""}
                        {formatMoney(profit)}
                      </td>
                      <td className="mono tiny">{formatTime(trade.time)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
