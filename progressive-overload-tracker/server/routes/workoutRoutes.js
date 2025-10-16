import express from "express";
import Workout from "../models/Workout.js";
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const workouts = await Workout.find();
    res.json(workouts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const workout = await Workout.create(req.body);
    res.json(workout);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
