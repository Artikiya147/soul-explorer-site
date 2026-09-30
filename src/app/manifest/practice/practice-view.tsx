"use client";

import { useEffect, useState } from "react";
import {
  Blueprint,
  Profile,
  SessionEntry,
  blueprintSave,
  exportBackup,
  profileGet,
  sessionAdd,
  sessionsGet,
} from "@/lib/manifestation";
import { SessionPractice } from "./session-practice";
import { JournalCalendar } from "./journal-calendar";
import { FAQ, STEPS } from "./steps-data";
import { signOutAction } from "./actions";

type Tab = "session" | "blueprint" | "journal" | "guide";

function composeStatement(bp: Blueprint) {
  const parts = [
    bp.inkLocation && `I am living in ${bp.inkLocation}.`,
    bp.inkAmount && `I am earning ${bp.inkAmount}.`,
    bp.inkEmotion && `I am feeling ${bp.inkEmotion}.`,
    bp.inkPeople && `I am surrounded by ${bp.inkPeople}.`,
    bp.inkDetails,
  ].filter(Boolean);
  return parts.join(" ");
}

export function PracticeView({ userId, email }: { userId: string; email: string }) {
  const [tab, setTab] = useState<Tab>("session");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sessions, setSessions] = useState<SessionEntry[] | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    profileGet(userId).then(setProfile);
    sessionsGet(userId).then(setSessions);
  }, [userId]);

  async function handleSaved(entry: { focus?: string; emotion?: string; intensity?: number; action?: string }) {
    setSaving(true);
    const saved = await sessionAdd(userId, entry);
    setSessions((prev) => (prev ? [saved, ...prev] : [saved]));
    setSaving(false);
  }

  async function updateBlueprint(next: Blueprint) {
    setProfile((p) => (p ? { ...p, blueprint: next } : p));
    await blueprintSave(userId, next);
  }

  async function handleExport() {
    const json = await exportBackup(userId);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `manifestation-protocol-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!profile || !sessions) {
    return <div className="mp-loading">Loading your practice…</div>;
  }

  const bp = profile.blueprint;
  const dayOfJourney = Math.floor(
    (Date.now() - new Date(profile.startDate).getTime()) / 86400000
  ) + 1;
  const actionsCount = sessions.filter((s) => s.action).length;
  const last30 = sessions.filter(
    (s) => Date.now() - new Date(s.createdAt).getTime() < 30 * 86400000
  ).length;

  return (
    <div className="mp-wrap">
      <header className="mp-top">
        <div className="mp-brand">Soul Explorer</div>
        <div className="mp-top-right">
          <span className="mp-sync">
            <i /> Saved to your account
          </span>
          <span className="mp-email">{email}</span>
          <form action={signOutAction}>
            <button type="submit" className="mp-signout">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <section className="mp-hero">
        <div className="mp-hero-art" style={{ backgroundImage: "url(/assets/manifest-practice/hero.jpg)" }} />
        <div className="mp-hero-body">
          <p className="eyebrow">Master guidebook · Alex Fadda</p>
          <h1>
            The 12-Month Soul
            <span className="script">Manifestation Protocol</span>
          </h1>
          <p className="mp-hero-status">
            {sessions.length === 0 ? (
              "Use this daily. Trust the process. Your 12-month journey begins with your first session."
            ) : (
              <>
                Day <b>{dayOfJourney}</b> of 365 · <b>{sessions.length}</b>{" "}
                {sessions.length === 1 ? "session" : "sessions"} so far.
              </>
            )}
          </p>
          <div className="row">
            <button type="button" className="btn btn-glow" onClick={() => setTab("session")}>
              {sessions.length === 0 ? "Begin today's session" : "Practise again"}
            </button>
          </div>
        </div>
      </section>

      <nav className="mp-tabs">
        {(["session", "blueprint", "journal", "guide"] as Tab[]).map((t) => (
          <button key={t} type="button" aria-selected={tab === t} onClick={() => setTab(t)}>
            {t === "session" ? "Today's session" : t === "blueprint" ? "Blueprint" : t === "journal" ? "Journal" : "Guidebook"}
          </button>
        ))}
      </nav>

      {tab === "session" && (
        <SessionPractice
          inkStatement={bp.inkStatement || composeStatement(bp)}
          onSaved={handleSaved}
          saving={saving}
        />
      )}

      {tab === "blueprint" && <BlueprintTab blueprint={bp} onChange={updateBlueprint} />}

      {tab === "journal" && (
        <JournalTab
          sessions={sessions}
          startDate={profile.startDate}
          dayOfJourney={dayOfJourney}
          actionsCount={actionsCount}
          last30={last30}
          onExport={handleExport}
        />
      )}

      {tab === "guide" && <GuideTab />}
    </div>
  );
}

function BlueprintTab({
  blueprint,
  onChange,
}: {
  blueprint: Blueprint;
  onChange: (bp: Blueprint) => void;
}) {
  const [local, setLocal] = useState(blueprint);
  const [copied, setCopied] = useState(false);

  function set<K extends keyof Blueprint>(key: K, value: Blueprint[K]) {
    const next = { ...local, [key]: value };
    setLocal(next);
    onChange(next);
  }

  function addMilestone() {
    const next = {
      ...local,
      milestones: [...(local.milestones ?? []), { id: crypto.randomUUID(), text: "" }],
    };
    setLocal(next);
    onChange(next);
  }

  const generated = composeStatement(local);
  const statement = local.inkCustom && local.inkStatement ? local.inkStatement : generated;

  async function copyStatement() {
    try {
      await navigator.clipboard.writeText(statement);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — text is still visible to select */
    }
  }

  return (
    <div className="panel">
      <div className="sec-head">
        <h2>
          The <span className="script">Foundation Work</span>
        </h2>
        <p>Before you begin the daily 6-step protocol, you must first create the blueprint.</p>
      </div>

      <div className="card">
        <h3>Step 1 · Create your visual anchors</h3>
        <p className="hint">You don&apos;t activate timelines; your presence does.</p>
        <p className="hint">
          Use Midjourney, AI image generation, or vision boarding to create images of your
          desired future. Save these images where you can see them daily.
        </p>

        <p className="mp-klabel" style={{ marginTop: 8 }}>
          Long-term vision · 12 months from now
        </p>
        <div className="grid2">
          <div className="field">
            <label>Where you live</label>
            <input className="inp" placeholder="A bright home by the sea…" value={local.where ?? ""} onChange={(e) => set("where", e.target.value)} />
          </div>
          <div className="field">
            <label>Who you&apos;re with</label>
            <input className="inp" placeholder="People who feel like home…" value={local.who ?? ""} onChange={(e) => set("who", e.target.value)} />
          </div>
          <div className="field">
            <label>What you&apos;re doing</label>
            <input className="inp" placeholder="Work that feels like my soul's purpose…" value={local.doing ?? ""} onChange={(e) => set("doing", e.target.value)} />
          </div>
          <div className="field">
            <label>How you feel</label>
            <input className="inp" placeholder="Free, safe, deeply at peace…" value={local.feel ?? ""} onChange={(e) => set("feel", e.target.value)} />
          </div>
        </div>

        <p className="mp-klabel" style={{ marginTop: 16 }}>
          Short-term milestones · 1–3 months
        </p>
        <p className="hint">Specific achievements, purchases, experiences, relationships.</p>
        {(local.milestones ?? []).map((m, i) => (
          <div className="mile" key={m.id}>
            <input
              className="inp"
              placeholder="A milestone…"
              value={m.text}
              onChange={(e) => {
                const next = { ...local };
                const list = [...(next.milestones ?? [])];
                list[i] = { ...m, text: e.target.value };
                next.milestones = list;
                setLocal(next);
                onChange(next);
              }}
            />
            <button
              type="button"
              className="xbtn"
              onClick={() => {
                const next = { ...local, milestones: (local.milestones ?? []).filter((x) => x.id !== m.id) };
                setLocal(next);
                onChange(next);
              }}
            >
              ✕
            </button>
          </div>
        ))}
        <div className="row">
          <button type="button" className="btn btn-line btn-sm" onClick={addMilestone}>
            + Add milestone
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Step 2 · The Blue Ink Ritual</h3>
        <p className="hint">
          On white paper, using blue ink (blue carries the frequency of truth and divine
          communication), write out your vision in present tense.
        </p>
        <div className="grid2">
          <div className="field">
            <label>Location</label>
            <input className="inp" placeholder="Hua Hin, Thailand" value={local.inkLocation ?? ""} onChange={(e) => set("inkLocation", e.target.value)} />
          </div>
          <div className="field">
            <label>Amount</label>
            <input className="inp" placeholder="€6,000 a month" value={local.inkAmount ?? ""} onChange={(e) => set("inkAmount", e.target.value)} />
          </div>
          <div className="field">
            <label>Emotion</label>
            <input className="inp" placeholder="calm, abundant and free" value={local.inkEmotion ?? ""} onChange={(e) => set("inkEmotion", e.target.value)} />
          </div>
          <div className="field">
            <label>People / environment</label>
            <input className="inp" placeholder="loving people and the sound of the ocean" value={local.inkPeople ?? ""} onChange={(e) => set("inkPeople", e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label>Sensory details</label>
          <textarea
            className="inp"
            placeholder="I wake to warm light through white curtains…"
            value={local.inkDetails ?? ""}
            onChange={(e) => set("inkDetails", e.target.value)}
          />
        </div>

        <div className="mp-paper">
          <span className="mp-paper-tag">Your vision in present tense</span>
          {statement || "Fill in the fields above, or write your own wording below."}
        </div>
        <div className="row">
          <button type="button" className="btn btn-line btn-sm" onClick={copyStatement}>
            {copied ? "Copied" : "Copy text"}
          </button>
          <button
            type="button"
            className="btn btn-line btn-sm"
            onClick={() => set("inkCustom", !local.inkCustom)}
          >
            {local.inkCustom ? "Use generated wording" : "Edit the wording"}
          </button>
        </div>
        {local.inkCustom && (
          <textarea
            className="inp"
            style={{ marginTop: 10 }}
            rows={3}
            value={local.inkStatement ?? generated}
            onChange={(e) => set("inkStatement", e.target.value)}
          />
        )}
        <p className="hint" style={{ marginTop: 10 }}>
          Be specific. Add sensory details. Write as if it is already true. Keep this paper in a
          sacred space. Read it aloud every morning.
        </p>
      </div>
    </div>
  );
}

function JournalTab({
  sessions,
  startDate,
  dayOfJourney,
  actionsCount,
  last30,
  onExport,
}: {
  sessions: SessionEntry[];
  startDate: string;
  dayOfJourney: number;
  actionsCount: number;
  last30: number;
  onExport: () => void;
}) {
  return (
    <div className="panel">
      <div className="sec-head">
        <h2>
          Your <span className="script">12 months</span>
        </h2>
        <p>
          No guilt. No shame. If you miss a day, simply return the next day. Consistency matters
          more than perfection.
        </p>
      </div>

      <div className="stats">
        <div className="stat"><b>{dayOfJourney}</b><span>Day of 365</span></div>
        <div className="stat"><b>{sessions.length}</b><span>Sessions</span></div>
        <div className="stat"><b>{actionsCount}</b><span>Actions taken</span></div>
        <div className="stat"><b>{last30}</b><span>Last 30 days</span></div>
      </div>

      <JournalCalendar sessions={sessions} startDate={startDate} />

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h3 style={{ margin: 0 }}>Recent entries</h3>
          <button type="button" className="btn btn-line btn-sm" onClick={onExport}>
            Export your data
          </button>
        </div>
        {sessions.length === 0 ? (
          <div className="empty">
            Your entries will appear here after your first session. Each one records the
            hologram, the emotion, the summit and your action.
          </div>
        ) : (
          <div className="entries">
            {sessions.map((s) => (
              <div className="entry" key={s.id}>
                <span className="d">
                  {new Date(s.createdAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                <div className="a">
                  {s.focus || "Untitled hologram"}
                  {s.action && <small>Action: {s.action}</small>}
                </div>
                <div>
                  {s.emotion && <span className="tag">{s.emotion}</span>}
                  {s.actionDone && <span className="tag gold">Done</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function GuideTab() {
  return (
    <div className="panel">
      <div className="mp-welcome">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/manifest-practice/cover.jpg" alt="" className="mp-welcome-cover" />
        <div className="sec-head">
          <h2>Welcome</h2>
          <p>
            Use this daily. Trust the process. Allow the hologram to form in the ether before
            demanding it appear in matter. This protocol weaves together visualization, energetic
            activation, and physical action to collapse the distance between your current reality
            and your desired future.
          </p>
        </div>
      </div>

      <div className="card">
        <h3>Module one · Preparation</h3>
        <p><strong>Create your visual anchors</strong> — images of where you live, who you&apos;re with, what you&apos;re doing and how you feel in 12 months, plus 1–3 month milestones.</p>
        <p><strong>The Blue Ink Ritual</strong> — write your vision in present tense, in blue ink on white paper. Read it aloud every morning.</p>
      </div>

      <div>
        <div className="sec-head" style={{ marginBottom: 14 }}>
          <h3 style={{ fontFamily: "var(--serif)", fontWeight: 400, fontSize: 20, margin: 0 }}>
            Module two · The daily 6-step protocol
          </h3>
        </div>
        <div className="mp-steps6">
          {STEPS.map((s, i) => (
            <div className="mp-s6" key={s.title}>
              <div
                className="mp-s6-img"
                style={{ backgroundImage: `url(/assets/manifest-practice/s${i + 1}.jpg)` }}
              />
              <span className="label">
                Step {i + 1} · {s.dur}
              </span>
              <h4>{s.title}</h4>
              <p>{s.doText}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mp-banner">
        <div
          className="mp-banner-img"
          style={{ backgroundImage: "url(/assets/manifest-practice/integ.jpg)" }}
        />
        <div className="mp-banner-body">
          <h3>Module three · Integration &amp; troubleshooting</h3>
          {FAQ.map(([q, answers]) => (
            <details className="faq" key={q}>
              <summary>{q}</summary>
              <ul>
                {answers.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>A note for you</h3>
        <p>
          This protocol is not magic in the sense of instant gratification. It is magic in the
          sense of alignment. You are learning to speak the language of the quantum field, to
          code your reality with frequency, feeling, and action. The hologram you create today is
          already forming. Trust what you cannot yet see.
        </p>
      </div>
    </div>
  );
}
