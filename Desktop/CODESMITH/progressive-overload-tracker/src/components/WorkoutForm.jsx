import { useState } from "react";

export default function WorkoutForm({ addWorkout }) {
  const [exercise, setExercise] = useState("");
  const [repsInput, setRepsInput] = useState(""); // input for each set
  const [sets, setSets] = useState([]); // store sets array
  const [date, setDate] = useState("");

  const addSet = () => {
    if (repsInput) {
      setSets([...sets, Number(repsInput)]);
      setRepsInput("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!exercise || sets.length === 0) return;

    const newWorkout = {
      id: Date.now(),
      exercise: exercise.trim(),
      sets, // array of reps per set
      date: date || new Date().toLocaleDateString(),
    };

    addWorkout(newWorkout);
    setExercise("");
    setSets([]);
    setRepsInput("");
    setDate("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl shadow-md p-4 max-w-md mx-auto mb-6"
    >
      <input
        type="text"
        placeholder="Exercise (e.g. Pull-ups)"
        value={exercise}
        onChange={(e) => setExercise(e.target.value)}
        className="border p-2 rounded w-full mb-2"
      />

      <div className="flex gap-2 mb-2">
        <input
          type="number"
          placeholder="Reps for this set"
          value={repsInput}
          onChange={(e) => setRepsInput(e.target.value)}
          className="border p-2 rounded w-full"
        />
        <button
          type="button"
          onClick={addSet}
          className="bg-green-600 text-white px-3 rounded hover:bg-green-700 transition"
        >
          Add Set
        </button>
      </div>

      {sets.length > 0 && (
        <p className="text-gray-600 mb-2">
          Current Sets: {sets.join(", ")} (Total Volume:{" "}
          {sets.reduce((a, b) => a + b, 0)})
        </p>
      )}

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="border p-2 rounded w-full mb-2"
      />

      <button
        type="submit"
        className="bg-blue-600 text-white font-semibold py-2 px-4 rounded w-full hover:bg-blue-700 transition"
      >
        Add Workout
      </button>
    </form>
  );
}
