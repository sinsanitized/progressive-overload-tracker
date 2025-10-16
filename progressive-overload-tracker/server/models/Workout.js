import mongoose from "mongoose";

const workoutSchema = new mongoose.Schema({
  exercise: String,
  reps: Number,
  date: String,
});

export default mongoose.model("Workout", workoutSchema);
