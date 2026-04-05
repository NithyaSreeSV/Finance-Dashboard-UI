import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";
import { useDashboard } from "../state/DashboardContext";

function formatCurrency(value) {
  return value.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  });
}

export default function Insights() {
  const { insights, monthlyStats } = useDashboard();

  return (
    <section className="insights-section">
      <div className="insights-grid">
        <article className="card insight-card">
          <p>Highest spending category</p>
          <h4>{insights.topCategory}</h4>
        </article>
        <article className="card insight-card">
          <p>Best saving month</p>
          <h4>{insights.bestSavingMonth}</h4>
        </article>
        <article className="card insight-card">
          <p>Avg. monthly expense</p>
          <h4>{formatCurrency(insights.avgMonthlyExpense)}</h4>
        </article>
        <article className="card insight-card">
          <p>Savings rate</p>
          <h4>{Math.round(insights.savingsRate * 100)}%</h4>
        </article>
      </div>

      <div className="insights-panel">
        <article className="card">
          <div className="card-header">
            <h3>Monthly Comparison</h3>
            <p>Income versus expenses by month.</p>
          </div>
          <div className="chart-container">
            {monthlyStats.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={monthlyStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="label" stroke="var(--muted)" />
                  <YAxis stroke="var(--muted)" />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Bar dataKey="income" fill="#10B981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expenses" fill="#EF4444" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty">No monthly data available.</div>
            )}
          </div>
        </article>
        <article className="card">
          <div className="card-header">
            <h3>Smart Observations</h3>
            <p>{insights.message}</p>
          </div>
          <ul className="observation-list">
            {insights.observations.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
