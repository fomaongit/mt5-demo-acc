import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CircleCheckBig,
  Check,
  Copy,
  Eye,
  EyeOff,
  Gauge,
  KeyRound,
  Layers,
  Mail,
  Server,
  ShieldCheck,
  User,
  Wallet,
} from "lucide-react";
import brand from "../theme.js";
import { createDemoRequest } from "../api.js";
import CoreLoader, { LOADER_STEPS, STALL_WORDS } from "../components/CoreLoader.jsx";

const TIERS = [
  { value: 10000, label: "Entry", icon: Wallet, image: brand.images.tier10k },
  { value: 25000, label: "Operator", icon: Layers, image: brand.images.tier25k },
  { value: 50000, label: "Vault", icon: Gauge, image: brand.images.tier50k },
  { value: 100000, label: "Flagship", icon: ShieldCheck, image: brand.images.tier100k },
];

const TICKER = [
  { sym: "EUR/USD", delta: "+0.24%", up: true },
  { sym: "XAU/USD", delta: "+0.61%", up: true },
  { sym: "BTC/USD", delta: "-1.18%", up: false },
  { sym: "GBP/JPY", delta: "+0.09%", up: true },
  { sym: "US30", delta: "-0.32%", up: false },
  { sym: "ETH/USD", delta: "+2.04%", up: true },
  { sym: "USD/JPY", delta: "-0.14%", up: false },
];

const formatTier = (n) => Number(n).toLocaleString("en-US");

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Minimum time the branded loader stays on screen so the step ledger actually
// reads as work instead of a flicker. Tuned to the loader's own cadence.
const MIN_LOAD_MS = 6400;
const DONE_BEAT_MS = 850;
const STEP_MS = 1000;
const STALL_MS = 760;

