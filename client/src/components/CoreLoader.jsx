import { Check } from "lucide-react";

/**
 * CoreLoader: the brand-locked loading language.
 *
 * There is no spinner anywhere in this app. Progress is expressed as:
 *   1. a sweeping conic "orb" (machined core),
 *   2. a rotating terminal verb with a blinking block caret, the
 *      "it is thinking" beat,
 *   3. a step ledger that ticks off as each provisioning stage lands.
 *
 * It is deliberately slow and legible: a caller should hold the minimum
 * visible time (see Request.jsx) so the sequence reads as real work.
 */

export const LOADER_STEPS = [
  "Scanning tier inventory",
  "Reserving a free slot",
  "Minting MT5 credentials",
  "Arming risk guardrails",
  "Encrypting & dispatching",
  "Syncing the trade feed",
];

export const STALL_WORDS = [
  "provisioning",
  "calibrating",
  "handshaking",
  "verifying",
  "hardening",
  "allocating",
  "routing",
  "sealing",
  "syncing",
];

/** The machined core. Reused inline on data pages. */
export function Orb({ size = "lg", done = false }) {
  return (
    <div
      className={
        "orb" + (size === "sm" ? " orb--sm" : "") + (done ? " orb--done" : "")
      }
      aria-hidden="true"
    >
      <span className="orb__ring orb__ring--ticks" />
      <span className="orb__ring orb__ring--sweep" />
      <span className="orb__ring orb__ring--inner" />
      <span className="orb__core" />
    </div>
  );
}

export default function CoreLoader({
  step = 0,
  stallWord = STALL_WORDS[0],
  progress = 0,
  done = false,
  title = "Generating your account",
}) {
  const active = Math.min(step, LOADER_STEPS.length - 1);

  return (
    <div className="loader-overlay" role="status" aria-live="polite">
      <div className="loader">
        <Orb done={done} />

        <div className="stack" style={{ alignItems: "center", gap: 10 }}>
          <span className="eyebrow">MT5 · demo provisioner</span>
          <h2 className="section-title">{title}</h2>
          {!done ? (
            <span className="stall">
              {stallWord}
              <span className="caret" />
            </span>
          ) : (
            <span className="stall" style={{ color: "var(--accent)" }}>
              account ready
            </span>
          )}
        </div>

        <div className="progress">
          <div
            className="progress__fill"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>

        <div className="stallog">
          {LOADER_STEPS.map((label, index) => {
            const isDone = done || index < active;
            const isActive = !done && index === active;
            return (
              <div
                key={label}
                className={
                  "logline" +
                  (isActive ? " logline--active" : isDone ? " logline--done" : "")
                }
              >
                <span
                  className={
                    "logline__mark" +
                    (isDone ? " logline__mark--done" : "") +
                    (isActive ? " logline__mark--live" : "")
                  }
                >
                  {isDone ? (
                    <Check size={10} strokeWidth={3} />
                  ) : isActive ? (
                    <span className="logline__pulse" />
                  ) : null}
                </span>
                <span>{label}</span>
              </div>
            );
          })}
        </div>

        <p className="tiny muted" style={{ maxWidth: 380 }}>
          Keep this tab open. Credentials arrive in your inbox as soon as the
          feed attaches.
        </p>
      </div>
    </div>
  );
}
