import React, { useState } from "react";

const WorkoutForm = ({ onAddWorkout }) => {
  const [exercise, setExercise] = useState("");
  const [category, setCategory] = useState("");
  const [sets, setSets] = useState([]);
  const [reps, setReps] = useState("");
  const [date, setDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );

  const exerciseOptions = [
    { name: "Pushup", category: "push" },
    { name: "Pullup", category: "pull" },
    { name: "Squat", category: "legs" },
    { name: "Hinge", category: "hinge" },
  ];

  const handleAddSet = () => {
    if (!reps || isNaN(reps)) return;
    setSets((prev) => [...prev, Number(reps)]);
    setReps("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!exercise || !category || sets.length === 0) return;

    const newWorkout = {
      exercise,
      category,
      sets,
      date, // YYYY-MM-DD string
    };

    onAddWorkout(newWorkout, date); // Pass date to App to update dashboard
    setExercise("");
    setCategory("");
    setSets([]);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md mx-auto bg-white border border-gray-200 rounded-lg shadow-sm p-4 space-y-3"
    >
      <h2 className="text-lg font-semibold text-gray-700 text-center">
        Progresive Overload Workout 🔥
      </h2>

      <div className="flex flex-col sm:flex-row sm:space-x-2 space-y-2 sm:space-y-0">
        {/* Exercise */}
        <div className="flex-1">
          <label className="block mb-1 text-sm font-medium text-gray-600">
            Exercise
          </label>
          <select
            value={exercise}
            onChange={(e) => {
              const selected = exerciseOptions.find(
                (opt) => opt.name === e.target.value
              );
              if (selected) {
                setExercise(selected.name);
                setCategory(selected.category);
              }
            }}
            className="w-full border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
          >
            <option value="">Select Exercise</option>
            {exerciseOptions.map((opt) => (
              <option key={opt.name} value={opt.name}>
                {opt.name}
              </option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div className="flex-1">
          <label className="block mb-1 text-sm font-medium text-gray-600">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
          />
        </div>
      </div>

      {/* Sets */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-600">
          Sets (Reps)
        </label>
        <input
          type="number"
          value={reps}
          onChange={(e) => setReps(e.target.value)}
          onKeyDown={(e) =>
            e.key === "Enter" && (e.preventDefault(), handleAddSet())
          }
          placeholder="Enter reps and press Enter"
          className="w-full border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
        />
        <div className="mt-1 text-xs text-gray-500">
          {sets.length > 0 ? (
            <p>🏋️ Sets: {sets.join(", ")}</p>
          ) : (
            <p>No Sets Yet. GET TO WORK! 💪</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-md font-medium transition-colors"
      >
        Save Workout
      </button>
    </form>
  );
};

export default WorkoutForm;
