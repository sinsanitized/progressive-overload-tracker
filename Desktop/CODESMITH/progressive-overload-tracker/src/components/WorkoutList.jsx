import WorkoutCard from "./WorkoutCard";
import { calculateVolume } from "../utils/calculateVolume";

export default function WorkoutList({ workouts, deleteWorkout }) {
  const sortedWorkouts = [...workouts].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  const lastVolumePerExercise = {};

  return (
    <div className="max-w-md mx-auto">
      {sortedWorkouts.length === 0 ? (
        <p className="text-center text-gray-600">No workouts yet.</p>
      ) : (
        sortedWorkouts.map((workout) => {
          const prevVolume = lastVolumePerExercise[workout.exercise];
          const volume = calculateVolume(workout);
          lastVolumePerExercise[workout.exercise] = volume;

          return (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              previousVolume={prevVolume}
              deleteWorkout={deleteWorkout}
            />
          );
        })
      )}
    </div>
  );
}
