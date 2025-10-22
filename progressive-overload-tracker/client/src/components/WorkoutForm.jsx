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
      className="p-4 bg-white rounded-2xl shadow-md space-y-4 border"
    >
      <h2 className="text-lg font-bold">Add Workout</h2>

      <div>
        <label className="block text-sm font-medium mb-1">Exercise</label>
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
          className="w-full border rounded p-2"
        >
          <option value="">Select Exercise</option>
          {exerciseOptions.map((opt) => (
            <option key={opt.name} value={opt.name}>
              {opt.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border rounded p-2"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Sets (enter reps, press Enter)
        </label>
        <input
          type="number"
          value={reps}
          onChange={(e) => setReps(e.target.value)}
          onKeyDown={(e) =>
            e.key === "Enter" && (e.preventDefault(), handleAddSet())
          }
          placeholder="Reps"
          className="w-full border rounded p-2"
        />
        <div className="mt-2 text-sm text-gray-600">
          {sets.length > 0 ? (
            <p>Added sets: {sets.join(", ")} reps</p>
          ) : (
            <p>No sets yet</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-green-500 text-white py-2 rounded-lg font-semibold"
      >
        Save Workout
      </button>
    </form>
  );
};

export default WorkoutForm;
