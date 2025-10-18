import express from "express";
import Workout from "../models/workoutModel.js";

const router = express.Router();

/**
 * Utility: determine the category of an exercise
 */
function categorizeExercise(exercise) {
  const ex = exercise.toLowerCase();

  if (ex.includes("push")) return "push";
  if (ex.includes("pull")) return "pull";
  if (ex.includes("squat") || ex.includes("leg")) return "legs";
  if (
    ex.includes("hinge") ||
    ex.includes("good morning") ||
    ex.includes("deadlift")
  )
    return "other";

  return "other"; // fallback
}

/**
 * GET /api/workouts
 * Fetch all workouts and group by category
 */
router.get("/", async (req, res) => {
  try {
    const workouts = await Workout.find();

    // group into categories
    const grouped = workouts.reduce(
      (acc, workout) => {
        const category = categorizeExercise(workout.exercise);

        if (!acc[category]) acc[category] = [];
        acc[category].push(workout);

        return acc;
      },
      { push: [], pull: [], legs: [], other: [] }
    );

    // optional: sort each group by date (oldest -> newest)
    for (const key of Object.keys(grouped)) {
      grouped[key].sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    res.json(grouped);
  } catch (error) {
    console.error("❌ Error fetching workouts:", error);
    res.status(500).json({ message: "Server error fetching workouts" });
  }
});

export default router;
