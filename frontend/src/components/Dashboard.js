import React, { useEffect, useRef, useState } from "react";
import { Card, Row, Col } from "react-bootstrap";
import { Chart, registerables } from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import axios from "axios";

Chart.register(...registerables, ChartDataLabels);

export default function Dashboard() {
  const [financials, setFinancials] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const incomeExpenseRef = useRef(null);
  const expensePieRef = useRef(null);

  // ------------------- Fetch data -------------------
  const fetchData = async () => {
    try {
      const [fsRes, txRes] = await Promise.all([
        axios.get("http://localhost:5000/api/reports/financial-statement"),
        axios.get("http://localhost:5000/api/transactions"),
      ]);

      setFinancials(fsRes.data);

      const sortedTx = txRes.data.sort(
        (a, b) => new Date(a.date) - new Date(b.date)
      );
      setTransactions(sortedTx);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  // ------------------- Draw charts -------------------
  useEffect(() => {
    if (!financials) return;

    const { incomeStatement } = financials;

    const netIncome = Number(incomeStatement?.netIncome || 0);
    const totalExpenses = Number(incomeStatement?.expenses || 0);
    const totalIncome = Number(incomeStatement?.revenue || 0);

    // --- Income vs Expenses Zigzag Line Chart ---
    const ctx = document.getElementById("incomeExpenseChart").getContext("2d");
    if (incomeExpenseRef.current) incomeExpenseRef.current.destroy();

    const gradientLine = ctx.createLinearGradient(0, 0, 0, 150);
    gradientLine.addColorStop(0, "rgba(139,233,253,1)");
    gradientLine.addColorStop(1, "rgba(72,199,255,0.5)");

    const gradientFill = ctx.createLinearGradient(0, 0, 0, 150);
    gradientFill.addColorStop(0, "rgba(139,233,253,0.3)");
    gradientFill.addColorStop(1, "rgba(72,199,255,0)");

    incomeExpenseRef.current = new Chart(ctx, {
      type: "line",
      data: {
        labels: ["Start", "Income", "Expenses"],
        datasets: [
          {
            label: "Income vs Expenses",
            data: [0, totalIncome, totalExpenses],
            borderColor: gradientLine,
            borderWidth: 6,
            fill: true,
            backgroundColor: gradientFill,
            pointRadius: 14,
            pointHoverRadius: 18,
            pointBackgroundColor: ["#50fa7b", "#8be9fd", "#ff5555"],
            pointBorderColor: "#f8f8f2",
            pointBorderWidth: 3,
            tension: 0,
          },
        ],
      },
      options: {
        responsive: true,
        animation: { duration: 1200, easing: "easeOutQuart" },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#282a36",
            titleColor: "#f8f8f2",
            bodyColor: "#f8f8f2",
            borderColor: "#8be9fd",
            borderWidth: 1,
            callbacks: {
              label: (ctx) => `₱${ctx.raw.toLocaleString()}`,
            },
          },
        },
        scales: {
          x: { display: false, grid: { color: "rgba(255,255,255,0.05)" } },
          y: {
            ticks: { color: "#f8f8f2" },
            grid: { color: "rgba(255,255,255,0.05)" },
          },
        },
      },
    });

    // --- Expenses vs Net Income Pie Chart ---
const pieCtx = document.getElementById("expensePieChart").getContext("2d");

// Destroy old pie chart instance before drawing a new one
if (expensePieRef.current) {
  expensePieRef.current.destroy();
}

const pieLabel = netIncome >= 0 ? "Net Income" : "Loss";

const pieColors = netIncome >= 0
  ? ["#ff0077", "#00d1ff"]
  : ["#ff0077", "#ffb600"];

const pieData = netIncome >= 0
  ? [totalExpenses, netIncome]
  : [totalExpenses, Math.abs(netIncome)];

expensePieRef.current = new Chart(pieCtx, {
  type: "pie",
  data: {
    labels: ["Expenses", pieLabel],
    datasets: [
      {
        data: pieData,
        backgroundColor: pieColors,
        borderWidth: 2,
        borderColor: "#1e1e2f",
        hoverOffset: 10,
      },
    ],
  },
  options: {
    responsive: true,
    animation: { duration: 1000 },
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "#f8f8f2",
          font: { size: 14, weight: "bold" },
        },
      },
      tooltip: {
        backgroundColor: "#1e1e2f",
        titleColor: "#f8f8f2",
        bodyColor: "#f8f8f2",
        borderColor: "#00d1ff",
        borderWidth: 1,
        callbacks: {
          label: (ctx) => `₱${ctx.raw.toLocaleString()}`,
        },
      },
    },
  },
});

    return () => {
      incomeExpenseRef.current?.destroy();
      expensePieRef.current?.destroy();
    };
  }, [financials]);

  // ------------------- Utilities -------------------
  const formatCurrency = (amount) =>
    `₱${Number(amount || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
  };

  if (!financials) return <div style={{ padding: "30px" }}>Loading dashboard...</div>;

  const { incomeStatement } = financials;
  const balanceSheet = financials.balanceSheet || {};
  const ownersEquity = financials.ownersEquity || {};

  const totalAssets = Number(balanceSheet.assets || 0);
  const totalLiabilities = Number(balanceSheet.liabilities || 0);
  const netIncome = Number(incomeStatement?.netIncome || 0);
  const equity = Number(ownersEquity.endingCapital || 0);

  const cardData = [
    { label: "Total Assets", value: totalAssets, bg: "linear-gradient(135deg, #8be9fd, #50fa7b)", icon: "💰" },
    { label: "Total Liabilities", value: totalLiabilities, bg: "linear-gradient(135deg, #ffb86c, #ff5555)", icon: "📉" },
    { label: "Net Income", value: netIncome, bg: "linear-gradient(135deg, #bd93f9, #ff79c6)", icon: "📈" },
    { label: "Equity", value: equity, bg: "linear-gradient(135deg, #f1fa8c, #50fa7b)", icon: "🏦" },
  ];

  // ------------------- Styles -------------------
  const containerStyle = { backgroundColor: "#1e1e2f", color: "#f8f8f2", minHeight: "100vh", padding: "25px" };
  const cardStyle = { borderRadius: "15px", border: "none", padding: "20px", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" };
  const tableStyle = { width: "100%", borderCollapse: "collapse", borderRadius: "8px", overflow: "hidden" };
  const thStyle = { border: "1px solid #6272a4", padding: "12px", backgroundColor: "rgba(68,71,90,0.85)", color: "#8be9fd", textTransform: "uppercase", fontWeight: "600", fontSize: "14px" };
  const tdStyle = { border: "1px solid #6272a4", padding: "10px", fontSize: "14px", color: "#f8f8f2" };
  const creditTdStyle = { ...tdStyle, paddingLeft: "30px", fontStyle: "italic", color: "#ffb86c" };

  // ------------------- Render -------------------
  return (
    <div style={containerStyle}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
        <h2 style={{ margin: 0 }}>💼 My Finance System</h2>
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <input type="text" placeholder="Search transactions..." style={{ padding: "5px 10px", borderRadius: "8px", border: "1px solid #6272a4", backgroundColor: "#44475a", color: "#f8f8f2" }} />
          <div style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}>
            <img src="https://i.pravatar.cc/40" alt="User Avatar" style={{ borderRadius: "50%" }} />
            <span>Admin</span>
          </div>
        </div>
      </header>

      {/* Dashboard Cards */}
      <Row className="mb-5">
        {cardData.map((c, idx) => (
          <Col md={3} sm={6} xs={12} key={idx} className="mb-4">
            <Card style={{ ...cardStyle, background: c.bg, color: "#282a36", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <h6 style={{ marginBottom: "10px" }}>{c.label}</h6>
                <h2>{formatCurrency(c.value)}</h2>
              </div>
              <div style={{ fontSize: "2.5rem" }}>{c.icon}</div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Charts */}
      <Row className="mb-5">
        <Col md={6} xs={12} className="mb-4">
          <Card style={{ ...cardStyle, backgroundColor: "#2a2a3d" }}>
            <h6 style={{ marginBottom: "15px" }}>Income vs Expenses</h6>
            <canvas id="incomeExpenseChart" height="120"></canvas>
          </Card>
        </Col>
        <Col md={6} xs={12} className="mb-4">
          <Card style={{ ...cardStyle, backgroundColor: "#2a2a3d" }}>
            <h6 style={{ marginBottom: "15px" }}>Expenses vs {netIncome >= 0 ? "Net Income" : "Loss"}</h6>
            <canvas id="expensePieChart" height="120"></canvas>
          </Card>
        </Col>
      </Row>

      {/* Recent Transactions */}
      <Card style={{ ...cardStyle, backgroundColor: "#2a2a3d", padding: "25px" }}>
        <h5 style={{ color: "#50fa7b", marginBottom: "20px" }}>Recent Transactions</h5>
        {transactions.length === 0 ? (
          <div style={{ color: "#ff5555", fontWeight: "bold", textAlign: "center", marginTop: "20px" }}>
            No transactions recorded yet.
          </div>
        ) : (
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Date</th>
                <th style={thStyle}>Description</th>
                <th style={thStyle}>Account</th>
                <th style={thStyle}>Debit (₱)</th>
                <th style={thStyle}>Credit (₱)</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(-5).map((t, i) => (
                <React.Fragment key={i}>
                  <tr>
                    <td style={tdStyle}>{formatDate(t.date)}</td>
                    <td style={tdStyle}>{t.description}</td>
                    <td style={tdStyle}>{t.debitAccount}</td>
                    <td style={tdStyle}>{t.debit ? formatCurrency(t.debit) : "-"}</td>
                    <td style={tdStyle}>-</td>
                  </tr>
                  <tr>
                    <td style={tdStyle}></td>
                    <td style={tdStyle}></td>
                    <td style={creditTdStyle}>{t.creditAccount}</td>
                    <td style={tdStyle}>-</td>
                    <td style={tdStyle}>{t.credit ? formatCurrency(t.credit) : "-"}</td>
                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
