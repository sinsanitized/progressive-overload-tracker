import React, { useMemo } from "react";

const CATEGORIES = [
  { key: "push", label: "Push", color: "#ef4444" }, // red
  { key: "pull", label: "Pull", color: "#22c55e" }, // green
  { key: "legs", label: "Legs", color: "#f97316" }, // orange
  { key: "hinge", label: "Hinge", color: "#3b82f6" }, // blue
];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export default function HighStrikerDashboard({
  workouts = {},
  selectedDate,
  setSelectedDate,
}) {
  const workoutVolume = (w) =>
    Array.isArray(w.sets)
      ? w.sets.reduce((s, v) => s + (Number(v) || 0), 0)
      : 0;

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

  const computed = useMemo(() => {
    const todayISO = selectedDate;

    return CATEGORIES.map((cat) => {
      const dayTotals = perCategoryDayTotals[cat.key] || {};
      const todayTotal = dayTotals[todayISO] || 0;

      const pastVolumes = Object.entries(dayTotals)
        .filter(([dateStr]) => dateStr < todayISO)
        .map(([_, vol]) => vol);

      const goal =
        pastVolumes.length > 0
          ? Math.max(
              5,
              Math.round(
                pastVolumes.reduce((a, b) => a + b, 0) / pastVolumes.length
              )
            )
          : 5;

      const percent =
        goal === 0
          ? todayTotal * 10
          : clamp(Math.round((todayTotal / goal) * 100), 0, 200);

      const setsArray = Array.isArray(workouts[cat.key])
        ? workouts[cat.key]
            .filter((w) => {
              const iso =
                typeof w.date === "string"
                  ? w.date.slice(0, 10)
                  : w.date instanceof Date
                  ? w.date.toISOString().slice(0, 10)
                  : null;
              return iso === todayISO;
            })
            .flatMap((w) => w.sets.map((v) => Number(v) || 0))
        : [];

      const setsString =
        setsArray.length > 0 ? setsArray.join(" + ") + " = " + todayTotal : "";

      return {
        ...cat,
        today: todayTotal,
        goal,
        achieved: todayTotal >= goal,
        percent,
        setsString,
      };
    });
  }, [perCategoryDayTotals, workouts, selectedDate]);

  return (
    <div className="max-w-5xl mx-auto p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between mb-10 sm:gap-6 gap-3">
        <h2 className="text-xl font-bold">Daily Workout Progress</h2>
        <div className="flex items-center gap-4 sm:gap-6">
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
            className="flex flex-col items-center relative w-20 sm:w-28"
          >
            {/* 🎯 emoji if goal achieved - subtle bounce */}
            {c.achieved && (
              <div className="absolute -top-6 text-lg animate-target-bounce">
                🎯
              </div>
            )}

            {/* Bar container */}
            <div className="w-full h-48 sm:h-64 bg-gray-200 rounded-xl relative overflow-hidden">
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

              {/* Goal marker as 🔥 emoji */}
              <div
                className="absolute left-1/2"
                style={{
                  bottom: `${(c.goal / Math.max(c.today, c.goal)) * 100}%`,
                  transform: "translateX(-50%)",
                }}
              >
                <div
                  className={`text-xl ${
                    c.achieved ? "animate-fire-bounce" : ""
                  }`}
                >
                  🔥
                </div>
              </div>
            </div>

            {/* Label & stats */}
            <div className="mt-2 font-semibold">{c.label}</div>
            <div className="text-xs mt-1">
              {c.today}/{c.goal}
            </div>
            {/* Sets math underneath each bar */}
            <div className="text-[10px] mt-1 text-gray-600 text-center break-words max-w-full">
              {c.setsString}
            </div>
          </div>
        ))}
      </div>

      {/* Animations */}
      <style>
        {`
          /* Fire animation */
          @keyframes fire-bounce {
            0% { transform: translateY(0) scale(1); }
            20% { transform: translateY(-3px) scale(1.1); }
            40% { transform: translateY(-6px) scale(1.15); }
            60% { transform: translateY(-3px) scale(1.1); }
            80% { transform: translateY(0) scale(1.05); }
            100% { transform: translateY(0) scale(1); }
          }

          .animate-fire-bounce {
            animation: fire-bounce 1s ease-in-out infinite;
          }

          /* 🎯 target bounce */
          @keyframes target-bounce {
            0% { transform: translateY(0) scale(1); }
            25% { transform: translateY(-6px) scale(1.1); }
            50% { transform: translateY(0) scale(1); }
            75% { transform: translateY(-3px) scale(1.05); }
            100% { transform: translateY(0) scale(1); }
          }

          .animate-target-bounce {
            animation: target-bounce 0.8s ease-out;
          }
        `}
      </style>
    </div>
  );
}
