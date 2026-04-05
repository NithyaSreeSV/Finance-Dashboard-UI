# Finance Dashboard UI

A friendly, modern finance dashboard built with React + Vite. This project is **frontend-only** and uses **mock data**, so you can run it immediately without any backend.

It was created for a frontend internship assignment and focuses on clear UI, state handling, and thoughtful UX details.

## What You Can See
- Overview cards with balance, income, expenses, and net savings
- Two charts
  - Balance trend over time
  - Spending breakdown by category
- Transactions table with search, filters, and sorting
- Export to CSV
- Insights screen with monthly comparison + smart observations
- Role switch (Viewer vs Admin)
  - Viewer: read only
  - Admin: can add, edit, and delete
- Dark mode toggle
- Responsive layout and empty-state handling

## How To Run
```bash
cd finance-dashboard-ui
npm install
npm run dev
```

Open the URL shown in the terminal.

## Project Structure (Quick Guide)
- `src/components/` UI building blocks (cards, charts, tables, modal, etc.)
- `src/data/mockData.js` Mock transactions and categories
- `src/state/DashboardContext.jsx` App-level state + localStorage persistence
- `src/App.jsx` Main layout and tabs
- `src/App.css` Styles and theme tokens

## Roles (Simulated)
The role switch is purely frontend and made for demonstration:
- **Viewer** sees everything but cannot modify data.
- **Admin** can add a new transaction, edit rows, and delete rows.

## Data Persistence
This app uses **localStorage** to remember:
- Role
- Filters and sort
- Dark mode
- Transactions (including edits and deletions)

If you want a clean slate, clear your browser storage for this site.

## Currency Format
Currently configured for **INR** formatting. To change it, update the format helper in these files:
- `src/components/SummaryCards.jsx`
- `src/components/Charts.jsx`
- `src/components/RecentTransactions.jsx`
- `src/components/Transactions.jsx`
- `src/components/Insights.jsx`

## Scripts
- `npm run dev` Start the dev server
- `npm run build` Build for production
- `npm run preview` Preview the production build

## Troubleshooting
If you see a Node/Vite version error, use Node **20.19+** (or keep Vite pinned to version 5.x). 
If dependencies act weird, remove `node_modules` and `package-lock.json`, then run `npm install` again.

## Notes
- This project is intentionally simple and readable.
- No backend is required.
- All data is mocked and lives in the repo.

