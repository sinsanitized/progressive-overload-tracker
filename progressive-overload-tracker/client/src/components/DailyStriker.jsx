import React, { useMemo } from "react";

const COLORS = {
  push: "bg-red-500",
  pull: "bg-blue-500",
  legs: "bg-green-500",
  hinge: "bg-yellow-400",
};

const DailyStriker = ({ workouts, goals = {} }) => {
  const todayStr = new Date().toISOString().split("T")[0];

  const todayData = useMemo(() => {
    const totals = { push: 0, pull: 0, legs: 0, hinge: 0 };

    workouts.forEach((w) => {
      const wDate = new Date(w.date).toISOString().split("T")[0];
      if (wDate === todayStr) {
        const reps = Array.isArray(w.sets)
          ? w.sets.reduce((sum, s) => sum + (s.reps || 0), 0)
          : 0;
        const cat = w.category || "hinge";
        totals[cat] += reps;
      }
    });

    return Object.keys(totals).map((cat) => ({
      category: cat,
      reps: totals[cat],
      goal: goals[cat] || 0,
    }));
  }, [workouts, todayStr, goals]);

  const maxReps = Math.max(
    ...todayData.map((d) => Math.max(d.reps, d.goal)),
    1
  );

  // Compute max goal to place horizontal goal line
  const maxGoalPercent =
    (Math.max(...todayData.map((d) => d.goal)) / maxReps) * 100;

  return (
    <div className="relative flex justify-center items-end gap-6 mt-6 h-64">
      {/* Global horizontal goal line */}
      <div
        className="absolute left-0 right-0 h-0.5 bg-gray-700"
        style={{ bottom: `${maxGoalPercent}%` }}
      />

      {todayData.map((d) => {
        const percent = (d.reps / maxReps) * 100;
        const achieved = d.goal > 0 && d.reps >= d.goal;

        return (
          <div
            key={d.category}
            className="flex flex-col items-center relative w-16"
          >
            {/* Track with fixed height */}
            <div className="w-full h-52 bg-gray-200 rounded-t-lg relative flex items-end">
              {/* Bar */}
              <div
                className={`${
                  COLORS[d.category]
                } w-full rounded-t-lg transition-all duration-500`}
                style={{ height: `${percent}%` }}
              >
                {achieved && (
                  <div className="absolute -top-6 w-full text-center text-xl">
                    🎯
                  </div>
                )}
              </div>
            </div>

            {/* Reps */}
            <div className="mt-2 font-bold">{d.reps}</div>

            {/* Category */}
            <div className="mt-1 text-xs uppercase">{d.category}</div>
          </div>
        );
      })}
    </div>
  );
};

export default DailyStriker;
