import Workout from "../models/workoutModel.js";

// Helper to categorize exercises
const categorizeExercise = (exercise) => {
  const name = exercise.toLowerCase();
  if (
    name.includes("pull") ||
    name.includes("chin") ||
    name.includes("row") ||
    name.includes("lat")
  )
    return "Pull";
  if (
    name.includes("push") ||
    name.includes("dip") ||
    name.includes("press") ||
    name.includes("bench")
  )
    return "Push";
  if (
    name.includes("squat") ||
    name.includes("deadlift") ||
    name.includes("lunge") ||
    name.includes("leg")
  )
    return "Legs";
  return "Other";
};

// 📦 GET all workouts (sorted, grouped, compared)
export const getWorkouts = async (req, res) => {
  try {
    // Get workouts sorted by date (newest first)
    const workouts = await Workout.find().sort({ date: 1 });

    // Group workouts by exercise name
    const grouped = {};
    for (const w of workouts) {
      const cat = categorizeExercise(w.exercise);
      if (!grouped[cat]) grouped[cat] = {};
      if (!grouped[cat][w.exercise]) grouped[cat][w.exercise] = [];
      grouped[cat][w.exercise].push(w);
    }

    // Compute comparisons: last workout vs previous, last month
    const now = new Date();
    const lastMonth = new Date(now);
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const summary = {};

    for (const [category, exercises] of Object.entries(grouped)) {
      summary[category] = {};

      for (const [exercise, history] of Object.entries(exercises)) {
        const sortedHistory = history.sort(
          (a, b) => new Date(a.date) - new Date(b.date)
        );

        const lastWorkout = sortedHistory[sortedHistory.length - 1];
        const prevWorkout =
          sortedHistory.length > 1
            ? sortedHistory[sortedHistory.length - 2]
            : null;

        const lastMonthWorkouts = sortedHistory.filter(
          (w) => new Date(w.date) > lastMonth
        );

        const totalLast = lastWorkout.sets.reduce((a, b) => a + b, 0);
        const totalPrev = prevWorkout
          ? prevWorkout.sets.reduce((a, b) => a + b, 0)
          : totalLast;
        const totalMonth = lastMonthWorkouts.reduce(
          (sum, w) => sum + w.sets.reduce((a, b) => a + b, 0),
          0
        );

        const diffLast = totalLast - totalPrev;
        const diffMonth =
          totalMonth -
          sortedHistory
            .filter((w) => new Date(w.date) <= lastMonth)
            .reduce((sum, w) => sum + w.sets.reduce((a, b) => a + b, 0), 0);

        summary[category][exercise] = {
          last: totalLast,
          prev: totalPrev,
          monthTotal: totalMonth,
          diffLast,
          diffMonth,
        };
      }
    }

    res.status(200).json({ workouts, summary });
  } catch (err) {
    console.error("❌ Error fetching workouts:", err);
    res.status(500).json({ error: "Server error fetching workouts" });
  }
};

// ➕ POST a new workout
export const createWorkout = async (req, res) => {
  try {
    const { exercise, sets, date } = req.body;

    if (!exercise || !Array.isArray(sets) || sets.length === 0) {
      return res.status(400).json({ error: "Invalid workout data" });
    }

    const workout = new Workout({
      exercise,
      sets,
      date: date || new Date().toISOString().split("T")[0],
    });

    await workout.save();
    res.status(201).json(workout);
  } catch (err) {
    console.error("❌ Error creating workout:", err);
    res.status(500).json({ error: "Server error creating workout" });
  }
};
