import fs from "fs";
import csv from "csv-parser";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Workout from "./models/Workout.js";

dotenv.config();

// helper to parse messy dates into YYYY-MM-DD
function parseDate(str) {
  if (!str) return null;

  // remove weekday names if present
  const clean = str
    .replace(
      /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\s*/i,
      ""
    )
    .trim();

  // try MM/DD/YY or M/D/YY format
  const parts = clean.split("/");
  if (parts.length === 3) {
    let [month, day, year] = parts;
    month = month.padStart(2, "0");
    day = day.padStart(2, "0");
    if (year.length === 2) year = "20" + year; // 22 -> 2022
    return `${year}-${month}-${day}`;
  }

  // fallback: use as-is
  return clean;
}

async function importWorkouts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    const workouts = [];

    fs.createReadStream("./workouts.csv")
      .pipe(csv())
      .on("data", (row) => {
        const date = parseDate(row["Date"]);
        const exercise = row["Exercise"]?.trim();
        if (!exercise || !date) return;

        // convert each "Set n Reps" into individual workouts
        for (let i = 1; i <= 5; i++) {
          const reps = parseInt(row[`Set ${i} Reps`]);
          if (!isNaN(reps)) {
            workouts.push({ date, exercise, reps });
          }
        }
      })
      .on("end", async () => {
        try {
          await Workout.insertMany(workouts);
          console.log(`✅ Imported ${workouts.length} workout sets`);
        } catch (err) {
          console.error("❌ Error inserting workouts:", err);
        } finally {
          mongoose.connection.close();
        }
      });
  } catch (err) {
    console.error("❌ Import failed:", err);
  }
}

importWorkouts();
