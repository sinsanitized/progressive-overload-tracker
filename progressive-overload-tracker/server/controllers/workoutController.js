import Workout from "../models/workoutModel.js";

// 🧠 Helper to categorize exercises
const categorizeExercise = (exercise) => {
  const name = exercise.toLowerCase();

  // PULL movements
  if (
    name.includes("pull") ||
    name.includes("chin") ||
    name.includes("row") ||
    name.includes("lat")
  )
    return "pull";

  // PUSH movements
  if (
    name.includes("push") ||
    name.includes("dip") ||
    name.includes("press") ||
    name.includes("bench")
  )
    return "push";

  // LEGS
  if (name.includes("squat") || name.includes("lunge") || name.includes("leg"))
    return "legs";

  // HINGE movements (posterior chain focus)
  if (
    name.includes("deadlift") ||
    name.includes("good morning") ||
    name.includes("hinge")
  )
    return "hinge";

  // fallback for anything new / unrecognized
  return "other";
};

// ➕ POST a new workout
export const createWorkout = async (req, res) => {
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
  } catch (err) {
    console.error("❌ Error creating workout:", err);
    res.status(500).json({ error: "Server error creating workout" });
  }
};
