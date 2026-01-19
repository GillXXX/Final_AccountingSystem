// server.js
const express = require('express');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcrypt');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// =========================
// MySQL Connection
// =========================
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '', // your MySQL password
  database: 'fynex_finance',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// =========================
// UTILITY FUNCTION
// =========================
const calculateBalances = (transactions) => {
  const balances = {};
  transactions.forEach(t => {
    if (!balances[t.debit_account]) balances[t.debit_account] = 0;
    balances[t.debit_account] += t.debit;

    if (!balances[t.credit_account]) balances[t.credit_account] = 0;
    balances[t.credit_account] -= t.credit;
  });
  return balances;
};

// =========================
// USER ROUTES
// =========================

// Register user
app.post('/api/register', async (req, res) => {
  const { fullName, email, username, password, phone } = req.body;
  try {
    const [existing] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    if (existing.length > 0) return res.status(400).json({ message: 'Username already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      'INSERT INTO users (full_name, email, username, password, phone) VALUES (?, ?, ?, ?, ?)',
      [fullName, email, username, hashedPassword, phone]
    );

    res.json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login user
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    if (users.length === 0) return res.status(400).json({ message: 'Invalid credentials' });

    const validPassword = await bcrypt.compare(password, users[0].password);
    if (!validPassword) return res.status(400).json({ message: 'Invalid credentials' });

    res.json({ message: 'Login successful', user: users[0] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// =========================
// TRANSACTIONS ROUTES
// =========================

// Get all transactions
app.get('/api/transactions', async (req, res) => {
  try {
    const [transactions] = await pool.query('SELECT * FROM transactions ORDER BY date DESC, id DESC');
    const mapped = transactions.map(t => ({
      id: t.id,
      user_id: t.user_id,
      date: t.date,
      description: t.description,
      debitAccount: t.debit_account,
      creditAccount: t.credit_account,
      debit: t.debit,
      credit: t.credit
    }));
    res.json(mapped);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add transaction
app.post('/api/transactions', async (req, res) => {
  let { user_id, date, description, debitAccount, creditAccount, debit, credit } = req.body;
  const uid = user_id || 1; // default to user 1

  debit = Number(debit) || 0;
  credit = Number(credit) || 0;

  if (!date || !description || !debitAccount || !creditAccount)
    return res.status(400).json({ message: 'Date, description, debit and credit accounts are required.' });

  if (debit <= 0 && credit <= 0)
    return res.status(400).json({ message: 'Either debit or credit must be greater than 0.' });

  try {
    const [result] = await pool.query(
      `INSERT INTO transactions (user_id, date, description, debit_account, credit_account, debit, credit)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [uid, date, description, debitAccount, creditAccount, debit, credit]
    );
    res.json({ message: 'Transaction added successfully', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save transaction', error: err.message });
  }
});

// Update transaction
app.put('/api/transactions/:id', async (req, res) => {
  const { id } = req.params;
  const { date, description, debitAccount, creditAccount, debit, credit } = req.body;

  try {
    await pool.query(
      `UPDATE transactions SET date=?, description=?, debit_account=?, credit_account=?, debit=?, credit=? WHERE id=?`,
      [date, description, debitAccount, creditAccount, debit || 0, credit || 0, id]
    );
    res.json({ message: 'Transaction updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update transaction', error: err.message });
  }
});

// Delete transaction
app.delete('/api/transactions/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM transactions WHERE id=?', [id]);
    res.json({ message: 'Transaction deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete transaction', error: err.message });
  }
});

// =========================
// SETTINGS ROUTES
// =========================

// Get system settings
app.get('/api/settings', async (req, res) => {
  try {
    const [settings] = await pool.query('SELECT * FROM settings LIMIT 1');
    res.json(settings[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update system settings
app.put('/api/settings', async (req, res) => {
  const { companyName, address, email, currency } = req.body;
  try {
    await pool.query(
      'UPDATE settings SET companyName=?, address=?, email=?, currency=? WHERE id=1',
      [companyName, address, email, currency]
    );
    res.json({ message: 'Settings updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// =========================
// REPORTS ROUTES
// =========================

// Journal
app.get('/api/reports/journal', async (req, res) => {
  try {
    const [transactions] = await pool.query('SELECT * FROM transactions ORDER BY date ASC');
    const journal = transactions.map(t => ({
      date: t.date,
      description: t.description,
      debitAccount: t.debit_account,
      creditAccount: t.credit_account,
      debit: t.debit,
      credit: t.credit
    }));
    res.json(journal);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch journal', error: err.message });
  }
});

// Ledger
app.get('/api/reports/ledger', async (req, res) => {
  try {
    const [transactions] = await pool.query('SELECT * FROM transactions ORDER BY date ASC');
    const balances = calculateBalances(transactions);

    const accounts = [...new Set([...transactions.map(t => t.debit_account), ...transactions.map(t => t.credit_account)])];
    const ledger = accounts.map(acc => {
      let debitTotal = 0, creditTotal = 0;
      const entries = transactions.filter(t => t.debit_account === acc || t.credit_account === acc)
        .map(t => {
          const debit = t.debit_account === acc ? t.debit : 0;
          const credit = t.credit_account === acc ? t.credit : 0;
          debitTotal += debit;
          creditTotal += credit;
          return { date: t.date, description: t.description, debit, credit };
        });
      return { account: acc, entries, debitTotal, creditTotal, balance: debitTotal - creditTotal };
    });

    const totalDebit = ledger.reduce((sum, a) => sum + a.debitTotal, 0);
    const totalCredit = ledger.reduce((sum, a) => sum + a.creditTotal, 0);

    res.json({ ledger, totalDebit, totalCredit });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch ledger', error: err.message });
  }
});

// Trial Balance
app.get('/api/reports/trial-balance', async (req, res) => {
  try {
    const [transactions] = await pool.query('SELECT * FROM transactions ORDER BY date ASC');
    const balances = calculateBalances(transactions);

    const trialBalance = Object.keys(balances).map(acc => {
      const bal = balances[acc];
      return { account: acc, debit: bal >= 0 ? bal : 0, credit: bal < 0 ? -bal : 0 };
    });

    const totalDebit = trialBalance.reduce((sum, row) => sum + row.debit, 0);
    const totalCredit = trialBalance.reduce((sum, row) => sum + row.credit, 0);

    res.json({ trialBalance, totalDebit, totalCredit, balanced: totalDebit === totalCredit });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch trial balance', error: err.message });
  }
});

app.get('/api/reports/financial-statement', async (req, res) => {
  try {
    // ------------------- Fetch transactions -------------------
    const [transactions] = await pool.query('SELECT * FROM transactions ORDER BY date ASC');

    // ------------------- Map DB columns to camelCase -------------------
    const mappedTransactions = transactions.map(t => ({
      id: t.id,
      user_id: t.user_id,
      date: t.date,
      description: t.description,
      debitAccount: t.debit_account,
      creditAccount: t.credit_account,
      debit: Number(t.debit) || 0,
      credit: Number(t.credit) || 0
    }));

    // ------------------- Aggregate balances -------------------
    const balances = {};
    mappedTransactions.forEach(t => {
      if (!balances[t.debitAccount]) balances[t.debitAccount] = { debit: 0, credit: 0 };
      if (!balances[t.creditAccount]) balances[t.creditAccount] = { debit: 0, credit: 0 };

      balances[t.debitAccount].debit += t.debit;
      balances[t.creditAccount].credit += t.credit;
    });

    // ------------------- Categorize accounts -------------------
    const isAsset = acc => ["Cash","Supplies","Accounts Receivable","Equipment","Inventory","Prepaid Rent","Prepaid Insurance"].includes(acc);
    const isLiability = acc => ["Accounts Payable","Notes Payable","Unearned Revenue"].includes(acc);
    const isRevenue = acc => acc.toLowerCase().includes("revenue");
    const isExpense = acc => acc.toLowerCase().includes("expense") || acc.toLowerCase().includes("rent");
    const isCapital = acc => acc.toLowerCase().includes("capital");
    const isDrawing = acc => acc.toLowerCase().includes("drawing") || acc.toLowerCase().includes("withdrawal");

    // ------------------- Compute totals -------------------
    let totalAssets = 0;
    let totalLiabilities = 0;
    let revenue = 0;
    let expenses = 0;
    let capital = 0;
    let drawings = 0;

    Object.keys(balances).forEach(acc => {
      const { debit, credit } = balances[acc];

      if (isAsset(acc)) totalAssets += debit - credit;
      else if (isLiability(acc)) totalLiabilities += credit - debit; // Liabilities normally credit balance
      else if (isRevenue(acc)) revenue += credit - debit;
      else if (isExpense(acc)) expenses += debit - credit;
      else if (isCapital(acc)) capital += credit - debit;
      else if (isDrawing(acc)) drawings += debit - credit;
    });

    // ------------------- Compute Net Income & Ending Capital -------------------
    const netIncome = revenue - expenses;
    const endingCapital = capital + netIncome - drawings;

    // ------------------- Balance Sheet -------------------
    const balanceSheetEquity = endingCapital; // Owner's Equity = Ending Capital
    const totalLiabEquity = totalLiabilities + balanceSheetEquity;
    const balanced = totalAssets === totalLiabEquity;

    // ------------------- Ensure no negative totals -------------------
    totalLiabilities = Math.max(0, totalLiabilities);
    totalAssets = Math.max(0, totalAssets);

    // ------------------- Return JSON -------------------
    res.json({
      transactions: mappedTransactions,
      incomeStatement: { revenue, expenses, netIncome },
      ownersEquity: { capital, netIncome, drawings, endingCapital },
      balanceSheet: {
        assets: totalAssets,
        liabilities: totalLiabilities,
        equity: balanceSheetEquity,
        totalAssets,
        totalLiabilities,
        totalEquity: balanceSheetEquity,
        balanced
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch financial statement', error: err.message });
  }
});


// =========================
// START SERVER
// =========================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
