"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

const colors = ["#087c67", "#5678da", "#b16b19", "#9363ce", "#2787a6", "#bb4b72"];

export function AllocationChart({ items }: { items: { name: string; percent: string }[] }) {
  // Only rounded chart coordinates become numbers; totals and labels remain decimal strings.
  const data = items.map((item) => ({ name: item.name, value: Number(item.percent) }));
  return <div aria-hidden="true" className="h-56 w-full min-w-0">
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <PieChart accessibilityLayer={false}><Pie rootTabIndex={-1} isAnimationActive={false} data={data} dataKey="value" innerRadius="57%" outerRadius="88%" paddingAngle={3} stroke="none">
        {data.map((item, index) => <Cell key={item.name} fill={colors[index % colors.length]} />)}
      </Pie></PieChart>
    </ResponsiveContainer>
  </div>;
}
