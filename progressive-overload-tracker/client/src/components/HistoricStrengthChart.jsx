import React, { useMemo } from "react";

const COLORS = {
  push: "#ef4444", // red
  pull: "#22c55e", // green
  legs: "#f97316", // orange
  hinge: "#3b82f6", // blue
};

const HistoricStrengthChart = ({ workouts = [], goals = {}, days = 14 }) => {
  const dataByCategory = useMemo(() => {
    const map = { push: {}, pull: {}, legs: {}, hinge: {} };
    workouts.forEach((w) => {
      const day = w.date.slice(0, 10);
      const cat = w.category;
      if (!map[cat][day]) map[cat][day] = 0;
      map[cat][day] += w.reps || 0;
    });
    return map;
  }, [workouts]);

  const today = new Date();
  const pastDays = [...Array(days)].map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (days - 1 - i));
    return d.toISOString().slice(0, 10);
  });

  return (
    <div className="grid grid-cols-4 gap-6 mt-8">
      {Object.keys(COLORS).map((cat) => {
        const color = COLORS[cat];
        const dailyData = pastDays.map((d) => dataByCategory[cat][d] || 0);
        const goal = goals[cat] || 100;
        const maxVal = Math.max(goal, ...dailyData);

        return (
          <div key={cat} className="flex flex-col items-center">
            <h3 className="text-sm font-bold mb-1 capitalize">{cat}</h3>

            {/* Sparkline container */}
            <div className="relative flex items-end justify-between w-full h-24 bg-neutral-200 rounded-xl overflow-hidden">
              {dailyData.map((val, i) => {
                const height = (val / maxVal) * 100;
                const hitGoal = val >= goal;
                return (
                  <div
                    key={i}
                    className="flex-1 mx-[1px] flex flex-col items-center justify-end"
                  >
                    <div
                      style={{
                        height: `${height}%`,
                        backgroundColor: color,
                        borderRadius: "4px 4px 0 0",
                        width: "100%",
                      }}
                    />
                    {hitGoal && <div className="text-[10px] mt-1">🎯</div>}
                  </div>
                );
              })}

              {/* Goal line */}
              <div
                className="absolute left-0 right-0 border-t-2 border-dashed"
                style={{
                  borderColor: color,
                  bottom: `${(goal / maxVal) * 100}%`,
                }}
              />
            </div>

            {/* Day markers */}
            <div className="flex justify-between w-full text-[9px] text-neutral-500 mt-1">
              <span>{pastDays[0].slice(5)}</span>
              <span>{pastDays[pastDays.length - 1].slice(5)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default HistoricStrengthChart;
