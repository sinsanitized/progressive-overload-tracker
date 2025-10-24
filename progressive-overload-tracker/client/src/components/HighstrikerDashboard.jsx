import React, { useState, useMemo } from "react";

const CATEGORIES = [
  { key: "push", label: "Push", color: "#ef4444" },
  { key: "pull", label: "Pull", color: "#22c55e" },
  { key: "legs", label: "Legs", color: "#f97316" },
  { key: "hinge", label: "Hinge", color: "#3b82f6" },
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
        ...cat,
        today: todayTotal,
        goal,
        achieved: goal > 0 && todayTotal >= goal,
        percent,
      };
    });
  }, [perCategoryDayTotals, selectedDate]);

  const bounceAnimation = {
    animation: "bounce 800ms ease-out",
  };

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-bold">Daily Workout Progress</h2>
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

      {/* Bars Container */}

      <div
        style={{
          height: 280,
          display: "flex",
          justifyContent: "flex-start",
          alignItems: "flex-end",
          gap: "4rem",
        }}
      >
        {computed.map((c) => (
          <div
            key={c.key}
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              flexShrink: 0,
            }}
          >
            {/* 🎯 emoji above bar */}
            {c.achieved && (
              <div
                style={{
                  position: "absolute",
                  bottom: "100%",
                  left: "50%",
                  transform: "translate(-50%, -10px)",
                  fontSize: 20,
                  lineHeight: 1,
                  ...bounceAnimation,
                }}
              >
                🎯
              </div>
            )}

            {/* Bar container */}
            <div
              style={{
                width: 70,
                height: 200,
                borderRadius: 12,
                background: "#f3f4f6",
                display: "flex",
                alignItems: "flex-end",
                overflow: "hidden",
                marginBottom: 6,
                position: "relative",
              }}
            >
              {/* Filled bar */}
              <div
                style={{
                  width: "100%",
                  height: `${c.percent}%`,
                  background: `linear-gradient(180deg,${c.color},${c.color}CC)`,
                  borderTopLeftRadius: 12,
                  borderTopRightRadius: 12,
                  transition: "height 700ms cubic-bezier(.2,.9,.2,1)",
                }}
              />

              {/* Grid lines */}
              {[25, 50, 75, 100].map((p) => (
                <React.Fragment key={p}>
                  <div
                    style={{
                      position: "absolute",
                      bottom: `${p}%`,
                      left: 0,
                      width: "100%",
                      height: 1,
                      background: "#d1d5db",
                      opacity: 0.6,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: `${p}%`,
                      right: -28,
                      fontSize: 10,
                      color: "#6b7280",
                      transform: "translateY(50%)",
                    }}
                  >
                    {p}%
                  </div>
                </React.Fragment>
              ))}
            </div>

            {/* Label & stats */}
            <div style={{ marginTop: 8, fontWeight: 700 }}>{c.label}</div>
            <div style={{ marginTop: 4, fontSize: 13 }}>
              {c.today}/{c.goal}
            </div>
          </div>
        ))}
      </div>

      {/* Bounce keyframes */}
      <style>
        {`
          @keyframes bounce {
            0% { transform: translate(-50%, -10px) scale(1); }
            25% { transform: translate(-50%, -20px) scale(1.1); }
            50% { transform: translate(-50%, -10px) scale(1); }
            75% { transform: translate(-50%, -15px) scale(1.05); }
            100% { transform: translate(-50%, -10px) scale(1); }
          }
        `}
      </style>
    </div>
  );
}
