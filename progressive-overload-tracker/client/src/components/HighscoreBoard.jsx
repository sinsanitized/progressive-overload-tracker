import React, { useMemo } from "react";

const CATEGORIES = [
  { key: "push", label: "Push", color: "#ef4444" },
  { key: "pull", label: "Pull", color: "#22c55e" },
  { key: "legs", label: "Legs", color: "#f97316" },
  { key: "hinge", label: "Hinge", color: "#3b82f6" },
];

export default function HighscoreBoard({
  workouts = {},
  onCategoryClick,
  focusedCategory,
}) {
  const totals = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const arr = Array.isArray(workouts[cat.key]) ? workouts[cat.key] : [];
      const allSets = arr.flatMap((w) => (Array.isArray(w.sets) ? w.sets : []));
      const totalReps = allSets.reduce((a, b) => a + (Number(b) || 0), 0);
      const sessions = arr.length;
      return { ...cat, totalReps, sessions };
    });
  }, [workouts]);

  return (
    <div className="max-w-5xl mx-auto mt-8 p-4">
      <h3 className="text-lg font-semibold mb-4 text-center">
        Highscore Board 🏆 (Last Month)
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {totals.map((cat) => (
          <div
            key={cat.key}
            onClick={() => onCategoryClick?.(cat.key)}
            className={`cursor-pointer border rounded-lg p-3 text-center transition-transform hover:scale-105 ${
              focusedCategory === cat.key
                ? "bg-gray-100 ring-2 ring-gray-400"
                : "bg-white"
            }`}
            style={{ borderColor: cat.color }}
          >
            <div className="font-semibold" style={{ color: cat.color }}>
              {cat.label}
            </div>
            <div className="text-sm">{cat.sessions} sessions</div>
            <div className="text-xs text-gray-600">
              {cat.totalReps} reps total
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
