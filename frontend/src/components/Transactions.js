// src/components/Transactions.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [debitAccount, setDebitAccount] = useState('');
  const [creditAccount, setCreditAccount] = useState('');
  const [debit, setDebit] = useState('');
  const [credit, setCredit] = useState('');
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const accounts = [
    'Cash', 'Owners Capital', 'Accounts Receivable', 'Supplies', 'Equipment',
    'Service Revenue', 'Sales Revenue', 'Salaries Expense', 'Utilities Expense',
    'Accounts Payable', 'Notes Payable', 'Drawing'
  ];

  const fetchTransactions = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/transactions');
      setTransactions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleAddOrUpdate = async (e) => {
    e.preventDefault();
    if (!debit && !credit) {
      setError('Enter at least Debit or Credit amount.');
      return;
    }
    const payload = {
      date,
      description,
      debitAccount,
      creditAccount,
      debit: debit ? Number(debit) : 0,
      credit: credit ? Number(credit) : 0,
      user_id: 1
    };
    try {
      if (editId) {
        await axios.put(`http://localhost:5000/api/transactions/${editId}`, payload);
      } else {
        await axios.post('http://localhost:5000/api/transactions', payload);
      }
      fetchTransactions();
      resetForm();
    } catch (err) {
      setError('Failed to save transaction.');
      console.error(err);
    }
  };

  const handleEdit = (t) => {
    setDate(t.date);
    setDescription(t.description);
    setDebitAccount(t.debit_account);
    setCreditAccount(t.credit_account);
    setDebit(t.debit);
    setCredit(t.credit);
    setEditId(t.id);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/transactions/${id}`);
      fetchTransactions();
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setDate('');
    setDescription('');
    setDebitAccount('');
    setCreditAccount('');
    setDebit('');
    setCredit('');
    setEditId(null);
    setError('');
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // ---------- STYLES ----------
  const containerStyle = {
    background: 'linear-gradient(135deg, #1f1f2e, #282a36)',
    color: '#f8f8f2',
    minHeight: '100vh',
    padding: '30px',
    fontFamily: '"Orbitron", sans-serif'
  };

  const headerStyle = {
    background: 'rgba(40,42,54,0.85)',
    backdropFilter: 'blur(12px)',
    borderRadius: '18px',
    padding: '25px 30px',
    marginBottom: '30px',
    boxShadow: '0 8px 30px rgba(80,250,123,0.2), 0 4px 20px rgba(0,0,0,0.3)',
    textAlign: 'center',
    fontSize: '32px',
    fontWeight: '900',
    color: '#50fa7b',
    textTransform: 'uppercase',
    letterSpacing: '2px',
  };

  const cardStyle = {
    background: 'rgba(68,71,90,0.85)',
    backdropFilter: 'blur(10px)',
    padding: '20px',
    borderRadius: '15px',
    marginBottom: '25px',
    boxShadow: '0 5px 20px rgba(80,250,123,0.2), 0 4px 15px rgba(0,0,0,0.3)',
    transition: 'all 0.3s ease-in-out'
  };

  const inputStyle = {
    backgroundColor: '#6272a4',
    border: 'none',
    color: '#f8f8f2',
    padding: '10px 14px',
    borderRadius: '8px',
    marginBottom: '10px',
    width: '100%',
    fontSize: '14px',
    fontWeight: '500'
  };

  const buttonStyle = {
    backgroundColor: '#8be9fd',
    border: 'none',
    color: '#282a36',
    padding: '12px 0',
    borderRadius: '10px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '16px',
    width: '100%',
    transition: 'all 0.3s ease',
    boxShadow: '0 0 10px rgba(139,233,253,0.6)'
  };

  const buttonHoverStyle = {
    boxShadow: '0 0 25px rgba(139,233,253,1)',
    transform: 'translateY(-2px)'
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '20px',
    borderRadius: '10px',
    overflow: 'hidden'
  };

  const thStyle = {
    border: '1px solid #6272a4',
    padding: '12px',
    backgroundColor: 'rgba(68,71,90,0.85)',
    color: '#8be9fd',
    textTransform: 'uppercase',
    fontWeight: '600',
    fontSize: '14px',
    textAlign: 'center'
  };

  const tdStyle = {
    border: '1px solid #6272a4',
    padding: '10px',
    fontSize: '14px',
    textAlign: 'center'
  };

  const actionBtnStyle = {
    marginRight: '5px',
    padding: '6px 12px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 'bold',
    transition: 'all 0.2s ease'
  };

  const errorStyle = {
    color: '#ff5555',
    marginBottom: '10px',
    fontWeight: 'bold'
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>Transactions</div>

      <div style={cardStyle}>
        <form onSubmit={handleAddOrUpdate}>
          {error && <div style={errorStyle}>{error}</div>}

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <label>Date</label>
              <input type="date" style={inputStyle} value={date} onChange={e => setDate(e.target.value)} required />
            </div>
            <div style={{ flex: 2, minWidth: '200px' }}>
              <label>Description</label>
              <input type="text" placeholder="Enter description" style={inputStyle} value={description} onChange={e => setDescription(e.target.value)} required />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <label>Debit Account</label>
              <input list="accounts" placeholder="Debit Account" style={inputStyle} value={debitAccount} onChange={e => setDebitAccount(e.target.value)} />
              <datalist id="accounts">{accounts.map((acc, i) => <option key={i} value={acc} />)}</datalist>
            </div>
            <div style={{ flex: 1, minWidth: '120px' }}>
              <label>Debit Amount</label>
              <input type="number" placeholder="₱0" style={inputStyle} value={debit} onChange={e => setDebit(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <label>Credit Account</label>
              <input list="accounts" placeholder="Credit Account" style={inputStyle} value={creditAccount} onChange={e => setCreditAccount(e.target.value)} />
            </div>
            <div style={{ flex: 1, minWidth: '120px' }}>
              <label>Credit Amount</label>
              <input type="number" placeholder="₱0" style={inputStyle} value={credit} onChange={e => setCredit(e.target.value)} />
            </div>
          </div>

          <button
            type="submit"
            style={buttonStyle}
            onMouseOver={e => Object.assign(e.target.style, buttonHoverStyle)}
            onMouseOut={e => Object.assign(e.target.style, buttonStyle)}
          >
            {editId ? 'Update Transaction' : 'Add Transaction'}
          </button>
        </form>
      </div>

      <h3 style={{ color: '#8be9fd', marginBottom: '15px' }}>Journal Preview</h3>
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thStyle}>Date</th>
            <th style={thStyle}>Description</th>
            <th style={thStyle}>Debit Account</th>
            <th style={thStyle}>Debit (₱)</th>
            <th style={thStyle}>Credit Account</th>
            <th style={thStyle}>Credit (₱)</th>
            <th style={thStyle}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map(t => (
            <tr key={t.id} style={{ transition: 'background 0.2s', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(80,250,123,0.1)'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
              <td style={tdStyle}>{formatDate(t.date)}</td>
              <td style={tdStyle}>{t.description}</td>
              <td style={tdStyle}>{t.debit_account}</td>
              <td style={tdStyle}>{t.debit ? `₱${t.debit.toLocaleString()}` : '-'}</td>
              <td style={tdStyle}>{t.credit_account}</td>
              <td style={tdStyle}>{t.credit ? `₱${t.credit.toLocaleString()}` : '-'}</td>
              <td style={tdStyle}>
                <button style={{ ...actionBtnStyle, backgroundColor: '#ffb86c' }} onClick={() => handleEdit(t)}>Edit</button>
                <button style={{ ...actionBtnStyle, backgroundColor: '#ff5555', color: '#fff' }} onClick={() => handleDelete(t.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Transactions;
