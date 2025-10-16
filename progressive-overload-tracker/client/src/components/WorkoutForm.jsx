import { useState } from "react";

function WorkoutForm({ addWorkout }) {
  const [exercise, setExercise] = useState("");
  const [reps, setReps] = useState("");
  const [date, setDate] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!exercise || !reps) return;

    addWorkout({
      exercise,
      reps: parseInt(reps),
      date: date || new Date().toISOString().split("T")[0],
    });

    setExercise("");
    setReps("");
    setDate("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 bg-gray-800 p-4 rounded-xl"
    >
      <input
        type="text"
        placeholder="Exercise"
        value={exercise}
        onChange={(e) => setExercise(e.target.value)}
        className="p-2 rounded text-black"
      />
      <input
        type="number"
        placeholder="Reps"
        value={reps}
        onChange={(e) => setReps(e.target.value)}
        className="p-2 rounded text-black"
      />
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="p-2 rounded text-black"
      />
      <button className="bg-green-500 hover:bg-green-600 p-2 rounded font-semibold">
        Add Set
      </button>
    </form>
  );
}

export default WorkoutForm;
