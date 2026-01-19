import React, { useState } from 'react';
import axios from 'axios'; // make sure axios is installed

function Register({ onBack }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/register', {
        fullName,
        email,
        username,
        password,
        phone,
      });

      alert(response.data.message); // "User registered successfully"
      onBack(); // go back to login
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // ---- Styles ----
  const containerStyle = {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'radial-gradient(circle at top left, #50fa7b, #6272a4)',
    fontFamily: 'Arial, sans-serif',
  };

  const cardStyle = {
    background: 'rgba(40,42,54,0.95)',
    padding: '40px 30px',
    borderRadius: '20px',
    boxShadow: '0 0 20px rgba(80,250,123,0.4), 0 0 40px rgba(139,233,253,0.2)',
    width: '100%',
    maxWidth: '450px',
    color: '#f8f8f2',
    textAlign: 'center',
    backdropFilter: 'blur(10px)',
  };

  const inputStyle = {
    width: '100%',
    padding: '12px',
    marginBottom: '15px',
    borderRadius: '10px',
    border: 'none',
    color: '#282a36',
    backgroundColor: '#f7f9ffff',
    fontSize: '14px',
  };

  const buttonStyle = {
    width: '100%',
    padding: '14px',
    border: 'none',
    borderRadius: '12px',
    backgroundColor: '#50fa7b',
    color: '#282a36',
    fontWeight: 'bold',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 0 10px rgba(80,250,123,0.6)',
    marginTop: '10px',
  };

  const toggleStyle = {
    marginTop: '15px',
    fontSize: '14px',
    color: '#8be9fd',
    cursor: 'pointer',
    textDecoration: 'underline',
  };

  const errorStyle = {
    color: '#ff5555',
    fontWeight: 'bold',
    marginBottom: '15px',
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h2 style={{ marginBottom: '25px', color: '#50fa7b', textTransform: 'uppercase', letterSpacing: '1px' }}>Register</h2>
        {error && <div style={errorStyle}>{error}</div>}
        <form onSubmit={handleRegister}>
          <input
            style={inputStyle}
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <input
            style={inputStyle}
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            style={inputStyle}
            placeholder="Phone Number"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <input
            style={inputStyle}
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            style={inputStyle}
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <input
            style={inputStyle}
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <button type="submit" style={buttonStyle} disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <div style={toggleStyle} onClick={onBack}>
          Already have an account? Login
        </div>
      </div>
    </div>
  );
}

export default Register;
