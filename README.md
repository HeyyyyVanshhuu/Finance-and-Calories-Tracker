# 💰 Personal Finance Tracker

A simple, minimalistic personal finance tracker built with **FastAPI** (Python), **React.js** (Vite), and **MySQL**.

---

## Prerequisites

- Python 3.9+
- Node.js 18+
- MySQL 8+

---

## Setup

### 1. Create the MySQL Database

```sql
CREATE DATABASE finance_tracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

The tables will be **auto-created** by the backend on first run.

### 2. Configure DB Credentials (if needed)

Edit `backend/database.py` and update the default values:
```python
DB_USER = "root"
DB_PASSWORD = ""   # ← your password here
DB_HOST = "localhost"
DB_NAME = "finance_tracker"
```

Or set environment variables before running:
```powershell
$env:DB_PASSWORD = "yourpassword"
```

### 3. Start the Backend

```powershell
cd backend
pip install -r requirements.txt      # first time only
uvicorn main:app --reload
```

API runs at → http://localhost:8000  
Docs at → http://localhost:8000/docs

### 4. Start the Frontend

```powershell
cd frontend
npm install        # first time only
npm run dev
```

App runs at → http://localhost:5173

---

## Features

| Feature | Description |
|---------|-------------|
| Dashboard | Balance, income, expense, savings rate cards |
| Charts | Expense breakdown (donut) + monthly bar chart |
| Transactions | Add, filter, delete transactions |
| Categories | Predefined income & expense categories |
| Filters | By type, category, month, year |

---

## Project Structure

```
Personal finance/
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── requirements.txt
│   └── routers/
│       ├── transactions.py
│       └── summary.py
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── App.jsx
        ├── api.js
        ├── index.css
        ├── components/
        │   ├── Sidebar.jsx
        │   ├── StatCard.jsx
        │   ├── TransactionForm.jsx
        │   ├── TransactionList.jsx
        │   └── Charts.jsx
        └── pages/
            ├── Dashboard.jsx
            └── Transactions.jsx
```
