import React, { useState, useEffect } from "react";
import axios from "axios";
import { useDateFilter } from "./context/DateFilterContext";

function FinancialStatement() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // DATE FILTER CONTEXT
  const { startDate, endDate } = useDateFilter();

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

  // ---------- FILTER TRANSACTIONS BY DATE ----------
  const filteredTransactions = transactions.filter((t) => {
    const tDate = new Date(t.date);
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0); // inclusive start
      if (tDate < start) return false;
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // inclusive end
      if (tDate > end) return false;
    }
    return true;
  });

  if (loading) return <div style={{ padding: "30px" }}>Loading financial statement...</div>;
  if (error) return <div style={{ padding: "30px" }}>{error}</div>;
  if (filteredTransactions.length === 0) return <div style={{ padding: "30px" }}>No transactions in selected period.</div>;

  // ------------------- STEP 1: Aggregate debits and credits -------------------
  const balances = {};
  filteredTransactions.forEach(t => {
    if (!balances[t.debitAccount]) balances[t.debitAccount] = { debit: 0, credit: 0 };
    if (!balances[t.creditAccount]) balances[t.creditAccount] = { debit: 0, credit: 0 };

    balances[t.debitAccount].debit += Number(t.debit) || 0;
    balances[t.creditAccount].credit += Number(t.credit) || 0;
  });

  // ------------------- STEP 2: Account type helpers -------------------
  const accountType = (acc) => {
    if (["Cash","Supplies","Accounts Receivable","Equipment","Inventory","Prepaid Rent","Prepaid Insurance"].includes(acc)) return "asset";
    if (["Accounts Payable","Notes Payable","Unearned Revenue"].includes(acc)) return "liability";
    if (acc.toLowerCase().includes("revenue")) return "revenue";
    if (acc.toLowerCase().includes("expense") || acc.toLowerCase().includes("rent")) return "expense";
    if (acc.toLowerCase().includes("capital")) return "capital";
    if (acc.toLowerCase().includes("drawing") || acc.toLowerCase().includes("withdrawal")) return "drawing";
    return "other";
  };

  const getBalance = (acc, type) => {
    const { debit, credit } = balances[acc] || { debit: 0, credit: 0 };
    switch (type) {
      case "asset":
      case "expense":
      case "drawing":
        return debit - credit;
      case "liability":
      case "revenue":
      case "capital":
        return credit - debit;
      default:
        return 0;
    }
  };

  // ------------------- STEP 3: Categorize balances -------------------
  let assets = 0, liabilities = 0, revenue = 0, expenses = 0, capital = 0, drawings = 0;

  Object.keys(balances).forEach(acc => {
    const type = accountType(acc);
    const bal = getBalance(acc, type);
    if (type === "asset") assets += bal;
    else if (type === "liability") liabilities += Math.max(0, bal);
    else if (type === "revenue") revenue += bal;
    else if (type === "expense") expenses += bal;
    else if (type === "capital") capital += bal;
    else if (type === "drawing") drawings += bal;
  });

  // ------------------- STEP 4: Compute Net Income & Ending Capital -------------------
  const netIncome = revenue - expenses;
  const endingCapitalStatement = capital + netIncome - drawings;
  const endingCapitalBalanceSheet = assets - liabilities;
  const totalAssets = assets;
  const totalLiabEquity = liabilities + endingCapitalBalanceSheet;
  const isBalanced = totalAssets === totalLiabEquity;

  const formatCurrency = (amount) =>
    `₱${Number(amount).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // ------------------- STYLES -------------------
  const styles = {
    container: { background: "linear-gradient(135deg, #1f1f2e, #282a36)", color: "#f8f8f2", minHeight: "100vh", padding: "30px", fontFamily: "Arial, sans-serif" },
    header: { fontSize: "36px", fontWeight: "900", textAlign: "center", marginBottom: "40px", color: "#50fa7b", textShadow: "0 4px 15px rgba(0,255,128,0.3)" },
    card: { background: "rgba(40,42,54,0.9)", padding: "25px", borderRadius: "20px", marginBottom: "30px", boxShadow: "0 8px 30px rgba(0,255,255,0.2), 0 4px 15px rgba(0,0,0,0.3)", transition: "all 0.3s ease-in-out", backdropFilter: "blur(12px)" },
    table: { width: "100%", borderCollapse: "collapse", marginTop: "15px" },
    td: { borderBottom: "1px solid rgba(255,255,255,0.1)", padding: "12px", fontSize: "16px" },
    totalRow: { fontWeight: "700", color: "#50fa7b", textAlign: "right", fontSize: "18px", padding: "12px" },
    formula: { fontSize: "12px", color: "#8be9fd", display: "block", marginTop: "3px" },
    balanceAlert: { display: "flex", alignItems: "center", justifyContent: "center", marginTop: "20px", padding: "12px", borderRadius: "12px", fontWeight: "bold", fontSize: "16px" },
    h3: { color: "#f8f8f2", borderBottom: "1px solid #6272a4", paddingBottom: "10px" },
  };

  // ------------------- RENDER -------------------
  return (
    <div style={styles.container}>
      <div style={styles.header}>Financial Statement</div>

      {/* INCOME STATEMENT */}
      <div style={styles.card}>
        <h3 style={styles.h3}>Income Statement</h3>
        <table style={styles.table}>
          <tbody>
            <tr>
              <td style={styles.td}>Revenue</td>
              <td style={styles.td}>
                {formatCurrency(revenue)}
                <span style={styles.formula}>Formula: Sum of all revenue accounts</span>
              </td>
            </tr>
            <tr>
              <td style={styles.td}>Expenses</td>
              <td style={styles.td}>
                {formatCurrency(expenses)}
                <span style={{ ...styles.formula, color: "#ff79c6" }}>Formula: Sum of all expense accounts</span>
              </td>
            </tr>
            <tr>
              <td style={styles.totalRow}>Net Income</td>
              <td style={styles.totalRow}>
                {formatCurrency(netIncome)}
                <span style={{ ...styles.formula, color: "#f1fa8c" }}>Formula: Revenue - Expenses</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* OWNER'S EQUITY */}
      <div style={styles.card}>
        <h3 style={styles.h3}>Statement of Owner's Equity</h3>
        <table style={styles.table}>
          <tbody>
            <tr>
              <td style={styles.td}>Capital (Beginning)</td>
              <td style={styles.td}>
                {formatCurrency(capital)}
                <span style={styles.formula}>Last period ending capital</span>
              </td>
            </tr>
            <tr>
              <td style={styles.td}>Add: Net Income</td>
              <td style={styles.td}>
                {formatCurrency(netIncome)}
                <span style={{ ...styles.formula, color: "#f1fa8c" }}>From Income Statement</span>
              </td>
            </tr>
            <tr>
              <td style={styles.td}>Less: Drawings</td>
              <td style={styles.td}>
                {formatCurrency(drawings)}
                <span style={{ ...styles.formula, color: "#ff5555" }}>Owner withdrawals</span>
              </td>
            </tr>
            <tr>
              <td style={styles.totalRow}>Ending Capital</td>
              <td style={styles.totalRow}>
                {formatCurrency(endingCapitalStatement)}
                <span style={{ ...styles.formula, color: "#50fa7b" }}>Formula: Capital + Net Income - Drawings</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* BALANCE SHEET */}
      <div style={styles.card}>
        <h3 style={styles.h3}>Balance Sheet</h3>
        <table style={styles.table}>
          <tbody>
            <tr>
              <td style={styles.td}>Assets</td>
              <td style={styles.td}>
                {formatCurrency(totalAssets)}
                <span style={styles.formula}>Sum of all asset balances</span>
              </td>
            </tr>
            <tr>
              <td style={styles.td}>Liabilities</td>
              <td style={styles.td}>
                {formatCurrency(liabilities)}
                <span style={{ ...styles.formula, color: "#ff5555" }}>Sum of all liabilities</span>
              </td>
            </tr>
            <tr>
              <td style={styles.td}>Owner's Equity</td>
              <td style={styles.td}>
                {formatCurrency(endingCapitalBalanceSheet)}
                <span style={{ ...styles.formula, color: "#50fa7b" }}>Formula: Assets - Liabilities</span>
              </td>
            </tr>
            <tr>
              <td style={styles.totalRow}>Total Liabilities & Equity</td>
              <td style={styles.totalRow}>
                {formatCurrency(totalLiabEquity)}
                <span style={{ ...styles.formula, color: "#f1fa8c" }}>Formula: Liabilities + Owner's Equity</span>
              </td>
            </tr>
          </tbody>
        </table>

        <div
          style={{
            ...styles.balanceAlert,
            backgroundColor: isBalanced ? "rgba(80,250,123,0.2)" : "rgba(255,85,85,0.2)",
            color: isBalanced ? "#50fa7b" : "#ff5555",
          }}
        >
          {isBalanced ? "Balanced ✅" : "Not Balanced ⚠"}
        </div>
      </div>
    </div>
  );
}

export default FinancialStatement;
