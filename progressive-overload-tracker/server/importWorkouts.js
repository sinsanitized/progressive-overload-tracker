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
    const { exercise, date, ...setsObj } = row;
    const sets = Object.values(setsObj)
      .map((v) => Number(v))
      .filter((v) => !isNaN(v));
    if (exercise && sets.length > 0 && date) {
      results.push({ exercise, sets, date: new Date(date) });
    }
  })
  .on("end", async () => {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log(
        `✅ MongoDB connected, importing ${results.length} workouts...`
      );
      await Workout.deleteMany({}); // optional: remove old
      await Workout.insertMany(results);
      console.log("✅ Import complete!");
      process.exit(0);
    } catch (err) {
      console.error(err);
      process.exit(1);
    }
  });
