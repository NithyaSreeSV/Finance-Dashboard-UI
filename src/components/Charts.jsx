import React, { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { useDashboard } from "../state/DashboardContext";

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#1E3A5F"];

function formatCurrency(value) {
  return value.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  });
}

const ranges = [
  { label: "6M", value: 6 },
  { label: "3M", value: 3 },
  { label: "1M", value: 1 }
];

export default function Charts() {
  const { monthlyStats, categorySeries } = useDashboard();
  const [range, setRange] = useState(6);

  const trendData = useMemo(() => {
    if (!monthlyStats.length) return [];
    return monthlyStats.slice(Math.max(monthlyStats.length - range, 0));
  }, [monthlyStats, range]);

  return (
    <section className="charts-grid">
      <article className="card chart-card">
        <div className="card-header spaced">
          <div>
            <h3>Balance Trend</h3>
            <p>Running balance across recent months.</p>
          </div>
          <div className="range">
            {ranges.map((item) => (
              <button
                key={item.label}
                type="button"
                className={range === item.value ? "chip active" : "chip"}
                onClick={() => setRange(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="chart-container">
          {trendData.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" stroke="var(--muted)" />
                <YAxis stroke="var(--muted)" />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Line
                  type="monotone"
                  dataKey="balance"
                  stroke="#3B82F6"
                  strokeWidth={3}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty">No trend data available.</div>
          )}
        </div>
      </article>
      <article className="card chart-card">
        <div className="card-header">
          <h3>Spending Breakdown</h3>
          <p>Expense distribution by category.</p>
        </div>
        <div className="chart-container">
          {categorySeries.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={categorySeries}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {categorySeries.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty">No spending data available.</div>
          )}
        </div>
      </article>
    </section>
  );
}
