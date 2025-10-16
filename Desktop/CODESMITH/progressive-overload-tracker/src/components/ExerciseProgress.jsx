import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { calculateVolume } from "../utils/calculateVolume";

/**
 * Props:
 * - workouts: array of all workouts
 * - exercise: string, name of the exercise to show progress for
 */
export default function ExerciseProgress({ workouts, exercise }) {
  // Filter workouts for this exercise and sort by date
  const exerciseWorkouts = workouts
    .filter((w) => w.exercise === exercise)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  // Prepare chart data with previousVolume to determine color
  const data = exerciseWorkouts.map((w, index) => {
    const volume = calculateVolume(w);
    const prevVolume =
      index > 0 ? calculateVolume(exerciseWorkouts[index - 1]) : undefined;

    let status;
    if (prevVolume === undefined) status = "new"; // first session
    else if (volume > prevVolume) status = "up";
    else if (volume < prevVolume) status = "down";
    else status = "same";

    return {
      date: new Date(w.date).toLocaleDateString("en-US"),
      volume,
      status,
    };
  });

  if (data.length === 0)
    return <p className="text-center text-gray-500">No data for {exercise}</p>;

  // Function to set line color based on status
  const getLineColor = (index) => {
    if (index === 0) return "#888888"; // gray for first session
    const status = data[index].status;
    if (status === "up") return "#16a34a"; // green
    if (status === "same") return "#3b82f6"; // blue
    if (status === "down") return "#dc2626"; // red
    return "#888888";
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-4 mb-6">
      <h2 className="text-xl font-semibold mb-3 text-center">
        {exercise} Progress
      </h2>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          {data.map((d, index) => (
            <Line
              key={index}
              type="monotone"
              dataKey="volume"
              stroke={getLineColor(index)}
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              isAnimationActive={false} // so colors update immediately
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
