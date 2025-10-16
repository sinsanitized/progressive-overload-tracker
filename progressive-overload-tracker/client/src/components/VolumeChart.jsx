import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function VolumeChart({ workouts }) {
  // filter out invalid entries
  const validWorkouts = workouts.filter(
    (w) => w.date && !isNaN(w.reps) && w.reps > 0 && w.date !== "Unknown"
  );

  if (!validWorkouts.length) return null;

  // group by exercise
  const exercises = {};
  validWorkouts.forEach(({ exercise, date, reps }) => {
    if (!exercises[exercise]) exercises[exercise] = {};
    exercises[exercise][date] = (exercises[exercise][date] || 0) + reps;
  });

  // for each exercise, create sorted data array
  const charts = Object.entries(exercises).map(([exercise, dateMap]) => {
    const data = Object.entries(dateMap)
      .map(([date, volume]) => ({ date, volume }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    // determine color based on last two points
    let color = "#0099FF"; // default blue
    if (data.length >= 2) {
      const trend = data[data.length - 1].volume - data[data.length - 2].volume;
      color = trend > 0 ? "#00FF00" : trend < 0 ? "#FF3333" : "#0099FF";
    }

    return { exercise, data, color };
  });

  return (
    <div className="mt-8 space-y-8">
      {charts.map(({ exercise, data, color }) => (
        <div key={exercise}>
          <h2 className="text-xl font-semibold mb-3">{exercise} 📊</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="volume"
                stroke={color}
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ))}
    </div>
  );
}

export default VolumeChart;
