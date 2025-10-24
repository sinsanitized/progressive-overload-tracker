import React, { useEffect, useState } from "react";
import WorkoutForm from "./components/WorkoutForm";
import HighStrikerDashboard from "./components/HighstrikerDashboard";

// --- Helper to categorize exercises ---
function categorizeExercise(exercise) {
  const ex = exercise.toLowerCase();
  if (ex.includes("push")) return "push";
  if (ex.includes("pull")) return "pull";
  if (ex.includes("squat") || ex.includes("leg")) return "legs";
  if (ex.includes("hinge")) return "hinge";
  return "other";
}

// Helper for local YYYY-MM-DD format
const getTodayLocalISO = () => new Date().toISOString().slice(0, 10);

const App = () => {
  const [workoutsByCategory, setWorkoutsByCategory] = useState({
    push: [],
    pull: [],
    legs: [],
    hinge: [],
    other: [],
  });

  const [selectedDate, setSelectedDate] = useState(getTodayLocalISO());

  // Fetch workouts from backend
  useEffect(() => {
    const fetchWorkouts = async () => {
      try {
        const res = await fetch("http://localhost:5500/api/workouts");
        const data = await res.json();

        const grouped = { push: [], pull: [], legs: [], hinge: [], other: [] };
        Object.entries(data || {}).forEach(([cat, arr]) => {
          grouped[cat] = (arr || []).map((w) => ({
            ...w,
            date: new Date(w.date).toISOString(), // always ISO string
          }));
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
    const category = categorizeExercise(workout.exercise);
    const workoutWithCategory = { ...workout, category };

    try {
      const res = await fetch("http://localhost:5500/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workoutWithCategory),
      });

      if (!res.ok) throw new Error("Failed to save workout");

      let savedWorkout = await res.json();
      savedWorkout = {
        ...savedWorkout,
        category,
        date: savedWorkout.date
          ? new Date(savedWorkout.date).toISOString()
          : new Date().toISOString(),
      };

      // Immutable state update
      setWorkoutsByCategory((prev) => ({
        ...prev,
        [category]: [...(prev[category] || []), savedWorkout],
      }));

      // Update selected date to the workout date
      setSelectedDate(workout.date.slice(0, 10));
    } catch (err) {
      console.error("Error saving workout:", err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6">
      <WorkoutForm onAddWorkout={handleAddWorkout} />

      <div className="overflow-x-auto">
        <HighStrikerDashboard
          workouts={workoutsByCategory}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
        />
      </div>
    </div>
  );
};

export default App;
