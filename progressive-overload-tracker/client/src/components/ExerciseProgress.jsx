function ExerciseProgress({ workouts }) {
  if (!workouts.length)
    return <p className="text-center mt-4">No workouts yet.</p>;

  const grouped = workouts.reduce((acc, w) => {
    const { exercise } = w;
    acc[exercise] = acc[exercise] || [];
    acc[exercise].push(w);
    return acc;
  }, {});

  return (
    <div className="mt-6 space-y-6">
      {Object.entries(grouped).map(([exercise, sets]) => {
        const total = sets.reduce((sum, s) => sum + s.reps, 0);
        return (
          <div key={exercise} className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-xl font-bold mb-2">{exercise}</h3>
            <p>Total Volume: {total} reps</p>
          </div>
        );
      })}
    </div>
  );
}

export default ExerciseProgress;
