import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { categories, transactions as seedTransactions } from "../data/mockData";

const DashboardContext = createContext(null);

const STORAGE_KEY = "finance-dashboard-state-v2";

const initialState = {
  transactions: seedTransactions,
  role: "viewer",
  darkMode: false,
  filters: {
    search: "",
    type: "all",
    category: "all",
    month: "all"
  },
  sort: {
    field: "date",
    direction: "desc"
  }
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_ROLE":
      return { ...state, role: action.payload };
    case "TOGGLE_DARK":
      return { ...state, darkMode: !state.darkMode };
    case "SET_FILTERS":
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case "SET_SORT":
      return { ...state, sort: action.payload };
    case "ADD_TRANSACTION":
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case "UPDATE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.map((item) =>
          item.id === action.payload.id ? action.payload : item
        )
      };
    case "DELETE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.filter((item) => item.id !== action.payload)
      };
    case "HYDRATE":
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

function parseNumber(value) {
  return typeof value === "number" ? value : Number(value || 0);
}

function monthKey(dateStr) {
  return dateStr.slice(0, 7);
}

function monthLabel(dateStr) {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleString("en-US", { month: "short", year: "numeric" });
}

function buildMonthlyStats(items) {
  const map = new Map();

  items.forEach((tx) => {
    const key = monthKey(tx.date);
    if (!map.has(key)) {
      map.set(key, {
        key,
        label: monthLabel(tx.date),
        income: 0,
        expenses: 0
      });
    }
    const entry = map.get(key);
    if (tx.type === "income") {
      entry.income += parseNumber(tx.amount);
    } else {
      entry.expenses += parseNumber(tx.amount);
    }
  });

  const ordered = Array.from(map.values()).sort((a, b) => (a.key > b.key ? 1 : -1));
  let running = 0;
  return ordered.map((entry) => {
    const net = entry.income - entry.expenses;
    running += net;
    return { ...entry, net, balance: running };
  });
}

function buildCategorySeries(items) {
  const totals = {};
  items
    .filter((tx) => tx.type === "expense")
    .forEach((tx) => {
      totals[tx.category] = (totals[tx.category] || 0) + parseNumber(tx.amount);
    });

  return Object.entries(totals).map(([name, value]) => ({ name, value }));
}

function getSummary(items) {
  const income = items
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + parseNumber(tx.amount), 0);
  const expenses = items
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + parseNumber(tx.amount), 0);
  return {
    income,
    expenses,
    balance: income - expenses
  };
}

function getInsights(items, monthlyStats) {
  if (!items.length) {
    return {
      topCategory: "No data",
      bestSavingMonth: "No data",
      avgMonthlyExpense: 0,
      savingsRate: 0,
      monthlyDelta: 0,
      message: "Add transactions to unlock insights.",
      observations: ["Log a few transactions to see patterns."]
    };
  }

  const expensesByCategory = buildCategorySeries(items);
  const top = expensesByCategory.sort((a, b) => b.value - a.value)[0];

  const best = [...monthlyStats].sort((a, b) => b.net - a.net)[0];
  const totalExpenses = monthlyStats.reduce((sum, month) => sum + month.expenses, 0);
  const totalIncome = monthlyStats.reduce((sum, month) => sum + month.income, 0);
  const avgMonthlyExpense = monthlyStats.length ? totalExpenses / monthlyStats.length : 0;
  const avgMonthlyIncome = monthlyStats.length ? totalIncome / monthlyStats.length : 0;
  const savingsRate = avgMonthlyIncome
    ? (avgMonthlyIncome - avgMonthlyExpense) / avgMonthlyIncome
    : 0;

  const latest = monthlyStats[monthlyStats.length - 1] || { net: 0 };
  const previous = monthlyStats[monthlyStats.length - 2] || { net: 0 };
  const delta = latest.net - previous.net;

  const message =
    delta >= 0
      ? "Savings improved compared with the previous month."
      : "Savings dipped compared with the previous month.";

  const observations = [
    `${top ? top.name : "Spending"} is your highest cost center.`,
    savingsRate >= 0.2
      ? "Savings rate is healthy. Consider investing surplus."
      : "Savings rate is below target. Review recurring expenses.",
    delta >= 0
      ? "Recent month shows stronger net cash flow."
      : "Recent month shows weaker net cash flow."
  ];

  return {
    topCategory: top ? top.name : "No expenses",
    bestSavingMonth: best ? best.label : "No data",
    avgMonthlyExpense,
    savingsRate,
    monthlyDelta: delta,
    message,
    observations
  };
}

function sortTransactions(items, sort) {
  const factor = sort.direction === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    if (sort.field === "amount") {
      return (parseNumber(a.amount) - parseNumber(b.amount)) * factor;
    }
    return (new Date(a.date) - new Date(b.date)) * factor;
  });
}

export function DashboardProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      dispatch({ type: "HYDRATE", payload: parsed });
    } catch (error) {
      console.warn("Failed to hydrate state", error);
    }
  }, []);

  useEffect(() => {
    const payload = {
      transactions: state.transactions,
      role: state.role,
      darkMode: state.darkMode,
      filters: state.filters,
      sort: state.sort
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [state.transactions, state.role, state.darkMode, state.filters, state.sort]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.darkMode ? "dark" : "light";
  }, [state.darkMode]);

  const monthlyStats = useMemo(
    () => buildMonthlyStats(state.transactions),
    [state.transactions]
  );

  const months = useMemo(
    () => monthlyStats.map((month) => ({ key: month.key, label: month.label })),
    [monthlyStats]
  );

  const filtered = useMemo(() => {
    const searchTerm = state.filters.search.toLowerCase();
    return state.transactions.filter((tx) => {
      const matchesSearch =
        !searchTerm ||
        tx.description.toLowerCase().includes(searchTerm) ||
        tx.category.toLowerCase().includes(searchTerm);
      const matchesType =
        state.filters.type === "all" || tx.type === state.filters.type;
      const matchesCategory =
        state.filters.category === "all" || tx.category === state.filters.category;
      const matchesMonth =
        state.filters.month === "all" || monthKey(tx.date) === state.filters.month;
      return matchesSearch && matchesType && matchesCategory && matchesMonth;
    });
  }, [state.transactions, state.filters]);

  const sorted = useMemo(() => sortTransactions(filtered, state.sort), [filtered, state.sort]);

  const summary = useMemo(() => getSummary(state.transactions), [state.transactions]);
  const categorySeries = useMemo(
    () => buildCategorySeries(state.transactions),
    [state.transactions]
  );
  const insights = useMemo(
    () => getInsights(state.transactions, monthlyStats),
    [state.transactions, monthlyStats]
  );

  const latestMonth = monthlyStats[monthlyStats.length - 1] || {
    income: 0,
    expenses: 0,
    net: 0,
    label: "Current"
  };

  const recentTransactions = useMemo(
    () => sortTransactions(state.transactions, { field: "date", direction: "desc" }).slice(0, 5),
    [state.transactions]
  );

  const value = {
    state,
    categories,
    months,
    filteredTransactions: sorted,
    recentTransactions,
    summary,
    monthlyStats,
    categorySeries,
    insights,
    latestMonth,
    dispatch
  };

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within DashboardProvider");
  }
  return context;
}
