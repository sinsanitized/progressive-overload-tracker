import React, { useEffect, useState } from "react";
import WorkoutForm from "./components/WorkoutForm";
import HighStrikerDashboard from "./components/HighStrikerDashboard";

// --- Helper to categorize exercises ---
function categorizeExercise(exercise) {
  const ex = exercise.toLowerCase();
  if (ex.includes("push")) return "push";
  if (ex.includes("pull")) return "pull";
  if (ex.includes("squat") || ex.includes("leg")) return "legs";
  if (ex.includes("hinge")) return "hinge";
  return "other";
}

const App = () => {
  const [workoutsByCategory, setWorkoutsByCategory] = useState({
    push: [],
    pull: [],
    legs: [],
    hinge: [],
    other: [],
  });

  // Fetch workouts from backend
  useEffect(() => {
    const fetchWorkouts = async () => {
      try {
        const res = await fetch("http://localhost:5500/api/workouts");
        const data = await res.json();

        // Ensure grouped object has all keys
        const grouped = { push: [], pull: [], legs: [], hinge: [], other: [] };
        Object.entries(data || {}).forEach(([cat, arr]) => {
          grouped[cat] = arr;
        });
        setWorkoutsByCategory(grouped);
      } catch (err) {
        console.error("Error fetching workouts:", err);
      }
    };

    fetchWorkouts();
  }, []);

  // Handle adding a new workout
  const handleAddWorkout = (workout) => {
    const saved = {
      ...workout,
      category: categorizeExercise(workout.exercise),
    };

    setWorkoutsByCategory((prev) => {
      const updated = { ...prev };
      if (!updated[saved.category]) updated[saved.category] = [];
      updated[saved.category].push(saved);
      return updated;
    });
  };

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6">
      <WorkoutForm onAddWorkout={handleAddWorkout} />

      {/* High Striker Dashboard */}
      <div className="overflow-x-auto">
        <HighStrikerDashboard workouts={workoutsByCategory} />
      </div>
    </div>
  );
};

export default App;
