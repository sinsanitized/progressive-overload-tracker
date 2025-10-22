import express from "express";
import Workout from "../models/workoutModel.js";

const router = express.Router();

// helper/categorizeExercise.js
export const categorizeExercise = (exercise) => {
  const name = exercise.toLowerCase();

  if (
    name.includes("pull") ||
    name.includes("chin") ||
    name.includes("row") ||
    name.includes("lat")
  )
    return "pull";

  if (
    name.includes("push") ||
    name.includes("dip") ||
    name.includes("press") ||
    name.includes("bench")
  )
    return "push";

  if (
    name.includes("squat") ||
    name.includes("lunge") ||
    name.includes("leg press")
  )
    return "legs";

  // ✅ hinge-specific
  if (
    name.includes("deadlift") ||
    name.includes("rdl") ||
    name.includes("hip thrust") ||
    name.includes("good morning") ||
    name.includes("hinge")
  )
    return "hinge";

  // ✅ fallback: temporarily “other”, but client can later map it
  return "other";
};
/**
 * 📦 GET /api/workouts
 * Fetch all workouts and group by category (sorted)
 */
router.get("/", async (req, res) => {
  try {
    const workouts = await Workout.find();

    // Group into categories
    const grouped = workouts.reduce(
      (acc, workout) => {
        const category =
          workout.category || categorizeExercise(workout.exercise);
        if (!acc[category]) acc[category] = [];
        acc[category].push(workout);
        return acc;
      },
      { push: [], pull: [], legs: [], hinge: [], other: [] }
    );

    // ✅ Sort each category by *actual date value*
    for (const key of Object.keys(grouped)) {
      grouped[key].sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return dateA - dateB;
      });
    }

    // ✅ Sort categories alphabetically in response (optional)
    const ordered = {
      push: grouped.push,
      pull: grouped.pull,
      legs: grouped.legs,
      hinge: grouped.hinge,
      other: grouped.other,
    };

    res.status(200).json(ordered);
  } catch (error) {
    console.error("❌ Error fetching workouts:", error);
    res.status(500).json({ message: "Server error fetching workouts" });
  }
});

/**
 * ➕ POST /api/workouts
 */
router.post("/", async (req, res) => {
  try {
    const { exercise, sets, date } = req.body;

    if (!exercise || !Array.isArray(sets) || sets.length === 0) {
      return res.status(400).json({ error: "Invalid workout data" });
    }

    const category = categorizeExercise(exercise);

    const workout = new Workout({
      exercise,
      sets,
      date: date || new Date().toISOString(),
      category,
    });

    await workout.save();

    res.status(201).json(workout);
  } catch (error) {
    console.error("❌ Error creating workout:", error);
    res.status(500).json({ message: "Server error creating workout" });
  }
});

export default router;
