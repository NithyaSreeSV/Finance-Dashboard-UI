import React, { useMemo, useState } from "react";
import { FiEdit2, FiTrash2, FiSave } from "react-icons/fi";
import { useDashboard } from "../state/DashboardContext";

function formatCurrency(value) {
  return value.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR"
  });
}

function exportCsv(rows) {
  if (!rows.length) return;
  const header = ["Date", "Description", "Category", "Type", "Amount"];
  const data = rows.map((tx) => [
    tx.date,
    tx.description,
    tx.category,
    tx.type,
    tx.amount
  ]);
  const csv = [header, ...data]
    .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "transactions.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function Transactions({ onAdd }) {
  const { state, categories, months, filteredTransactions, dispatch } = useDashboard();
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const hasActions = state.role === "admin";

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    dispatch({ type: "SET_FILTERS", payload: { [name]: value } });
  };

  const handleSortChange = (event) => {
    const [field, direction] = event.target.value.split(":");
    dispatch({ type: "SET_SORT", payload: { field, direction } });
  };

  const sortValue = `${state.sort.field}:${state.sort.direction}`;

  const emptyState = useMemo(() => {
    if (!state.transactions.length) return "No transactions yet.";
    if (!filteredTransactions.length) return "No matches for the current filters.";
    return null;
  }, [state.transactions.length, filteredTransactions.length]);

  const startEdit = (tx) => {
    setEditId(tx.id);
    setEditForm({ ...tx });
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditForm(null);
  };

  const saveEdit = () => {
    dispatch({
      type: "UPDATE_TRANSACTION",
      payload: { ...editForm, amount: Number(editForm.amount) }
    });
    cancelEdit();
  };

  const deleteTransaction = (id) => {
    dispatch({ type: "DELETE_TRANSACTION", payload: id });
    if (editId === id) cancelEdit();
  };

  return (
    <section className="card transactions-card">
      <div className="card-header spaced">
        <div>
          <h3>Transactions</h3>
          <p>Browse activity, filter by month, and export data.</p>
        </div>
        <div className="actions-row">
          {hasActions && (
            <button className="btn primary" type="button" onClick={onAdd}>
              Add Transaction
            </button>
          )}
          <button
            className="btn ghost"
            type="button"
            onClick={() => exportCsv(filteredTransactions)}
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="filters">
        <input
          name="search"
          type="search"
          placeholder="Search"
          value={state.filters.search}
          onChange={handleFilterChange}
        />
        <select name="type" value={state.filters.type} onChange={handleFilterChange}>
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select name="category" value={state.filters.category} onChange={handleFilterChange}>
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <select name="month" value={state.filters.month} onChange={handleFilterChange}>
          <option value="all">All months</option>
          {months.map((month) => (
            <option key={month.key} value={month.key}>
              {month.label}
            </option>
          ))}
        </select>
        <select value={sortValue} onChange={handleSortChange}>
          <option value="date:desc">Newest</option>
          <option value="date:asc">Oldest</option>
          <option value="amount:desc">Amount (high)</option>
          <option value="amount:asc">Amount (low)</option>
        </select>
      </div>

      {emptyState ? (
        <div className="empty">{emptyState}</div>
      ) : (
        <div className="table">
          <div className={`table-header ${hasActions ? "" : "no-actions"}`.trim()}>
            <span>Date</span>
            <span>Description</span>
            <span>Category</span>
            <span>Type</span>
            <span className="amount">Amount</span>
            {hasActions && <span className="actions">Actions</span>}
          </div>
          {filteredTransactions.map((tx) => {
            const isEditing = editId === tx.id;
            return (
              <div
                className={`table-row ${hasActions ? "" : "no-actions"}`.trim()}
                key={tx.id}
              >
                {isEditing ? (
                  <>
                    <input
                      type="date"
                      value={editForm.date}
                      onChange={(event) =>
                        setEditForm((prev) => ({ ...prev, date: event.target.value }))
                      }
                    />
                    <input
                      type="text"
                      value={editForm.description}
                      onChange={(event) =>
                        setEditForm((prev) => ({ ...prev, description: event.target.value }))
                      }
                    />
                    <select
                      value={editForm.category}
                      onChange={(event) =>
                        setEditForm((prev) => ({ ...prev, category: event.target.value }))
                      }
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <select
                      value={editForm.type}
                      onChange={(event) =>
                        setEditForm((prev) => ({ ...prev, type: event.target.value }))
                      }
                    >
                      <option value="income">Income</option>
                      <option value="expense">Expense</option>
                    </select>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editForm.amount}
                      onChange={(event) =>
                        setEditForm((prev) => ({ ...prev, amount: event.target.value }))
                      }
                    />
                    {hasActions && (
                      <div className="actions">
                        <button
                          className="icon-btn"
                          onClick={saveEdit}
                          type="button"
                          aria-label="Save transaction"
                          title="Save"
                        >
                          <FiSave aria-hidden="true" />
                        </button>
                        <button
                          className="icon-btn danger"
                          onClick={() => deleteTransaction(tx.id)}
                          type="button"
                          aria-label="Delete transaction"
                          title="Delete"
                        >
                          <FiTrash2 aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <span>{tx.date}</span>
                    <span>{tx.description}</span>
                    <span>{tx.category}</span>
                    <span className={`tag ${tx.type}`}>{tx.type}</span>
                    <span className="amount">{formatCurrency(tx.amount)}</span>
                    {hasActions && (
                      <div className="actions">
                        <button
                          className="icon-btn"
                          type="button"
                          onClick={() => startEdit(tx)}
                          aria-label="Edit transaction"
                          title="Edit"
                        >
                          <FiEdit2 aria-hidden="true" />
                        </button>
                        <button
                          className="icon-btn danger"
                          type="button"
                          onClick={() => deleteTransaction(tx.id)}
                          aria-label="Delete transaction"
                          title="Delete"
                        >
                          <FiTrash2 aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
