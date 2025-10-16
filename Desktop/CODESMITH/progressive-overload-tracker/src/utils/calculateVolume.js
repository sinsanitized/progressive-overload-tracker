// sum of all reps in sets
export function calculateVolume(workout) {
  return workout.sets.reduce((total, reps) => total + reps, 0);
}
