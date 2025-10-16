import { useEffect, useState } from "react";
import axios from "axios";
import WorkoutForm from "./components/WorkoutForm";
import ExerciseProgress from "./components/ExerciseProgress";
import VolumeChart from "./components/VolumeChart";

function App() {
  const [workouts, setWorkouts] = useState([]);

  useEffect(() => {
    fetchWorkouts();
  }, []);

  const fetchWorkouts = async () => {
    try {
      const res = await axios.get("http://localhost:5500/api/workouts");
      setWorkouts(res.data);
    } catch (err) {
      console.error("Error fetching workouts:", err);
    }
  };

  const addWorkout = async (newWorkout) => {
    try {
      const res = await axios.post(
        "http://localhost:5500/api/workouts",
        newWorkout
      );
      setWorkouts((prev) => [...prev, res.data]);
    } catch (err) {
      console.error("Error adding workout:", err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4 text-center">
        📈 Progressive Overload Tracker
      </h1>
      <WorkoutForm addWorkout={addWorkout} />
      <ExerciseProgress workouts={workouts} />
      <VolumeChart workouts={workouts} />
    </div>
  );
}

export default App;
