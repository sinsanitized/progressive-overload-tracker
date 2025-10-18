import { useState } from "react";

const exercises = {
  push: [
    "Push up",
    "Pike Push up",
    "Bar Push up",
    "Archer Pushup",
    "Hindu Bar Pushup",
  ],
  pull: [
    "Pull up",
    "Neutral Pullup",
    "L-Sit Pull",
    "20lb W. Pullup",
    "Pullups",
  ],
  legs: [
    "Squats",
    "Jumping Squats",
    "Prisoner Squats",
    "Jumping Prisoner Squats",
  ],
  "lower back": ["Hinge", "Good Morning"],
};

export default function WorkoutForm({ addWorkout }) {
  const [exercise, setExercise] = useState("");
  const [newExercise, setNewExercise] = useState("");
  const [category, setCategory] = useState("push");
  const [sets, setSets] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]); // defaults to today

  const handleSetChange = (index, value) => {
    const newSets = [...sets];
    newSets[index] = Number(value);
    setSets(newSets);
  };

  const addSetField = () => setSets([...sets, 0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalExercise = exercise === "new" ? newExercise : exercise;
    if (!finalExercise || sets.length === 0) return;

    addWorkout({ exercise: finalExercise, category, sets, date });

    // Reset form
    setExercise("");
    setNewExercise("");
    setCategory("push");
    setSets([]);
    setDate(new Date().toISOString().split("T")[0]);
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded">
      <label className="block mb-2 font-semibold">
        Exercise:
        <select
          value={exercise}
          onChange={(e) => setExercise(e.target.value)}
          className="block w-full p-2 border rounded mt-1"
        >
          <option value="">Select an exercise</option>
          {Object.entries(exercises).map(([cat, exs]) => (
            <optgroup key={cat} label={cat.toUpperCase()}>
              {exs.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </optgroup>
          ))}
          <option value="new">-- Add New Exercise --</option>
        </select>
      </label>

      {exercise === "new" && (
        <div className="mb-2">
          <label className="block mb-1 font-semibold">
            New Exercise Name:
            <input
              type="text"
              value={newExercise}
              onChange={(e) => setNewExercise(e.target.value)}
              className="block w-full p-2 border rounded mt-1"
            />
          </label>

          <label className="block font-semibold">
            Category:
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="block w-full p-2 border rounded mt-1"
            >
              {Object.keys(exercises).map((cat) => (
                <option key={cat} value={cat}>
                  {cat.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      <label className="block mb-2 font-semibold">
        Date:
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="block w-full p-2 border rounded mt-1"
        />
      </label>

      <div className="mb-2">
        {sets.map((set, idx) => (
          <input
            key={idx}
            type="number"
            value={set}
            onChange={(e) => handleSetChange(idx, e.target.value)}
            placeholder={`Set ${idx + 1} reps`}
            className="block w-full p-2 border rounded mt-1"
          />
        ))}
      </div>

      <button
        type="button"
        onClick={addSetField}
        className="mr-2 px-3 py-1 bg-blue-500 text-white rounded"
      >
        Add Set
      </button>

      <button
        type="submit"
        className="px-3 py-1 bg-green-500 text-white rounded"
      >
        Add Workout
      </button>
    </form>
  );
}
