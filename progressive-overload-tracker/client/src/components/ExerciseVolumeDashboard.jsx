import { useState } from "react";
import VolumeChart from "./VolumeChart";

function ExerciseVolumeDashboard({ workouts }) {
  const [period, setPeriod] = useState("month"); // default view

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-4">Progressive Overload Tracker</h1>

      {/* Toggle buttons */}
      <div className="flex gap-2 mb-6">
        {["day", "month", "year"].map((p) => (
          <button
            key={p}
            className={`px-4 py-2 rounded font-semibold ${
              period === p
                ? "bg-blue-500 text-white"
                : "bg-gray-200 text-gray-800 hover:bg-gray-300"
            }`}
            onClick={() => setPeriod(p)}
          >
            {p === "day" ? "Daily" : p === "month" ? "Monthly" : "Yearly"}
          </button>
        ))}
      </div>

      {/* Volume charts */}
      <VolumeChart workouts={workouts} period={period} />
    </div>
  );
}

export default ExerciseVolumeDashboard;
