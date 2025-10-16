import WorkoutForm from "./components/WorkoutForm";
import WorkoutList from "./components/WorkoutList";
import ExerciseProgress from "./components/ExerciseProgress";
import useLocalStorage from "./hooks/useLocalStorage";

export default function App() {
  const [workouts, setWorkouts] = useLocalStorage("workouts", []);

  const addWorkout = (workout) => {
    setWorkouts([workout, ...workouts]);
  };

  const deleteWorkout = (id) => {
    setWorkouts(workouts.filter((w) => w.id !== id));
  };

  // Get unique exercises
  const exercises = Array.from(new Set(workouts.map((w) => w.exercise)));

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold text-center text-blue-600 mb-6">
        Progressive Overload Tracker
      </h1>

      {/* Add new workout */}
      <WorkoutForm addWorkout={addWorkout} />

      {/* List of all workouts */}
      <WorkoutList workouts={workouts} deleteWorkout={deleteWorkout} />

      {/* Charts per exercise */}
      {exercises.map((exercise) => (
        <ExerciseProgress
          key={exercise}
          workouts={workouts}
          exercise={exercise}
        />
      ))}
    </div>
  );
}
