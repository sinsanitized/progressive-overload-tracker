import fs from "fs";
import csv from "csv-parser";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Workout from "./models/workoutModel.js";

dotenv.config();

const results = [];

fs.createReadStream("workouts.csv")
  .pipe(csv())
  .on("data", (row) => {
    // Normalize column names
    const keys = Object.keys(row).map((k) => k.trim().toLowerCase());
    const values = Object.values(row);

    // Find the exercise column
    const exerciseIndex = keys.findIndex((k) => k.includes("exercise"));
    const dateIndex = keys.findIndex((k) => k.includes("date"));

    if (exerciseIndex === -1 || dateIndex === -1) {
      console.warn("Skipping row, missing exercise or date:", row);
      return;
    }

    const exercise = values[exerciseIndex];
    const dateRaw = values[dateIndex];
    const date = new Date(dateRaw);

    if (!exercise || !date || isNaN(date)) {
      console.warn("Skipping row, invalid exercise or date:", row);
      return;
    }

    // All other columns are treated as sets
    const sets = values
      .filter((_, i) => i !== exerciseIndex && i !== dateIndex)
      .map((v) => Number(v))
      .filter((v) => !isNaN(v));

    if (sets.length === 0) {
      console.warn("Skipping row, no valid sets:", row);
      return;
    }

    results.push({ exercise, date, sets });
  })
  .on("end", async () => {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log(
        `✅ MongoDB connected, importing ${results.length} workouts...`
      );

      await Workout.deleteMany({}); // optional: clear old workouts
      await Workout.insertMany(results);

      console.log("✅ Import complete!");
      process.exit(0);
    } catch (err) {
      console.error(err);
      process.exit(1);
    }
  });
