import React, { useState } from "react";

const WorkoutForm = ({ onAddWorkout }) => {
  const [exercise, setExercise] = useState("");
  const [category, setCategory] = useState("");
  const [sets, setSets] = useState([]);
  const [reps, setReps] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const exerciseOptions = [
    { name: "Pushup", category: "push", color: "#ef4444" },
    { name: "Pullup", category: "pull", color: "#22c55e" },
    { name: "Squat", category: "legs", color: "#f97316" },
    { name: "Hinge", category: "hinge", color: "#3b82f6" },
  ];

  const handleAddSet = () => {
    if (!reps || isNaN(reps)) return;
    setSets((prev) => [...prev, Number(reps)]);
    setReps("");
  };

  const removeSet = (index) => {
    setSets((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!exercise || !category || sets.length === 0) return;

    const newWorkout = { exercise, category, sets, date };
    onAddWorkout(newWorkout, date);

    setExercise("");
    setCategory("");
    setSets([]);
    setReps("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md mx-auto bg-white border border-gray-200 rounded-lg shadow-sm p-4 space-y-4"
    >
      <h2 className="text-lg font-semibold text-gray-700 text-center"></h2>

      {/* Exercise Buttons */}
      <div className="flex flex-wrap gap-3 justify-center">
        {exerciseOptions.map((opt) => (
          <button
            key={opt.name}
            type="button"
            onClick={() => {
              setExercise(opt.name);
              setCategory(opt.category);
            }}
            className={`px-4 py-2 rounded-lg font-semibold text-white shadow-md transition-transform transform active:scale-95 ${
              category === opt.category
                ? "ring-4 ring-offset-2 ring-gray-800 scale-105"
                : "opacity-90 hover:opacity-100"
            }`}
            style={{ backgroundColor: opt.color }}
          >
            {opt.name}
          </button>
        ))}
      </div>

      {/* Date */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-600">
          Date
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
        />
      </div>

      {/* Sets Input */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-600">
          Sets (Reps)
        </label>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            placeholder="Reps"
            className="w-20 border rounded px-2 py-1 text-center"
            onKeyDown={(e) =>
              e.key === "Enter" && (e.preventDefault(), handleAddSet())
            }
          />
          <button
            type="button"
            onClick={handleAddSet}
            className="bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500 transition"
          >
            Add Set
          </button>
        </div>

        {/* Display sets as small chips */}
        <div className="flex flex-wrap gap-1 mt-2">
          {sets.map((s, i) => (
            <div
              key={i}
              className="bg-gray-200 px-2 py-1 rounded-full flex items-center gap-1"
            >
              {s}
              <button
                type="button"
                onClick={() => removeSet(i)}
                className="text-xs text-red-500 font-bold"
              >
                ×
              </button>
            </div>
          ))}
          {sets.length === 0 && (
            <p className="text-xs text-gray-500 italic">
              No sets yet. Get moving 💪
            </p>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full bg-gray-400 hover:bg-gray-500 text-white py-2 rounded-md font-medium transition-colors"
      >
        Save Workout
      </button>
    </form>
  );
};

export default WorkoutForm;
