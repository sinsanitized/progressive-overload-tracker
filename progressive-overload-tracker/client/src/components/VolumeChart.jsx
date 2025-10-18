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

function VolumeChart({ workouts }) {
  const dataByExercise = useMemo(() => {
    const map = {};
    workouts.forEach((w) => {
      const { exercise, date, sets } = w;
      const totalReps = sets.reduce((a, b) => a + b, 0);

      if (!map[exercise]) map[exercise] = [];
      map[exercise].push({ date, totalReps });
    });

    Object.keys(map).forEach((ex) =>
      map[ex].sort((a, b) => new Date(a.date) - new Date(b.date))
    );

    return map;
  }, [workouts]);

  const chartData = useMemo(() => {
    const labels = new Set();
    Object.values(dataByExercise).forEach((arr) =>
      arr.forEach((w) => labels.add(w.date))
    );

    const sortedLabels = Array.from(labels).sort(
      (a, b) => new Date(a) - new Date(b)
    );

    const datasets = Object.entries(dataByExercise).map(([ex, arr], idx) => ({
      label: ex,
      data: sortedLabels.map((label) => {
        const found = arr.find((w) => w.date === label);
        return found ? found.totalReps : 0;
      }),
      borderColor: `hsl(${(idx * 60) % 360}, 70%, 50%)`,
      backgroundColor: `hsla(${(idx * 60) % 360}, 70%, 50%, 0.5)`,
      tension: 0.3,
    }));

    return { labels: sortedLabels, datasets };
  }, [dataByExercise]);

  return (
    <div className="mt-6">
      <Line
        data={chartData}
        options={{
          responsive: true,
          plugins: {
            legend: { position: "top" },
            title: { display: true, text: `Workout Volume` },
          },
        }}
      />
    </div>
  );
}

export default VolumeChart;
