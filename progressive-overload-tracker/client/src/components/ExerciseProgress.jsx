import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";

const ExerciseProgress = ({ workouts }) => {
  if (!workouts || typeof workouts !== "object")
    return <p>No data available.</p>;

  const categories = ["push", "pull", "legs", "lower back"];
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const chartData = categories.map((category) => {
    let data = workouts[category === "lower back" ? "other" : category];

    if (!data || data.length === 0)
      return { category, latest: 0, goal: 1, diff: 0 };

    // Filter only relevant exercises for lower back
    if (category === "lower back") {
      data = data.filter(
        (w) =>
          w.exercise.toLowerCase().includes("hinge") ||
          w.exercise.toLowerCase().includes("good morning")
      );
    }

    // Filter workouts for current month
    const monthlyData = data.filter((w) => {
      const d = new Date(w.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const relevantData = monthlyData.length
      ? monthlyData
      : [data[data.length - 1]];

    const sorted = [...relevantData].sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );

    const volumes = sorted.map((w) =>
      w.sets.reduce((sum, val) => sum + val, 0)
    );

    const latest = Math.round(volumes[volumes.length - 1]);
    const previous =
      Math.round(
        volumes.slice(0, volumes.length - 1).reduce((a, b) => a + b, 0) /
          (volumes.length - 1 || 1)
      ) || 1;

    const diff = latest - previous;

    return { category, latest, goal: previous, diff };
  });

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">
        Progressive Overload Summary (Monthly Reset)
      </h2>

      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer>
          <BarChart
            layout="vertical"
            data={chartData}
            margin={{ top: 20, right: 20, bottom: 20, left: 50 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis type="category" dataKey="category" />
            <Tooltip formatter={(value) => `${value} reps`} />

            {/* Goal bars (background) */}
            <Bar dataKey="goal" fill="#e0ebf1ff" radius={[5, 5, 5, 5]} />

            {/* Latest bars (green) */}
            <Bar dataKey="latest" fill="#22c55e" radius={[5, 5, 5, 5]}>
              <LabelList
                dataKey="diff"
                position="top"
                formatter={(value) =>
                  value > 0 ? `+${value} reps to hit goal` : "Goal met"
                }
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ExerciseProgress;
