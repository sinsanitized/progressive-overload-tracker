import React, { useMemo } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function VolumeChart({ workouts = [] }) {
  // 🧮 Map all workouts by exercise
  const dataByExercise = useMemo(() => {
    if (!Array.isArray(workouts)) return {};

    const map = {};
    workouts.forEach((w) => {
      if (!w?.exercise || !w?.sets || !w?.date) return;

      const totalReps = w.sets.reduce((a, b) => a + b, 0);
      if (!map[w.exercise]) map[w.exercise] = [];
      map[w.exercise].push({ date: w.date, totalReps, category: w.category });
    });

    // Sort by date
    Object.keys(map).forEach((ex) =>
      map[ex].sort((a, b) => new Date(a.date) - new Date(b.date))
    );

    return map;
  }, [workouts]);

  // 📅 Collect all unique date labels
  const chartLabels = useMemo(() => {
    const set = new Set();
    Object.values(dataByExercise).forEach((arr) =>
      arr.forEach((w) => set.add(new Date(w.date).toLocaleDateString()))
    );
    return Array.from(set).sort((a, b) => new Date(a) - new Date(b));
  }, [dataByExercise]);

  // 🎯 Stable weekly goal
  const goalLine = useMemo(() => {
    if (!Array.isArray(workouts) || workouts.length === 0) return 0;

    // Group workouts by ISO week number
    const weeks = {};
    workouts.forEach((w) => {
      const d = new Date(w.date);
      const year = d.getFullYear();
      const week = Math.ceil(
        ((d - new Date(year, 0, 1)) / 86400000 +
          new Date(year, 0, 1).getDay() +
          1) /
          7
      );
      const key = `${year}-W${week}`;
      const total = w.sets.reduce((a, b) => a + b, 0);
      weeks[key] = weeks[key] || { total: 0, days: new Set() };
      weeks[key].total += total;
      weeks[key].days.add(d.toDateString());
    });

    const entries = Object.entries(weeks).sort(([a], [b]) => (a > b ? 1 : -1));
    const validWeeks = entries.filter(([, { days }]) => days.size >= 3);
    if (validWeeks.length === 0) return 0;

    const lastValid = validWeeks.at(-1);
    const lastKey = lastValid[0];
    const lastIndex = entries.findIndex(([k]) => k === lastKey);
    const prevWeeks = entries.slice(0, lastIndex);

    const avgGoal =
      prevWeeks.length > 0
        ? Math.round(
            prevWeeks.reduce((sum, [, w]) => sum + w.total, 0) /
              prevWeeks.length
          )
        : Math.round(lastValid[1].total / lastValid[1].days.size);

    return avgGoal;
  }, [workouts]);

  // 🎨 Define colors for each category
  const categoryColors = {
    push: "hsl(120, 70%, 50%)",
    pull: "hsl(200, 70%, 50%)",
    legs: "hsl(30, 70%, 50%)",
    hinge: "hsl(280, 70%, 50%)",
    other: "hsl(0, 70%, 50%)",
  };

  // 📊 Build chart datasets
  const chartData = useMemo(() => {
    const datasets = Object.entries(dataByExercise)
      .map(([exercise, arr]) => {
        const category = arr[0]?.category?.toLowerCase() || "other";
        const color = categoryColors[category] || categoryColors.other;

        return {
          label: exercise,
          data: chartLabels.map((label) => {
            const found = arr.find(
              (w) => new Date(w.date).toLocaleDateString() === label
            );
            return found ? found.totalReps : 0;
          }),
          borderColor: color,
          backgroundColor: `${color}40`,
          tension: 0.3,
        };
      })
      .filter(Boolean);

    // 🟣 Add a flat goal line if we have a goal
    if (goalLine > 0 && chartLabels.length > 0) {
      datasets.push({
        label: "Goal (Weekly Avg)",
        data: chartLabels.map(() => goalLine),
        borderColor: "hsl(50, 100%, 50%)",
        borderDash: [6, 6],
        tension: 0.1,
        fill: false,
      });
    }

    return { labels: chartLabels, datasets };
  }, [dataByExercise, chartLabels, goalLine]);

  return (
    <div className="mt-6">
      <Line
        data={chartData}
        options={{
          responsive: true,
          plugins: {
            legend: { position: "top" },
            title: {
              display: true,
              text: "Workout Volume Over Time",
              font: { size: 18 },
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              title: { display: true, text: "Total Reps" },
            },
            x: { title: { display: true, text: "Date" } },
          },
        }}
      />
    </div>
  );
}

export default VolumeChart;
