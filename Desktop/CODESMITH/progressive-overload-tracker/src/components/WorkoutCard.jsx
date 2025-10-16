import { calculateVolume } from "../utils/calculateVolume";

export default function WorkoutCard({
  workout,
  previousVolume,
  deleteWorkout,
}) {
  const volume = calculateVolume(workout);
  let progressSymbol = "🆕"; //first session

  if (previousVolume !== undefined) {
    if (volume > previousVolume) progressSymbol = "⬆️"; //increase
    else if (volume < previousVolume) progressSymbol = "⬇️"; //  decrease
    else progressSymbol = "➖"; //same
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 mb-3">
      <div className="flex justify-between items-center mb-2">
        <p className="font-semibold">{workout.exercise}</p>
        <button
          onClick={() => deleteWorkout(workout.id)}
          className="text-red-500 hover:text-red-700 font-bold"
        >
          ✕
        </button>
      </div>

      <p className="text-sm text-gray-500">
        Sets: {workout.sets.join(", ")} → Total Volume:{" "}
        <strong>{volume}</strong>
      </p>
      <p className="text-xs text-gray-400">
        {new Date(workout.date).toLocaleDateString("en-US")}
      </p>

      <p className="mt-1 text-lg">{progressSymbol}</p>
    </div>
  );
}
