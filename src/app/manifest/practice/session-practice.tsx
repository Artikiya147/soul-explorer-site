"use client";

import { useEffect, useRef, useState } from "react";
import { STEPS, INTENSITY_LABELS, INVOCATION } from "./steps-data";

function fmt(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

type Saved = {
  focus?: string;
  emotion?: string;
  intensity?: number;
  action?: string;
};

export function SessionPractice({
  inkStatement,
  onSaved,
  saving,
}: {
  inkStatement?: string;
  onSaved: (entry: Saved) => void;
  saving: boolean;
}) {
  const [phase, setPhase] = useState<"intro" | "steps" | "close">("intro");
  const [stepIndex, setStepIndex] = useState(0);
  const [focus, setFocus] = useState("");
  const [emotion, setEmotion] = useState<string | null>(null);
  const [intensity, setIntensity] = useState<number | null>(null);
  const [action, setAction] = useState("");
  const [lastSaved, setLastSaved] = useState<Saved | null>(null);

  const step = STEPS[stepIndex];
  const [secondsLeft, setSecondsLeft] = useState(step.secs);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setSecondsLeft(STEPS[stepIndex].secs);
    setRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
  }, [stepIndex]);

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (step.hold) return s + 1; // count up for the hold step
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, step.hold]);

  function goto(i: number) {
    setStepIndex(Math.max(0, Math.min(STEPS.length - 1, i)));
  }

  function finish() {
    const entry = { focus, emotion: emotion ?? undefined, intensity: intensity ?? undefined, action };
    onSaved(entry);
    setLastSaved(entry);
    setPhase("close");
  }

  function restart() {
    setPhase("intro");
    setStepIndex(0);
    setFocus("");
    setEmotion(null);
    setIntensity(null);
    setAction("");
  }

  if (phase === "intro") {
    return (
      <div className="mp-chamber">
        <div className="mp-intro-grid">
          <div>
            <p className="label mp-chamber-label">Before you begin</p>
            <h2 className="mp-intro-h2">Read your Blue Ink vision aloud</h2>
            {inkStatement ? (
              <div className="mp-paper">{inkStatement}</div>
            ) : (
              <p className="mp-hint">
                You haven&apos;t written your Blue Ink vision yet. You can still practise now and
                write it in Blueprint later.
              </p>
            )}
            <p className="mp-hint" style={{ marginTop: 10 }}>
              Practice this every day, ideally at the same time. The full protocol takes 10–15
              minutes.
            </p>
          </div>
          <div>
            <label className="mp-klabel" htmlFor="focusIn">
              Primary hologram for this session
            </label>
            <input
              id="focusIn"
              className="mp-cin"
              placeholder="e.g. My life in Hua Hin, 12 months from now"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
            />
            <p className="mp-hint">One primary hologram per session. For several goals, alternate days.</p>
            <button type="button" className="btn btn-glow" onClick={() => setPhase("steps")}>
              Start step 1
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "close") {
    const e = lastSaved;
    return (
      <div className="mp-chamber" style={{ gap: 26 }}>
        <div
          className="mp-arch mp-arch-wide"
          style={{ backgroundImage: "url(/assets/manifest-practice/invoc.jpg)" }}
        />
        <p className="label mp-chamber-label" style={{ textAlign: "center" }}>
          Closing invocation
        </p>
        <p className="mp-invocation">{INVOCATION}</p>
        <p className="mp-close-note">{saving ? "Saving…" : "✦ Session saved to your journal."}</p>
        <div className="mp-summary">
          <div>
            <span className="mp-klabel">Hologram</span>
            <b>{e?.focus || "—"}</b>
          </div>
          <div>
            <span className="mp-klabel">Emotion</span>
            <b>{e?.emotion || "—"}</b>
          </div>
          <div>
            <span className="mp-klabel">Summit</span>
            <b>{e?.intensity ? INTENSITY_LABELS[e.intensity - 1] : "—"}</b>
          </div>
          <div>
            <span className="mp-klabel">Action</span>
            <b>{e?.action || "—"}</b>
          </div>
        </div>
        <div className="mp-nav-row">
          <button type="button" className="btn btn-ghost-c" onClick={restart}>
            Back to start
          </button>
        </div>
      </div>
    );
  }

  const progressPct = step.secs > 0 ? Math.min(100, Math.round(((step.secs - secondsLeft) / step.secs) * 100)) : 100;

  return (
    <div className="mp-chamber">
      <div className="mp-progress">
        {STEPS.map((_, i) => (
          <span key={i} className={i < stepIndex ? "on" : i === stepIndex ? "cur" : ""} />
        ))}
      </div>

      <div className="mp-stage">
        <div className="mp-stage-visual">
          <div className="mp-arch">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/assets/manifest-practice/s${stepIndex + 1}.jpg`} alt="" />
          </div>

          {step.secs > 0 && (
            <div className="mp-timer">
              <div className="mp-orb">
                <svg viewBox="0 0 160 160">
                  <circle cx="80" cy="80" r="70" className="mp-orb-track" />
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    className="mp-orb-fill"
                    style={{
                      strokeDasharray: 2 * Math.PI * 70,
                      strokeDashoffset: 2 * Math.PI * 70 * (1 - progressPct / 100),
                    }}
                  />
                </svg>
                <div className="mp-orb-time">
                  {fmt(secondsLeft)}
                  {step.hold && <small>hold</small>}
                </div>
              </div>
              <div className="row">
                <button type="button" className="btn btn-ghost-c btn-sm" onClick={() => setRunning((r) => !r)}>
                  {running ? "Pause" : secondsLeft === step.secs || (step.hold && secondsLeft === 0) ? "Start" : "Resume"}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost-c btn-sm"
                  onClick={() => {
                    setRunning(false);
                    setSecondsLeft(step.hold ? 0 : step.secs);
                  }}
                >
                  Restart
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mp-step-info">
          <span className="mp-num">Step {stepIndex + 1} of 6</span>
          <h2>{step.title}</h2>
          <p className="mp-do">{step.doText}</p>

          {step.lists?.map(([label, items]) => (
            <div key={label}>
              <p className="mp-klabel">{label}</p>
              <ul className="mp-klist">
                {items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}

          {step.note && <p className="mp-note">{step.note}</p>}

          {step.emotions && (
            <div>
              <p className="mp-klabel">Choose what arises (optional)</p>
              <div className="mp-chips">
                {step.emotions.map((em) => (
                  <button
                    key={em}
                    type="button"
                    className="mp-chip"
                    aria-pressed={emotion === em}
                    onClick={() => setEmotion(emotion === em ? null : em)}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step.hold && (
            <div>
              <p className="mp-klabel">How strong was the summit?</p>
              <div className="mp-chips">
                {INTENSITY_LABELS.map((lb, i) => (
                  <button
                    key={lb}
                    type="button"
                    className="mp-chip"
                    aria-pressed={intensity === i + 1}
                    onClick={() => setIntensity(i + 1)}
                  >
                    {lb}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step.examples && (
            <div>
              <p className="mp-klabel">Your one action today</p>
              <input
                className="mp-cin"
                placeholder="Write one physical action aligned with the hologram"
                value={action}
                onChange={(e) => setAction(e.target.value)}
              />
              <p className="mp-klabel">Examples</p>
              <div className="mp-examples">
                {step.examples.map((ex) => (
                  <button key={ex} type="button" onClick={() => setAction(ex)}>
                    {ex}
                  </button>
                ))}
              </div>
              {step.why && (
                <>
                  <p className="mp-klabel">Why this matters</p>
                  <p className="mp-hint">{step.why}</p>
                </>
              )}
              {step.commit && <p className="mp-commit">Daily commitment: {step.commit}</p>}
            </div>
          )}

          <span className="mp-dur">Duration · {step.dur}</span>
        </div>
      </div>

      <div className="mp-nav-row">
        <button type="button" className="btn btn-ghost-c" onClick={() => (stepIndex === 0 ? setPhase("intro") : goto(stepIndex - 1))}>
          Back
        </button>
        {stepIndex < STEPS.length - 1 ? (
          <button type="button" className="btn btn-glow" onClick={() => goto(stepIndex + 1)}>
            Next step
          </button>
        ) : (
          <button type="button" className="btn btn-glow" onClick={finish}>
            Complete session
          </button>
        )}
      </div>
    </div>
  );
}
