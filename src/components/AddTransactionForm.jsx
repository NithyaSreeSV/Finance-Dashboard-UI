import React, { useState } from "react";
import { useDashboard } from "../state/DashboardContext";

const emptyForm = {
  date: "",
  description: "",
  category: "",
  type: "expense",
  amount: ""
};

export default function AddTransactionForm({ onComplete }) {
  const { categories, dispatch } = useDashboard();
  const [form, setForm] = useState(emptyForm);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.date || !form.description || !form.category || !form.amount) return;

    const newTx = {
      id: `tx-${Date.now()}`,
      date: form.date,
      description: form.description,
      category: form.category,
      type: form.type,
      amount: Number(form.amount)
    };
    dispatch({ type: "ADD_TRANSACTION", payload: newTx });
    setForm(emptyForm);
    if (onComplete) onComplete();
  };

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="field">
          <label>Date</label>
          <input name="date" type="date" value={form.date} onChange={handleChange} />
        </div>
        <div className="field">
          <label>Description</label>
          <input
            name="description"
            type="text"
            placeholder="e.g. Coffee"
            value={form.description}
            onChange={handleChange}
          />
        </div>
        <div className="field">
          <label>Category</label>
          <select name="category" value={form.category} onChange={handleChange}>
            <option value="">Select</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Type</label>
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
        <div className="field">
          <label>Amount</label>
          <input
            name="amount"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={form.amount}
            onChange={handleChange}
          />
        </div>
      </div>
      <button className="btn primary" type="submit">
        Add Transaction
      </button>
    </form>
  );
}
