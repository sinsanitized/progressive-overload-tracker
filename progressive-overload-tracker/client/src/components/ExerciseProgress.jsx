import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
  Legend,
  Cell,
} from "recharts";

const categories = ["Push", "Pull", "Legs", "Hinge", "Other"];

const ExerciseProgress = ({ workouts = {} }) => {
  // 1️⃣ Compute weekly totals per category
  const weeklyTotalsByCategory = useMemo(() => {
    const weekly = {};
    categories.forEach((cat) => {
      weekly[cat] = {};
      const catWorkouts = Array.isArray(workouts[cat.toLowerCase()])
        ? workouts[cat.toLowerCase()]
        : [];

      catWorkouts.forEach((w) => {
        if (!w?.date || !Array.isArray(w?.sets)) return;
        const d = new Date(w.date);
        const year = d.getFullYear();
        const week = Math.ceil(
          ((d - new Date(year, 0, 1)) / 86400000 +
            new Date(year, 0, 1).getDay() +
            1) /
            7
        );
        const key = `${year}-W${week}`;
        if (!weekly[cat][key]) weekly[cat][key] = { total: 0, days: new Set() };
        weekly[cat][key].total += w.sets.reduce((a, b) => a + b, 0);
        weekly[cat][key].days.add(d.toDateString());
      });
    });
    return weekly;
  }, [workouts]);

  // 2️⃣ Compute recent weekly goals (last 4 weeks)
  const goalsByCategory = useMemo(() => {
    const goals = {};
    const N = 4;
    categories.forEach((cat) => {
      const weeksArr = Object.entries(weeklyTotalsByCategory[cat] || {})
        .filter(([_, val]) => val.days.size > 0)
        .sort(
          ([a], [b]) => new Date(b.split("-W")[0]) - new Date(a.split("-W")[0])
        );
      const recentWeeks = weeksArr.slice(0, N).map(([_, val]) => val.total);
      goals[cat] =
        recentWeeks.length > 0
          ? Math.round(
              recentWeeks.reduce((a, b) => a + b, 0) / recentWeeks.length
            )
          : 0;
    });
    return goals;
  }, [weeklyTotalsByCategory]);

  // 3️⃣ Compute latest totals and diff
  const chartData = categories.map((cat) => {
    const catWeeks = weeklyTotalsByCategory[cat] || {};
    const weekKeys = Object.keys(catWeeks).sort(
      (a, b) => new Date(a) - new Date(b)
    );
    const lastWeek = weekKeys.length
      ? catWeeks[weekKeys[weekKeys.length - 1]]
      : { total: 0 };
    const previousWeeks =
      weekKeys.length > 1
        ? weekKeys.slice(0, -1).map((k) => catWeeks[k].total)
        : [1];
    const previousAvg = Math.round(
      previousWeeks.reduce((a, b) => a + b, 0) / previousWeeks.length
    );
    const latest = lastWeek.total || 0;
    const goal = goalsByCategory[cat] || 1;
    const diff = goal - latest;
    const achieved = latest >= goal;
    return { category: cat, latest, goal, diff, achieved };
  });

  return (
    <div className="p-4 rounded-2xl shadow-md bg-gray-900 text-white mt-6 max-w-4xl mx-auto">
      <h2 className="text-xl font-bold mb-4 text-center">
        Weekly Progress vs Goal
      </h2>
      <div style={{ width: "100%", height: 350 }}>
        <ResponsiveContainer>
          <BarChart
            layout="vertical"
            data={chartData}
            margin={{ top: 20, right: 40, bottom: 20, left: 80 }}
            barCategoryGap="30%"
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis type="category" dataKey="category" />
            <Tooltip formatter={(value, name) => [`${value} reps`, name]} />
            <Legend verticalAlign="top" />

            {/* Goal Bar (background) */}
            <Bar
              dataKey="goal"
              fill="#555555"
              radius={[5, 5, 5, 5]}
              barSize={24}
            />

            {/* Latest Bar */}
            <Bar dataKey="latest" radius={[5, 5, 5, 5]} barSize={24}>
              {chartData.map((entry, idx) => (
                <Cell
                  key={`cell-${idx}`}
                  fill={entry.achieved ? "#22c55e" : "#3b82f6"}
                />
              ))}
              <LabelList
                dataKey="diff"
                position="top"
                formatter={(value, entry) =>
                  entry && entry.payload
                    ? entry.payload.diff <= 0
                      ? "Goal met 🎯"
                      : `+${entry.payload.diff} reps to hit goal`
                    : ""
                }
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ExerciseProgress;
