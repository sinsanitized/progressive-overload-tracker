import React, { useEffect, useState } from "react";
import WorkoutForm from "./components/WorkoutForm";
import DailyStriker from "./components/DailyStriker";
import HighStrikerDashboard from "./components/HighStrikerDashboard";

// --- Helper function to categorize exercises ---
function categorizeExercise(exercise) {
  const ex = exercise.toLowerCase();
  if (ex.includes("push")) return "push";
  if (ex.includes("pull")) return "pull";
  if (ex.includes("squat") || ex.includes("leg")) return "legs";
  if (ex.includes("hinge")) return "hinge";
  return "other";
}

// --- App Component ---
const App = () => {
  // 1️⃣ Flat array for DailyStriker
  const [rawData, setRawData] = useState([]);

  // 2️⃣ Grouped by category for HighStrikerDashboard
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

        // Flatten into one array for DailyStriker
        const flat = Object.entries(data || {}).flatMap(([cat, arr]) =>
          arr.map((w) => ({ ...w, category: cat }))
        );

        setRawData(flat);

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
  const handleAddWorkout = async (workout) => {
    try {
      const saved = {
        ...workout,
        category: categorizeExercise(workout.exercise),
      };

      // Send to backend (optional)
      // await fetch("http://localhost:5500/api/workouts", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(saved),
      // });

      // Update flat array for DailyStriker
      setRawData((prev) => [...prev, saved]);

      // Update grouped state for HighStrikerDashboard
      setWorkoutsByCategory((prev) => {
        const updated = { ...prev };
        if (!updated[saved.category]) updated[saved.category] = [];
        updated[saved.category].push(saved);
        return updated;
      });
    } catch (err) {
      console.error("Error adding workout:", err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6">
      <WorkoutForm onAddWorkout={handleAddWorkout} />

      {/* Flat list graph */}
      <DailyStriker workouts={rawData} />

      {/* Category-based daily tower dashboard */}
      <HighStrikerDashboard workouts={workoutsByCategory} />
    </div>
  );
};

export default App;
