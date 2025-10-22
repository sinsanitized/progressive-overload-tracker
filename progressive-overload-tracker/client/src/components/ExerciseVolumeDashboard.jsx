import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
} from "recharts";

const ExerciseProgress = ({ workouts }) => {
  const [view, setView] = useState("monthly"); // "weekly", "monthly", or "all"

  if (!workouts || typeof workouts !== "object")
    return <p>No data available.</p>;

  const categories = ["push", "pull", "legs", "lower back"];

  // Helper: filter data based on current view
  const filterByView = (data) => {
    const now = new Date();
    if (view === "weekly") {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - 7);
      return data.filter((w) => new Date(w.date) >= weekStart);
    }
    if (view === "monthly") {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      return data.filter((w) => new Date(w.date) >= monthStart);
    }
    return data; // all-time
  };

  // Helper: calculate total reps (volume)
  const getTotalVolume = (data) =>
    data.reduce((sum, w) => sum + w.sets.reduce((a, b) => a + b, 0), 0);

  // Prepare chart data
  const chartData = categories.map((cat) => {
    const filtered = filterByView(workouts[cat] || []);
    const total = getTotalVolume(filtered);
    return {
      category: cat.toUpperCase(),
      total: Math.round(total),
    };
  });

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">📈 Volume Dashboard</h2>

        <select
          value={view}
          onChange={(e) => setView(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="all">All Time</option>
        </select>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="category" />
          <YAxis />
          <Tooltip formatter={(value) => `${value} reps`} />
          <Bar dataKey="total" fill="#22c55e">
            <LabelList dataKey="total" position="top" />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ExerciseProgress;
