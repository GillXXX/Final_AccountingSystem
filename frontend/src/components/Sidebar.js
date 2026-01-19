import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDateFilter } from "./context/DateFilterContext";

function Sidebar({ companyName }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // ⭐ GLOBAL DATE FILTER CONTEXT
  const { startDate, endDate, setStartDate, setEndDate } = useDateFilter();

  const toggleSidebar = () => setCollapsed(!collapsed);

  const menuItems = [
    { path: "/dashboard", label: "Dashboard", icon: "bi-speedometer2" },
    { path: "/transactions", label: "Transactions", icon: "bi-card-list" },
    { path: "/journal", label: "Journal Entries", icon: "bi-journal-text" },
    { path: "/ledger", label: "Ledger", icon: "bi-book" },
    { path: "/trial-balance", label: "Trial Balance", icon: "bi-columns-gap" },
    { path: "/financial-statement", label: "Financial Statement", icon: "bi-receipt" },
    { path: "/settings", label: "Settings", icon: "bi-gear" },
  ];

  const handleLogout = () => navigate("/");

  // ---------- STYLES ----------
  const sidebarStyle = {
    width: collapsed ? "70px" : "250px",
    backgroundColor: "#21222c",
    color: "#fff",
    minHeight: "100vh",
    paddingTop: "20px",
    transition: "width 0.3s",
    position: "fixed",
    top: 0,
    left: 0,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    zIndex: 1000,
    boxShadow: "2px 0 15px rgba(0,255,128,0.1)",
  };

  const dateBox = {
    background: "#1e1f29",
    padding: "10px",
    margin: "10px",
    borderRadius: "10px",
    color: "#f8f8f2",
    fontSize: "14px",
    boxShadow: "0 0 10px #50fa7b33",
  };

  const dateInput = {
    width: "100%",
    padding: "8px",
    marginTop: "5px",
    borderRadius: "8px",
    border: "1px solid #44475a",
    backgroundColor: "#282a36",
    color: "#f8f8f2",
  };

  const menuLinkStyle = (active) => ({
    display: "flex",
    alignItems: "center",
    padding: "12px 20px",
    margin: "5px 10px",
    borderRadius: "8px",
    textDecoration: "none",
    color: active ? "#50fa7b" : "#f8f8f2",
    backgroundColor: active ? "#44475a" : "transparent",
    boxShadow: active ? "0 0 10px #50fa7b33" : "none",
    transition: "all 0.2s",
    fontWeight: active ? "600" : "500",
  });

  return (
    <div style={sidebarStyle}>
      <div>
        {/* HEADER */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px 15px",
            marginBottom: "30px",
          }}
        >
          {/* Fynex Logo & Name */}
{!collapsed && (
  <Link
    to="/dashboard"
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#50fa7b",
      fontWeight: "900",
      fontSize: "24px",
      textDecoration: "none",
      letterSpacing: "1px",
      fontFamily: '"Orbitron", sans-serif',
      animation: "neonPulse 1.5s infinite alternate",
    }}
  >
    <i
      className="bi bi-calculator-fill"
      style={{
        fontSize: "36px",
        marginRight: "10px",
        color: "#8be9fd",
        textShadow:
          "0 0 10px #50fa7b, 0 0 20px #50fa7b, 0 0 30px #50fa7b, 0 0 40px #50fa7b88",
      }}
    ></i>
    {companyName}
  </Link>
)}

{/* Add this in your CSS (or in a <style> block) for the neon pulse animation */}
<style>
{`
@keyframes neonPulse {
  0% {
    text-shadow:
      0 0 5px #50fa7b,
      0 0 10px #50fa7b,
      0 0 20px #50fa7b,
      0 0 30px #50fa7b88;
  }
  50% {
    text-shadow:
      0 0 10px #50fa7b,
      0 0 20px #50fa7b,
      0 0 30px #50fa7b,
      0 0 50px #50fa7baa;
  }
  100% {
    text-shadow:
      0 0 15px #50fa7b,
      0 0 30px #50fa7b,
      0 0 45px #50fa7b,
      0 0 60px #50fa7bcc;
  }
}
`}
</style>


          {/* HIGH-TECH TOGGLE BUTTON */}
          <button
            onClick={toggleSidebar}
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              border: "2px solid #50fa7b",
              background: "transparent",
              color: "#50fa7b",
              cursor: "pointer",
              fontSize: "22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 10px #50fa7b, 0 0 20px #50fa7b33",
              transition: "all 0.3s ease-in-out",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.boxShadow =
                "0 0 15px #50fa7b, 0 0 25px #50fa7b77, 0 0 40px #50fa7b99")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.boxShadow =
                "0 0 10px #50fa7b, 0 0 20px #50fa7b33")
            }
          >
            <i className="bi bi-list"></i>
          </button>
        </div>

        {/* ⭐ GLOBAL DATE FILTER INPUTS */}
        {!collapsed && (
          <div style={dateBox}>
            <div style={{ fontSize: "12px", color: "#8be9fd" }}>
              📅 Reporting Period
            </div>

            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={dateInput}
            />

            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              style={dateInput}
            />
          </div>
        )}

        {/* MENU */}
        <ul style={{ listStyle: "none", padding: 0 }}>
          {menuItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link to={item.path} style={menuLinkStyle(active)}>
                  <i
                    className={`bi ${item.icon}`}
                    style={{ marginRight: collapsed ? 0 : "10px" }}
                  ></i>
                  {!collapsed && item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* LOGOUT */}
      <div style={{ padding: "15px", textAlign: "center" }}>
        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            padding: "10px",
            backgroundColor: "#ff5555",
            border: "none",
            borderRadius: "10px",
            color: "#fff",
            fontWeight: "bold",
            boxShadow: "0 0 10px #ff555533",
            transition: "all 0.3s",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.boxShadow =
              "0 0 15px #ff5555, 0 0 25px #ff555599")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.boxShadow = "0 0 10px #ff555533")
          }
        >
          <i className="bi bi-box-arrow-right"></i> {!collapsed && "Logout"}
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