function Ticker() {
  const items = [...TICKER, ...TICKER];
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker__track">
        {items.map((item, i) => (
          <span className="ticker__item" key={`${item.sym}-${i}`}>
            <span className="ticker__sym">{item.sym}</span>
            <span className={item.up ? "up" : "down"}>{item.delta}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function CredRow({ label, value, icon: Icon, secret = false }) {
  const [copied, setCopied] = useState(false);
  const [shown, setShown] = useState(!secret);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable, nothing to do */
    }
  }

  return (
    <div className="cred">
      <div className="cred__meta">
        <span className="cred__label">
          <Icon size={11} style={{ marginRight: 6, verticalAlign: -1 }} />
          {label}
        </span>
        <span className="cred__value">
          {shown ? value : "\u2022".repeat(Math.max(8, String(value).length))}
        </span>
      </div>
      <div className="cred__actions">
        {secret ? (
          <button
            type="button"
            className="iconbtn"
            onClick={() => setShown((v) => !v)}
            aria-label={shown ? "Hide password" : "Show password"}
          >
            {shown ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        ) : null}
        <button
          type="button"
          className="iconbtn"
          onClick={onCopy}
          aria-label={`Copy ${label}`}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
    </div>
  );
}

export default function Request() {
  const navigate = useNavigate();

  const [tier, setTier] = useState(TIERS[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [account, setAccount] = useState(null);

  const [loaderStep, setLoaderStep] = useState(0);
  const [stallIndex, setStallIndex] = useState(0);
  const [loaderDone, setLoaderDone] = useState(false);

  const nameOk = name.trim().length > 0;
  const emailOk = isValidEmail(email);
  const canSubmit = nameOk && emailOk && !submitting;

  const detailsRef = useRef(null);

  // On a tall layout (mobile especially) the tier grid pushes the details step
  // past the fold, so a tap on a card looks like a dead end. Pull the details
  // into view, but only when they are actually off screen, so re-picking a tier
  // while already scrolled down does not yank the page.
  function selectTier(item) {
    setTier(item);
    const node = detailsRef.current;
    if (!node) return;
    if (node.getBoundingClientRect().top > window.innerHeight * 0.7) {
      node.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // Drives the loader's step ledger + rotating terminal verb. Locked to the
  // overlay so nothing scrolls behind it while provisioning reads as work.
  useEffect(() => {
    if (!submitting) {
      setLoaderStep(0);
      setStallIndex(0);
      setLoaderDone(false);
      return undefined;
    }

    document.body.style.overflow = "hidden";
    const stepTimer = setInterval(() => {
      setLoaderStep((s) => Math.min(s + 1, LOADER_STEPS.length - 1));
    }, STEP_MS);
    const stallTimer = setInterval(() => {
      setStallIndex((i) => (i + 1) % STALL_WORDS.length);
    }, STALL_MS);

    return () => {
      clearInterval(stepTimer);
      clearInterval(stallTimer);
      document.body.style.overflow = "";
    };
  }, [submitting]);

  async function onSubmit(event) {
    event.preventDefault();
    if (!nameOk) {
      setError("Enter your full name.");
      return;
    }
    if (!emailOk) {
      setError("Enter a valid email address.");
      return;
    }

    setError("");
    setSubmitting(true);

    const startedAt = Date.now();
    let result = null;
    let failure = "";

    try {
      const data = await createDemoRequest({
        tier: tier.value,
        email: email.trim(),
        name: name.trim(),
      });
      if (data && data.ok && data.account) {
        result = data.account;
      } else {
        failure = (data && data.error) || "Could not create your demo account.";
      }
    } catch (err) {
      failure = err.message || "Could not create your demo account.";
    }

    // Hold the branded sequence for its full run before revealing anything.
    const remaining = MIN_LOAD_MS - (Date.now() - startedAt);
    if (remaining > 0) await sleep(remaining);

    if (!result) {
      setSubmitting(false);
      setError(failure || "Could not create your demo account.");
      return;
    }

    setLoaderDone(true);
    await sleep(DONE_BEAT_MS);
    setAccount(result);
    setSubmitting(false);
  }

  const progress = loaderDone
    ? 100
    : Math.min(92, Math.round((loaderStep / LOADER_STEPS.length) * 100));

  if (submitting) {
    return (
      <CoreLoader
        step={loaderStep}
        stallWord={STALL_WORDS[stallIndex]}
        progress={progress}
        done={loaderDone}
      />
    );
  }

  if (account) {
    return (
      <div className="stack stack--xl reveal">
        <div className="stack">
          <span className="eyebrow">Provisioning complete</span>
          <h1 className="hero-title">
            Your demo<span className="inline-media" />
            terminal is live
          </h1>
          <p className="hero-sub">
            Log in to MetaTrader 5 with the credentials below. We sent a copy to {email.trim()}.
          </p>
        </div>

        <div className="row">
          <span className="chip chip--accent">
            <CircleCheckBig size={14} />
            {tier.label} · {formatTier(account.tier || tier.value)} USD
          </span>
          <span className="chip">
            <Server size={14} />
            {account.server}
          </span>
          <span className="chip">
            <ShieldCheck size={14} />
            Demo only
          </span>
        </div>

        <div className="glass-card stack">
          <CredRow label="Login" value={account.login} icon={User} />
          <CredRow
            label="Password"
            value={account.password}
            icon={KeyRound}
            secret
          />
          <CredRow label="Server" value={account.server} icon={Server} />
        </div>

        <p className="muted">
          Open MetaTrader 5 and log in with the details above.
        </p>

        <p className="tiny muted">
          Demo credentials only. Do not reuse them on a live account.
        </p>

        <div className="row">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => navigate(`/trades/${account.login}`)}
          >
            <span className="btn__lead">
              <ArrowRight size={16} />
            </span>
            Watch the trade feed
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack stack--xl reveal">
      <div className="stack">
        <h1 className="hero-title">
          Trade a real terminal<span className="inline-media" />
          with simulated capital
        </h1>
        <p className="hero-sub">
          Pick an account size to get your login.
        </p>
      </div>

      <Ticker />

      <form className="stack stack--lg" onSubmit={onSubmit} noValidate>
        <div className="field">
          <div className="section-head">
            <span className="section-head__icon">
              <Wallet size={17} />
            </span>
            <div className="stack" style={{ gap: 4 }}>
              <h2 className="section-title">Choose your account size</h2>
              <p className="muted">
                Pick the starting balance for your account.
              </p>
            </div>
          </div>
          <div className="tiers">
            {TIERS.map((item) => {
              const selected = item.value === tier.value;
              const Icon = item.icon;
              return (
                <button
                  key={item.value}
                  type="button"
                  className={"tier" + (selected ? " is-selected" : "")}
                  onClick={() => selectTier(item)}
                  aria-pressed={selected}
                >
                  <span
                    className="tier__media"
                    style={{ backgroundImage: `url(${item.image})` }}
                  />
                  <span className="tier__scrim" />
                  <span className="tier__icon">
                    <Icon size={17} />
                  </span>
                  <span className="tier__check">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  <span className="tier__body">
                    <span className="tier__amount mono">
                      {formatTier(item.value)}
                    </span>
                    <span className="tier__meta">{item.label} · USD</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="row" ref={detailsRef}>
          <div className="field">
            <label className="field__label" htmlFor="name">
              Full name
            </label>
            <div className="input-wrap">
              <span className="input-wrap__icon">
                <User size={17} />
              </span>
              <input
                id="name"
                className="input"
                type="text"
                value={name}
                placeholder="Jane Trader"
                autoComplete="name"
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="email">
              Email address
            </label>
            <div className="input-wrap">
              <span className="input-wrap__icon">
                <Mail size={17} />
              </span>
              <input
                id="email"
                className="input"
                type="email"
                value={email}
                placeholder="jane@example.com"
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
        </div>

        {error ? (
          <div className="alert alert--error">{error}</div>
        ) : null}

        <div className="row">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={!canSubmit}
          >
            <span className="btn__lead">
              <ArrowRight size={16} />
            </span>
            Request demo account
          </button>
        </div>

        <p className="tiny muted">
          Free demo account. No deposit, no card, no live risk.
        </p>
      </form>
    </div>
  );
}
