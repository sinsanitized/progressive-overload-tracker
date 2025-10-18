import { useEffect, useState } from "react";
import ExerciseProgress from "./components/ExerciseProgress";
import WorkoutForm from "./components/WorkoutForm";

function App() {
  const [workouts, setWorkouts] = useState(null);

  useEffect(() => {
    async function fetchWorkouts() {
      try {
        const res = await fetch("http://localhost:5500/api/workouts");
        const data = await res.json();
        console.log("Fetched workouts:", data);
        setWorkouts(data);
      } catch (err) {
        console.error("Error fetching workouts:", err);
      }
    }

    fetchWorkouts();
  }, []);

  const addWorkout = (newWorkout) => {
    setWorkouts((prev) => {
      if (!prev) return { [newWorkout.category]: [newWorkout] };
      const updated = { ...prev };
      if (!updated[newWorkout.category]) updated[newWorkout.category] = [];
      updated[newWorkout.category].push(newWorkout);
      return updated;
    });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto text-center">
      <h1 className="text-2xl font-bold mb-4">Progressive Overload Tracker</h1>
      <WorkoutForm addWorkout={addWorkout} />
      {workouts ? (
        <ExerciseProgress workouts={workouts} />
      ) : (
        <p>No workout data available.</p>
      )}
    </div>
  );
}

export default App;
