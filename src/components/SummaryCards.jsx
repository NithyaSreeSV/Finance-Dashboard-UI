import React from "react";
import { useDashboard } from "../state/DashboardContext";

function formatCurrency(value) {
  return value.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR"
  });
}

export default function SummaryCards() {
  const { summary, latestMonth } = useDashboard();

  return (
    <section className="summary-grid">
      <article className="card summary-card">
        <p>Total Balance</p>
        <h2>{formatCurrency(summary.balance)}</h2>
        <span className={summary.balance >= 0 ? "pill success" : "pill danger"}>
          {summary.balance >= 0 ? "Healthy" : "Deficit"}
        </span>
      </article>
      <article className="card summary-card">
        <p>{latestMonth.label} Income</p>
        <h2>{formatCurrency(latestMonth.income)}</h2>
        <span className="pill success">Positive</span>
      </article>
      <article className="card summary-card">
        <p>{latestMonth.label} Expenses</p>
        <h2>{formatCurrency(latestMonth.expenses)}</h2>
        <span className="pill danger">Outflow</span>
      </article>
      <article className="card summary-card">
        <p>Net Savings</p>
        <h2>{formatCurrency(latestMonth.net)}</h2>
        <span className={latestMonth.net >= 0 ? "pill success" : "pill warning"}>
          {latestMonth.net >= 0 ? "On track" : "Needs focus"}
        </span>
      </article>
    </section>
  );
}
