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
      date: new Date(date).toISOString(),
    };

    onAddWorkout(newWorkout);
    setExercise("");
    setCategory("");
    setSets([]);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md mx-auto bg-white border border-gray-200 rounded-xl shadow-md p-6 space-y-5 font-sans text-gray-800"
    >
      {/* Header */}
      <div className="flex justify-center items-center gap-2 text-gray-700 mb-3">
        <h2 className="text-lg font-semibold">Add Workout</h2>
      </div>

      {/* Exercise */}
      <div>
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
          className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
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
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-600">
          Date
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
      </div>

      {/* Sets */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-600">
          Sets
        </label>
        <input
          type="number"
          value={reps}
          onChange={(e) => setReps(e.target.value)}
          onKeyDown={(e) =>
            e.key === "Enter" && (e.preventDefault(), handleAddSet())
          }
          placeholder="Reps"
          className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
        <div className="mt-2 text-sm text-gray-500">
          {sets.length > 0 ? (
            <p>🎯 Sets: {sets.join(", ")}</p>
          ) : (
            <p>No sets yet</p>
          )}
        </div>
      </div>

      {/* Button */}
      <button
        type="submit"
        className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg shadow-sm transition-colors font-medium"
      >
        Save Workout
      </button>

      {/* Footer icons */}
      <div className="flex justify-center gap-4 pt-3 text-gray-400"></div>
    </form>
  );
};

export default WorkoutForm;
