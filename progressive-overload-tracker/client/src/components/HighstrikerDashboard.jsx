import React, { useState, useMemo, useEffect } from "react";

const CATEGORIES = [
  { key: "push", label: "Push" },
  { key: "pull", label: "Pull" },
  { key: "legs", label: "Legs" },
  { key: "hinge", label: "Hinge" },
];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function daysAgo(date, n) {
  const x = new Date(date);
  x.setDate(x.getDate() - n);
  x.setHours(0, 0, 0, 0);
  return x;
}

export default function HighStrikerDashboard({ workouts = {} }) {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [bellActive, setBellActive] = useState({});

  const workoutVolume = (w) =>
    Array.isArray(w.sets)
      ? w.sets.reduce((s, v) => s + (Number(v) || 0), 0)
      : 0;

  const perCategoryDayTotals = useMemo(() => {
    const out = {};
    CATEGORIES.forEach((c) => (out[c.key] = {}));
    Object.entries(workouts).forEach(([catKey, arr]) => {
      if (!Array.isArray(arr)) return;
      arr.forEach((w) => {
        if (!w?.date) return;
        const d = new Date(w.date);
        if (isNaN(d.getTime())) return;
        const iso = d.toISOString().slice(0, 10);
        const vol = workoutVolume(w);
        const key = catKey.toLowerCase();
        if (!out[key]) out[key] = {};
        if (!out[key][iso]) out[key][iso] = 0;
        out[key][iso] += vol;
      });
    });
    return out;
  }, [workouts]);

  const computed = useMemo(() => {
    const todayISO = selectedDate;
    return CATEGORIES.map((cat) => {
      const dayTotals = perCategoryDayTotals[cat.key] || {};
      const todayTotal = dayTotals[todayISO] || 0;

      const lastNDays = 7;
      const dailyVals = [];
      for (let i = 1; i <= lastNDays; i++) {
        const d = daysAgo(todayISO, i);
        const iso = d.toISOString().slice(0, 10);
        const v = dayTotals[iso] || 0;
        if (v > 0) dailyVals.push(v);
      }

      let goal =
        dailyVals.length >= 2
          ? Math.round(dailyVals.reduce((a, b) => a + b, 0) / dailyVals.length)
          : 0;

      const percent =
        goal === 0 ? 0 : clamp(Math.round((todayTotal / goal) * 100), 0, 200);

      return {
        key: cat.key,
        label: cat.label,
        today: todayTotal,
        goal,
        achieved: goal > 0 && todayTotal >= goal,
        percent,
      };
    });
  }, [perCategoryDayTotals, selectedDate]);

  // Trigger bell animation when goal is achieved
  useEffect(() => {
    const newBellState = {};
    computed.forEach((c) => {
      newBellState[c.key] = c.achieved;
    });
    setBellActive(newBellState);

    const timeout = setTimeout(() => setBellActive({}), 1000);
    return () => clearTimeout(timeout);
  }, [computed]);

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-bold">Daily High-Striker Progress</h2>
        <div className="flex items-center gap-3">
          <label className="text-sm">Day:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>
      </div>

      {/* High-Striker Bars */}
      <div className="flex gap-6 items-end justify-center h-[280px]">
        {computed.map((c) => (
          <div key={c.key} className="flex flex-col items-center">
            <div style={{ width: 48, height: 280, position: "relative" }}>
              {/* Goal line */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: `${clamp(c.percent - 1, 0, 100)}%`,
                  height: 2,
                  background: "#e6eef5",
                  borderRadius: 2,
                  zIndex: 2,
                }}
              />

              {/* Bar */}
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  borderRadius: 12,
                  overflow: "hidden",
                  background: "linear-gradient(180deg,#f3f4f6,#e5e7eb)",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: `${c.percent}%`,
                    background: c.achieved
                      ? "linear-gradient(180deg,#16a34a,#22c55e)"
                      : "linear-gradient(180deg,#c7e9d0,#22c55e)",
                    borderTopLeftRadius: 12,
                    borderTopRightRadius: 12,
                    transition: "height 700ms cubic-bezier(.2,.9,.2,1)",
                  }}
                />

                {/* Bell */}
                {bellActive[c.key] && (
                  <div
                    style={{
                      position: "absolute",
                      top: -28,
                      left: "50%",
                      transform: "translateX(-50%)",
                      fontSize: 24,
                      color: "#facc15",
                      animation: "bounce 1s",
                    }}
                  >
                    🔔
                  </div>
                )}
              </div>
            </div>

            <div style={{ marginTop: 8, fontWeight: 700 }}>{c.label}</div>
            <div style={{ marginTop: 4, fontSize: 13 }}>
              {c.today}/{c.goal}
            </div>
          </div>
        ))}
      </div>

      {/* Tailwind bounce keyframes */}
      <style>
        {`
          @keyframes bounce {
            0%, 100% { transform: translateX(-50%) translateY(0); }
            50% { transform: translateX(-50%) translateY(-15px); }
          }
        `}
      </style>
    </div>
  );
}
