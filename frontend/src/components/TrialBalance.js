import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useDateFilter } from './context/DateFilterContext';

function TrialBalance() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // DATE FILTER CONTEXT
  const { startDate, endDate } = useDateFilter();

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/reports/journal');
        setTransactions(res.data);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch transactions');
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

  // ---------- AGGREGATE ACCOUNT BALANCES ----------
  const accountBalances = {};
  filteredTransactions.forEach((t) => {
    const debit = Number(t.debit) || 0;
    const credit = Number(t.credit) || 0;

    if (!accountBalances[t.debitAccount]) accountBalances[t.debitAccount] = 0;
    accountBalances[t.debitAccount] += debit;

    if (!accountBalances[t.creditAccount]) accountBalances[t.creditAccount] = 0;
    accountBalances[t.creditAccount] -= credit;
  });

  const trialRows = Object.keys(accountBalances).map((acc) => {
    const balance = accountBalances[acc];
    return {
      account: acc,
      debit: balance >= 0 ? balance : 0,
      credit: balance < 0 ? -balance : 0
    };
  });

  const totalDebit = trialRows.reduce((sum, row) => sum + row.debit, 0);
  const totalCredit = trialRows.reduce((sum, row) => sum + row.credit, 0);
  const isBalanced = totalDebit === totalCredit;

  const formatCurrency = (amount) =>
    `₱${Number(amount).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // ---------- STYLES ----------
  const containerStyle = { backgroundColor: '#282a36', color: '#f8f8f2', minHeight: '100vh', padding: '30px', fontFamily: 'Arial, sans-serif' };
  const headerStyle = { background: 'rgba(40,42,54,0.85)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '18px', padding: '25px 30px', marginBottom: '30px', boxShadow: '0 8px 30px rgba(0,255,255,0.2), 0 4px 20px rgba(0,0,0,0.3)', textAlign: 'center', fontSize: '32px', fontWeight: '900', color: '#50fa7b', letterSpacing: '2px', textTransform: 'uppercase' };
  const cardStyle = { background: 'rgba(68,71,90,0.85)', backdropFilter: 'blur(10px)', padding: '20px', borderRadius: '15px', boxShadow: '0 5px 20px rgba(0,255,255,0.1), 0 4px 15px rgba(0,0,0,0.3)' };
  const tableStyle = { width: '100%', borderCollapse: 'collapse', marginTop: '10px', borderRadius: '2px', overflow: 'hidden' };
  const thStyle = { border: '1px solid #6272a4', padding: '12px', backgroundColor: 'rgba(68,71,90,0.85)', color: '#8be9fd', textTransform: 'uppercase', fontWeight: '600', fontSize: '14px' };
  const tdStyle = { border: '1px solid #6272a4', padding: '10px', fontSize: '14px', color: '#f8f8f2' };
  const totalStyle = { fontWeight: '700', color: '#50fa7b', backgroundColor: 'rgba(68,71,90,0.85)', textAlign: 'center' };
  const alertStyle = (success) => ({
    marginTop: '20px',
    padding: '15px',
    borderRadius: '10px',
    backgroundColor: success ? '#50fa7b33' : '#ff555533',
    color: success ? '#50fa7b' : '#ff5555',
    fontWeight: 'bold',
    textAlign: 'center',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
  });

  if (loading) return <div style={containerStyle}>Loading trial balance...</div>;
  if (error) return <div style={containerStyle}>{error}</div>;
  if (filteredTransactions.length === 0) return <div style={containerStyle}>No transactions recorded in selected period.</div>;

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>Trial Balance</div>
      <div style={cardStyle}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Account</th>
              <th style={thStyle}>Debit (₱)</th>
              <th style={thStyle}>Credit (₱)</th>
            </tr>
          </thead>
          <tbody>
            {trialRows.map((row, i) => (
              <tr key={i}>
                <td style={tdStyle}>{row.account}</td>
                <td style={tdStyle}>{row.debit !== 0 ? formatCurrency(row.debit) : '-'}</td>
                <td style={tdStyle}>{row.credit !== 0 ? formatCurrency(row.credit) : '-'}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th style={totalStyle}>Total</th>
              <th style={totalStyle}>{formatCurrency(totalDebit)}</th>
              <th style={totalStyle}>{formatCurrency(totalCredit)}</th>
            </tr>
          </tfoot>
        </table>
        <div style={alertStyle(isBalanced)}>
          {isBalanced ? '✅ Trial balance is balanced.' : '⚠ Trial balance is NOT balanced!'}
        </div>
      </div>
    </div>
  );
}

export default TrialBalance;
