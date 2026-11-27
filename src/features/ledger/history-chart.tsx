"use client";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from "recharts";

export function HistoryChart({ points }: { points: { date: string; value: string }[] }) {
  if (points.length < 2) return <p className="text-sm text-muted-foreground">At least two covered observations are required for a history chart.</p>;
  return <div aria-hidden="true" className="h-56 min-w-0">
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <LineChart accessibilityLayer={false} data={points.map((p) => ({ date: p.date, value: Number(p.value) }))}>
        <CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} minTickGap={45} />
        <YAxis hide /><Line type="linear" dataKey="value" stroke="var(--primary)" strokeWidth={2} dot isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  </div>;
}
