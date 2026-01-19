// src/App.js
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";

// Components
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import Register from "./components/Register";
import Transactions from "./components/Transactions";
import Journal from "./components/Journal";
import Ledger from "./components/Ledger";
import TrialBalance from "./components/TrialBalance";
import Settings from "./components/Settings";
import FinancialStatement from "./components/FinancialStatement";
import ProtectedRoute from "./components/ProtectedRoute";

// DATE FILTER CONTEXT
import { DateFilterContext } from "./components/context/DateFilterContext";

function AppWrapper() {
  const location = useLocation();

  const [transactions, setTransactions] = useState([]);
  const [companyName, setCompanyName] = useState("Fynex");

  // GLOBAL DATE FILTER
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const authRoutes = ["/", "/register"];
  const isAuthRoute = authRoutes.includes(location.pathname);

  const draculaTheme = {
    backgroundColor: "#282a36",
    color: "#f8f8f2",
    minHeight: "100vh",
    padding: "20px",
    marginLeft: isAuthRoute ? "0" : "250px",
    transition: "margin-left 0.3s",
  };

  return (
    <DateFilterContext.Provider
      value={{
        startDate,
        endDate,
        setStartDate,
        setEndDate,
      }}
    >
      {!isAuthRoute && <Sidebar companyName={companyName} />}

      <div style={draculaTheme}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard transactions={transactions} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/transactions"
            element={
              <ProtectedRoute>
                <Transactions
                  transactions={transactions}
                  setTransactions={setTransactions}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/journal"
            element={
              <ProtectedRoute>
                <Journal transactions={transactions} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/ledger"
            element={
              <ProtectedRoute>
                <Ledger transactions={transactions} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/trial-balance"
            element={
              <ProtectedRoute>
                <TrialBalance transactions={transactions} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings
                  companyName={companyName}
                  setCompanyName={setCompanyName}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/financial-statement"
            element={
              <ProtectedRoute>
                <FinancialStatement transactions={transactions} />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </DateFilterContext.Provider>
  );
}

export default function App() {
  return (
    <Router>
      <AppWrapper />
    </Router>
  );
}
