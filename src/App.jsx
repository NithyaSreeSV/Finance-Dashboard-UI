import React, { useState } from "react";
import "./App.css";
import { DashboardProvider } from "./state/DashboardContext";
import Header from "./components/Header";
import SummaryCards from "./components/SummaryCards";
import Charts from "./components/Charts";
import Transactions from "./components/Transactions";
import Insights from "./components/Insights";
import AddTransactionForm from "./components/AddTransactionForm";
import RecentTransactions from "./components/RecentTransactions";
import Modal from "./components/Modal";

function Dashboard() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="app">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      {activeTab === "Overview" && (
        <>
          <SummaryCards />
          <Charts />
          <RecentTransactions onViewAll={() => setActiveTab("Transactions")} />
        </>
      )}
      {activeTab === "Transactions" && (
        <Transactions onAdd={() => setShowModal(true)} />
      )}
      {activeTab === "Insights" && <Insights />}

      {showModal && (
        <Modal title="Add Transaction" onClose={() => setShowModal(false)}>
          <AddTransactionForm onComplete={() => setShowModal(false)} />
        </Modal>
      )}
    </div>
  );
}

export default function App() {
  return (
    <DashboardProvider>
      <Dashboard />
    </DashboardProvider>
  );
}
