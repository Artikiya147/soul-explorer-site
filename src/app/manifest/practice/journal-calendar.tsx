"use client";

import { useState } from "react";
import { SessionEntry } from "@/lib/manifestation";
import { INTENSITY_LABELS } from "./steps-data";

type DaySummary = { practiced: boolean; maxIntensity: number; actionDone: boolean };

function ymd(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function JournalCalendar({
  sessions,
  startDate,
}: {
  sessions: SessionEntry[];
  startDate: string;
}) {
  const [selDay, setSelDay] = useState<string | null>(null);

  const byDay = new Map<string, DaySummary>();
  for (const s of sessions) {
    const day = s.day;
    const prev = byDay.get(day) ?? { practiced: false, maxIntensity: 0, actionDone: false };
    byDay.set(day, {
      practiced: true,
      maxIntensity: Math.max(prev.maxIntensity, s.intensity ?? 0),
      actionDone: prev.actionDone || s.actionDone,
    });
  }

  const today = ymd(new Date());
  const sd = new Date(startDate + "T00:00:00");

  const months = [];
  for (let m = 0; m < 12; m++) {
    const first = new Date(sd.getFullYear(), sd.getMonth() + m, 1);
    const dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const lead = (first.getDay() + 6) % 7;
    const cells: React.ReactNode[] = [];
    let count = 0;

    for (let k = 0; k < lead; k++) cells.push(<span key={`pad-${k}`} className="mp-day mp-day-pad" />);

    for (let d = 1; d <= dim; d++) {
      const date = new Date(first.getFullYear(), first.getMonth(), d);
      const ds = ymd(date);
      const e = byDay.get(ds);
      const before = ds < startDate && m === 0;
      const future = ds > today;
      let cls = "mp-day";
      if (future || before) {
        cls += " mp-day-future";
      } else if (e?.practiced) {
        count++;
        cls += e.maxIntensity >= 4 ? " mp-day-l3" : e.maxIntensity >= 2 ? " mp-day-l2" : " mp-day-l1";
      }
      if (e?.actionDone) cls += " mp-day-act";
      if (ds === today) cls += " mp-day-today";
      if (ds === selDay) cls += " mp-day-sel";

      cells.push(
        <button
          key={ds}
          type="button"
          className={cls}
          disabled={future || before}
          aria-label={ds}
          onClick={() => setSelDay(ds)}
        />
      );
    }

    months.push(
      <div className="mp-month" key={m}>
        <h4>
          <span>
            Month {m + 1} · {first.toLocaleDateString("en-GB", { month: "short", year: "2-digit" })}
          </span>
          <em>{count || ""}</em>
        </h4>
        <div className="mp-mgrid">{cells}</div>
      </div>
    );
  }

  const selEntry = selDay ? byDay.get(selDay) : null;

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="mp-legend">
          <span>
            <i style={{ background: "var(--lavender-deep)" }} /> Practised (deeper = stronger summit)
          </span>
          <span>
            <i style={{ background: "var(--taupe-deep)", borderRadius: "50%", width: 8, height: 8 }} /> Action taken
          </span>
          <span>
            <i style={{ outline: "1.5px solid var(--taupe-deep)", background: "transparent" }} /> Today
          </span>
        </div>
      </div>
      <div className="mp-months">{months}</div>
      {selDay && (
        <div className="mp-day-detail">
          <span className="mp-klabel">{selDay}</span>
          {selEntry?.practiced ? (
            <p>
              I practised the protocol
              {selEntry.maxIntensity ? ` · ${INTENSITY_LABELS[selEntry.maxIntensity - 1]}` : ""}
              {selEntry.actionDone ? " · action done" : ""}
            </p>
          ) : (
            <p className="mp-hint">Nothing logged for this day yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
