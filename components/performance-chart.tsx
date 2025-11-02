"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export function PerformanceChart() {
  const data = [
    { category: "Password Reset", rate: 98 },
    { category: "VPN Issues", rate: 92 },
    { category: "Printer Errors", rate: 87 },
    { category: "Email Config", rate: 85 },
    { category: "Software License", rate: 79 },
  ]

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 230, 168, 0.1)" />
          <XAxis dataKey="category" stroke="rgba(149, 155, 162, 0.5)" style={{ fontSize: "12px" }} />
          <YAxis stroke="rgba(149, 155, 162, 0.5)" style={{ fontSize: "12px" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(12, 12, 12, 0.8)",
              border: "1px solid rgba(0, 230, 168, 0.3)",
              borderRadius: "8px",
              color: "#fff",
            }}
          />
          <Bar dataKey="rate" fill="hsl(156 100% 52%)" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
