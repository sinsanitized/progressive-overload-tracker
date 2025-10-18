import mongoose from "mongoose";

const workoutSchema = new mongoose.Schema({
  exercise: { type: String, required: true },
  sets: [{ type: Number }],
  date: { type: Date, required: true },
});

export default mongoose.model("Workout", workoutSchema);
