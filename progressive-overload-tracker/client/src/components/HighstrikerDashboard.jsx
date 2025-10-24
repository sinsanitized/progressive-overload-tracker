import React, { useMemo } from "react";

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

export default function HighStrikerDashboard({
  workouts = {},
  selectedDate,
  setSelectedDate,
}) {
  const workoutVolume = (w) =>
    Array.isArray(w.sets)
      ? w.sets.reduce((s, v) => s + (Number(v) || 0), 0)
      : 0;

  // Compute per-category day totals
  const perCategoryDayTotals = useMemo(() => {
    const out = {};
    CATEGORIES.forEach((c) => (out[c.key] = {}));

    Object.entries(workouts).forEach(([catKey, arr]) => {
      if (!Array.isArray(arr)) return;
      if (!out[catKey]) out[catKey] = {};

      arr.forEach((w) => {
        if (!w?.date) return;
        const iso =
          typeof w.date === "string"
            ? w.date.slice(0, 10)
            : w.date instanceof Date
            ? w.date.toISOString().slice(0, 10)
            : null;
        if (!iso) return;
        const vol = workoutVolume(w);
        out[catKey][iso] = (out[catKey][iso] || 0) + vol;
      });
    });

    return out;
  }, [workouts]);

  // Compute today's progress per category
  const computed = useMemo(() => {
    const todayISO = selectedDate;
    return CATEGORIES.map((cat) => {
      const dayTotals = perCategoryDayTotals[cat.key] || {};
      const todayTotal = dayTotals[todayISO] || 0;

      // Compute last 7 days, include zeros
      const lastNDays = 7;
      const dailyVals = [];
      for (let i = 1; i <= lastNDays; i++) {
        const d = daysAgo(todayISO, i);
        const iso = d.toISOString().slice(0, 10);
        const v = dayTotals[iso] || 0;
        dailyVals.push(v);
      }

      // Goal = average of last 7 days, fallback to 5 if no past workouts
      const goal =
        dailyVals.length > 0
          ? Math.max(
              5, // default minimum goal
              Math.round(
                dailyVals.reduce((a, b) => a + b, 0) / dailyVals.length
              )
            )
          : 5;

      // Percent to fill bar
      const percent =
        goal === 0
          ? todayTotal * 10 // still show small bar
          : clamp(Math.round((todayTotal / goal) * 100), 0, 200);

      return {
        ...cat,
        today: todayTotal,
        goal,
        achieved: todayTotal >= goal,
        percent,
      };
    });
  }, [perCategoryDayTotals, selectedDate]);

  const bounceAnimation = {
    animation: "bounce 800ms ease-out",
  };

  return (
    <div className="max-w-5xl mx-auto p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-3">
        <h2 className="text-xl font-bold">Daily Workout Progress</h2>
        <div className="flex items-center gap-2">
          <label className="text-sm">Day:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>
      </div>

      {/* Bars */}
      <div className="flex flex-wrap justify-center gap-8">
        {computed.map((c) => (
          <div
            key={c.key}
            className="flex flex-col items-center relative w-16 sm:w-20"
          >
            {/* 🎯 emoji */}
            {c.achieved && (
              <div className="absolute -top-6 text-lg" style={bounceAnimation}>
                🎯
              </div>
            )}

            {/* Bar container */}
            <div className="w-full h-48 sm:h-56 bg-gray-200 rounded-xl relative overflow-hidden">
              {/* Animated bar */}
              <div
                className="absolute bottom-0 left-0 w-full rounded-t-xl transition-all duration-700 ease-out"
                style={{
                  height: `${c.percent}%`,
                  minHeight: "2px",
                  background: `linear-gradient(180deg, ${c.color}, ${c.color}CC)`,
                }}
              />

              {/* Grid lines */}
              {[25, 50, 75, 100].map((p) => (
                <React.Fragment key={p}>
                  <div
                    className="absolute left-0 w-full h-px bg-gray-300 opacity-60"
                    style={{ bottom: `${p}%` }}
                  />
                  <div
                    className="absolute right-[-28px] text-[10px] text-gray-500"
                    style={{ bottom: `${p}%`, transform: "translateY(50%)" }}
                  >
                    {p}%
                  </div>
                </React.Fragment>
              ))}
            </div>

            {/* Label & stats */}
            <div className="mt-2 font-semibold">{c.label}</div>
            <div className="text-xs mt-1">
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
