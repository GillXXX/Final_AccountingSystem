// src/components/Ledger.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useDateFilter } from "./context/DateFilterContext";

function Ledger() {
  const { startDate, endDate } = useDateFilter(); // GLOBAL DATE FILTER
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH TRANSACTIONS
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/reports/journal");
        setTransactions(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch transactions");
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  // APPLY DATE FILTER
  const filteredTransactions = transactions.filter((t) => {
    if (!startDate && !endDate) return true;
    const tDate = new Date(t.date);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    if (start && tDate.setHours(0,0,0,0) < start.setHours(0,0,0,0)) return false;
    if (end && tDate.setHours(0,0,0,0) > end.setHours(23,59,59,999)) return false;
    return true;
  });

  // UNIQUE ACCOUNTS
  const accounts = [
    ...new Set([
      ...filteredTransactions.map((t) => t.debitAccount),
      ...filteredTransactions.map((t) => t.creditAccount),
    ]),
  ];

  // LEDGER PER ACCOUNT
  const ledgerData = accounts.map((acc) => {
    let debitTotal = 0;
    let creditTotal = 0;

    const entries = filteredTransactions
      .filter((t) => t.debitAccount === acc || t.creditAccount === acc)
      .map((t) => {
        const debit = t.debitAccount === acc ? Number(t.debit) : 0;
        const credit = t.creditAccount === acc ? Number(t.credit) : 0;

        debitTotal += debit;
        creditTotal += credit;

        return { date: t.date, description: t.description, debit, credit };
      });

    return { account: acc, entries, debitTotal, creditTotal, balance: debitTotal - creditTotal };
  });

  const totalDebit = ledgerData.reduce((sum, acc) => sum + acc.debitTotal, 0);
  const totalCredit = ledgerData.reduce((sum, acc) => sum + acc.creditTotal, 0);

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "";

  const formatCurrency = (amount) =>
    `₱${Number(amount || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  // ---------- STYLES ----------
  const containerStyle = {
    background: "linear-gradient(135deg, #1f1f2e, #282a36)",
    color: "#f8f8f2",
    minHeight: "100vh",
    padding: "30px",
    fontFamily: '"Orbitron", sans-serif',
  };

  const headerStyle = {
    background: "rgba(40,42,54,0.85)",
    padding: "25px",
    borderRadius: "18px",
    marginBottom: "30px",
    textAlign: "center",
    fontSize: "32px",
    color: "#50fa7b",
    fontWeight: "900",
    textTransform: "uppercase",
  };

  const cardStyle = {
    background: "rgba(68,71,90,0.85)",
    padding: "20px",
    borderRadius: "15px",
    marginBottom: "30px",
    boxShadow: "0 0 15px #50fa7b33, 0 0 30px #50fa7b22",
    transition: "all 0.3s ease-in-out",
  };

  const thStyle = {
    border: "1px solid #6272a4",
    padding: "12px",
    backgroundColor: "rgba(68,71,90,0.85)",
    color: "#8be9fd",
    fontWeight: "600",
    textAlign: "center",
  };

  const tdStyle = {
    border: "1px solid #6272a4",
    padding: "10px",
    textAlign: "center",
  };

  const hoverRow = {
    transition: "background 0.2s",
  };

  if (loading) return <div style={containerStyle}>Loading ledger...</div>;
  if (error) return <div style={containerStyle}>{error}</div>;
  if (filteredTransactions.length === 0)
    return <div style={containerStyle}>No transactions found for selected period.</div>;

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>Ledger</div>

      {ledgerData.map((acc, i) => (
        <div key={i} style={cardStyle}>
          <h3 style={{ color: "#8be9fd", marginBottom: "15px" }}>{acc.account}</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={thStyle}>Date</th>
                <th style={thStyle}>Description</th>
                <th style={thStyle}>Debit</th>
                <th style={thStyle}>Credit</th>
              </tr>
            </thead>
            <tbody>
              {acc.entries.map((e, j) => (
                <tr key={j} style={{ ...hoverRow, cursor: "pointer" }}
                    onMouseEnter={(ev)=> ev.currentTarget.style.backgroundColor = "rgba(80,250,123,0.1)"}
                    onMouseLeave={(ev)=> ev.currentTarget.style.backgroundColor = "transparent"}>
                  <td style={tdStyle}>{formatDate(e.date)}</td>
                  <td style={tdStyle}>{e.description}</td>
                  <td style={tdStyle}>{e.debit !== 0 ? formatCurrency(e.debit) : "-"}</td>
                  <td style={tdStyle}>{e.credit !== 0 ? formatCurrency(e.credit) : "-"}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan={2} style={thStyle}>Total</th>
                <th style={thStyle}>{formatCurrency(acc.debitTotal)}</th>
                <th style={thStyle}>{formatCurrency(acc.creditTotal)}</th>
              </tr>
            </tfoot>
          </table>
        </div>
      ))}

      <div style={cardStyle}>
        <h3 style={{ color: "#8be9fd", marginBottom: "15px" }}>OVERALL TOTALS</h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={thStyle}>Total Debit</th>
              <th style={thStyle}>Total Credit</th>
              <th style={thStyle}>Balance</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={tdStyle}>{formatCurrency(totalDebit)}</td>
              <td style={tdStyle}>{formatCurrency(totalCredit)}</td>
              <td style={{...tdStyle, fontWeight: "700", color: totalDebit===totalCredit ? "#50fa7b" : "#ff5555"}}>
                {totalDebit === totalCredit ? "Balanced ✔" : "Not Balanced ✖"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Ledger;
