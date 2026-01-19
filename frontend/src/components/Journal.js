import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useDateFilter } from './context/DateFilterContext';

function Journal() {
  const [transactions, setTransactions] = useState([]);

  // ⭐ USE GLOBAL DATE FILTER
  const { startDate, endDate } = useDateFilter();

  useEffect(() => {
    const fetchJournal = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/reports/journal');
        setTransactions(res.data);
      } catch (err) {
        console.error('Failed to fetch journal:', err);
      }
    };
    fetchJournal();
  }, []);

  // ⭐ DATE FILTER BASED ON GLOBAL SIDEBAR VALUES
  const filteredTransactions = transactions.filter((t) => {
    const txDate = new Date(t.date).setHours(0, 0, 0, 0);
    const start = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null;
    const end = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : null;

    if (start && txDate < start) return false;
    if (end && txDate > end) return false;

    return true;
  });

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString)
      .toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
      .replace(',', '');
  };

  const formatCurrency = (amount) => {
    const value = Number(amount) || 0;
    return `₱${value.toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // ---------- STYLES ----------
  const containerStyle = {
    backgroundColor: '#282a36',
    color: '#f8f8f2',
    minHeight: '100vh',
    padding: '30px',
    fontFamily: 'Arial, sans-serif',
  };

  const headerStyle = {
    background: 'rgba(40,42,54,0.85)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '18px',
    padding: '25px 30px',
    marginBottom: '30px',
    boxShadow:
      '0 8px 30px rgba(0,255,255,0.2), 0 4px 20px rgba(0,0,0,0.3)',
    textAlign: 'center',
    fontSize: '32px',
    fontWeight: '900',
    color: '#50fa7b',
    letterSpacing: '2px',
    textTransform: 'uppercase',
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    overflow: 'hidden',
  };

  const thStyle = {
    border: '1px solid #6272a4',
    padding: '12px',
    backgroundColor: 'rgba(68,71,90,0.85)',
    color: '#8be9fd',
    textTransform: 'uppercase',
    fontWeight: '600',
    fontSize: '14px',
  };

  const tdStyle = {
    border: '1px solid #6272a4',
    padding: '10px',
    fontSize: '14px',
    color: '#f8f8f2',
  };

  const creditTdStyle = {
    ...tdStyle,
    paddingLeft: '30px',
    fontStyle: 'italic',
    color: '#ffb86c',
  };

  const noDataStyle = {
    color: '#ff5555',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: '20px',
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>General Journal</div>

      {filteredTransactions.length === 0 ? (
        <div style={noDataStyle}>No transactions recorded for this period.</div>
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
            {filteredTransactions.map((t, i) => (
              <React.Fragment key={i}>
                {/* Debit Row */}
                <tr>
                  <td style={tdStyle}>{formatDate(t.date)}</td>
                  <td style={tdStyle}>{t.description}</td>
                  <td style={tdStyle}>{t.debitAccount}</td>
                  <td style={tdStyle}>{formatCurrency(t.debit)}</td>
                  <td style={tdStyle}>-</td>
                </tr>

                {/* Credit Row */}
                <tr>
                  <td style={tdStyle}></td>
                  <td style={tdStyle}></td>
                  <td style={creditTdStyle}>{t.creditAccount}</td>
                  <td style={tdStyle}>-</td>
                  <td style={tdStyle}>{formatCurrency(t.credit)}</td>
                </tr>
              </React.Fragment>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Journal;
