"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"

export function AutomationChart() {
  const data = [
    { name: "Auto-Resolved", value: 68 },
    { name: "Escalated", value: 22 },
    { name: "Pending", value: 10 },
  ]

  const COLORS = ["hsl(156 100% 52%)", "hsl(264 100% 60%)", "hsl(200 100% 60%)"]

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value }) => `${name}: ${value}%`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
            animationDuration={800}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(12, 12, 12, 0.8)",
              border: "1px solid rgba(0, 230, 168, 0.3)",
              borderRadius: "8px",
              color: "#fff",
            }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
