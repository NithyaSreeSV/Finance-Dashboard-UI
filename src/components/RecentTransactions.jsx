import React from "react";
import { useDashboard } from "../state/DashboardContext";

function formatCurrency(value) {
  return value.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR"
  });
}

export default function RecentTransactions({ onViewAll }) {
  const { recentTransactions } = useDashboard();

  return (
    <section className="card recent-card">
      <div className="card-header spaced">
        <div>
          <h3>Recent Transactions</h3>
          <p>Latest activity across your accounts.</p>
        </div>
        <button className="btn ghost" type="button" onClick={onViewAll}>
          View all
        </button>
      </div>
      <div className="recent-list">
        {recentTransactions.map((tx) => (
          <div className="recent-row" key={tx.id}>
            <div>
              <h4>{tx.description}</h4>
              <p>
                {tx.date} | {tx.category} 
              </p>
            </div>
            <div className="recent-amount">
              <span className={`tag ${tx.type}`}>{tx.type}</span>
              <strong>{formatCurrency(tx.amount)}</strong>
            </div>
          </div>
        ))}
        {!recentTransactions.length && <div className="empty">No transactions yet.</div>}
      </div>
    </section>
  );
}
