import React from "react";
import { useDashboard } from "../state/DashboardContext";

const tabs = ["Overview", "Transactions", "Insights"];

export default function Header({ activeTab, onTabChange }) {
  const { state, dispatch } = useDashboard();

  return (
    <header className="header">
      <div className="brand">
        <div className="logo">Z</div>
        <div>
          <p className="eyebrow">Zorvyn Finance</p>
          <h1>Finance Dashboard</h1>
          <p className="subtitle">Understand balances, spending, and momentum.</p>
        </div>
      </div>
      <div className="nav-controls">
        <nav className="tabs">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              className={activeTab === tab ? "tab active" : "tab"}
              onClick={() => onTabChange(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <div className="control">
            <label>Role</label>
            <div className="segmented">
              <button
                type="button"
                className={state.role === "viewer" ? "seg-btn active" : "seg-btn"}
                onClick={() => dispatch({ type: "SET_ROLE", payload: "viewer" })}
              >
                Viewer
              </button>
              <button
                type="button"
                className={state.role === "admin" ? "seg-btn active" : "seg-btn"}
                onClick={() => dispatch({ type: "SET_ROLE", payload: "admin" })}
              >
                Admin
              </button>
            </div>
          </div>
          <div className="control toggle">
            <label>Theme</label>
            <button
              className={state.darkMode ? "toggle-btn active" : "toggle-btn"}
              onClick={() => dispatch({ type: "TOGGLE_DARK" })}
              type="button"
            >
              {state.darkMode ? "Dark" : "Light"}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
