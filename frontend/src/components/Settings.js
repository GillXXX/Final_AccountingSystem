import React, { useState } from "react";

function Settings({ companyName, setCompanyName }) {
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [currency, setCurrency] = useState("PHP");

  const handleSave = (e) => {
    e.preventDefault();
    alert(`✅ Company Info Saved Successfully!\n\nName: ${companyName}\nAddress: ${address}\nEmail: ${email}\nCurrency: ${currency}`);
  };

  // ---------- STYLES ----------
  const containerStyle = {
    background: "linear-gradient(135deg, #282a36 0%, #1c1f2a 100%)",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: '"Segoe UI", sans-serif',
    padding: "20px",
  };

  const cardStyle = {
    background: "rgba(40,42,54,0.9)",
    borderRadius: "20px",
    padding: "40px 35px",
    maxWidth: "600px",
    width: "100%",
    color: "#f8f8f2",
    boxShadow: "0 0 40px rgba(80,250,123,0.2), 0 0 60px rgba(139,233,253,0.1)",
    backdropFilter: "blur(15px)",
    border: "1px solid rgba(139,233,253,0.2)",
    transition: "all 0.3s ease-in-out",
  };

  const headerStyle = {
    fontSize: "28px",
    fontWeight: "900",
    color: "#50fa7b",
    textAlign: "center",
    marginBottom: "30px",
    letterSpacing: "1px",
    textShadow: "0 0 10px #50fa7b, 0 0 20px #8be9fd",
  };

  const labelStyle = {
    display: "block",
    marginBottom: "8px",
    color: "#8be9fd",
    fontWeight: "600",
    fontSize: "14px",
  };

  const inputStyle = {
    width: "100%",
    padding: "14px 16px",
    marginBottom: "25px",
    borderRadius: "12px",
    border: "none",
    background: "#44475a",
    color: "#f8f8f2",
    fontSize: "15px",
    boxShadow: "inset 0 0 6px rgba(0,0,0,0.3)",
    transition: "all 0.2s ease",
  };

  const inputFocusStyle = {
    outline: "none",
    boxShadow: "0 0 10px #50fa7b, inset 0 0 6px rgba(0,0,0,0.3)",
  };

  const buttonStyle = {
    width: "100%",
    padding: "14px 0",
    borderRadius: "14px",
    border: "none",
    background: "linear-gradient(90deg, #50fa7b, #8be9fd)",
    color: "#282a36",
    fontWeight: "bold",
    fontSize: "16px",
    cursor: "pointer",
    letterSpacing: "1px",
    transition: "all 0.3s ease",
    boxShadow: "0 0 10px rgba(80,250,123,0.6), 0 0 20px rgba(139,233,253,0.3)",
  };

  const buttonHoverStyle = {
    transform: "translateY(-2px)",
    boxShadow: "0 0 25px rgba(80,250,123,0.9), 0 0 50px rgba(139,233,253,0.6)",
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>⚡ Company Settings</div>
        <form onSubmit={handleSave}>
          <label style={labelStyle}>Company Name</label>
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            style={inputStyle}
            onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
            onBlur={(e) => Object.assign(e.target.style, inputStyle)}
            required
          />

          <label style={labelStyle}>Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            style={inputStyle}
            onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
            onBlur={(e) => Object.assign(e.target.style, inputStyle)}
            required
          />

          <label style={labelStyle}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
            onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
            onBlur={(e) => Object.assign(e.target.style, inputStyle)}
            required
          />

          <label style={labelStyle}>Default Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            style={inputStyle}
          >
            <option value="PHP">PHP</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>

          <button
            type="submit"
            style={buttonStyle}
            onMouseOver={(e) => Object.assign(e.target.style, buttonHoverStyle)}
            onMouseOut={(e) => Object.assign(e.target.style, buttonStyle)}
          >
            💾 Save Company Info
          </button>
        </form>
      </div>
    </div>
  );
}

export default Settings;
