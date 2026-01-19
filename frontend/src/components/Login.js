import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Register from './Register';
import { AuthContext } from './context/AuthContext'; // Make sure AuthContext exists

function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showRegister, setShowRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Login failed');
        return;
      }

      login(data.user); // store user in context + localStorage
      navigate('/dashboard'); // redirect to dashboard
    } catch (err) {
      setError('Server error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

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
    maxWidth: '400px',
    color: '#f8f8f2',
    textAlign: 'center',
    backdropFilter: 'blur(10px)',
  };

  const inputStyle = {
    width: '100%',
    padding: '12px',
    marginBottom: '20px',
    borderRadius: '10px',
    border: 'none',
    backgroundColor: '#6272a4',
    color: '#f8f8f2',
    fontSize: '14px',
  };

  const buttonStyle = {
    width: '100%',
    padding: '12px',
    border: 'none',
    borderRadius: '12px',
    backgroundColor: '#8be9fd',
    color: '#282a36',
    fontWeight: 'bold',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 0 10px rgba(139,233,253,0.6)',
  };

  const toggleStyle = {
    marginTop: '15px',
    fontSize: '14px',
    color: '#50fa7b',
    cursor: 'pointer',
    textDecoration: 'underline',
  };

  const errorStyle = {
    color: '#ff5555',
    marginBottom: '15px',
    fontWeight: 'bold',
  };

  // Show Register component if toggled
  if (showRegister) return <Register onBack={() => setShowRegister(false)} />;

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h2 style={{ marginBottom: '30px', color: '#50fa7b', textTransform: 'uppercase', letterSpacing: '1px' }}>
          Login
        </h2>
        {error && <div style={errorStyle}>{error}</div>}
        <form onSubmit={handleLogin}>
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
          <button type="submit" style={buttonStyle} disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <div style={toggleStyle} onClick={() => setShowRegister(true)}>
          No account? Register here
        </div>
      </div>
    </div>
  );
}

export default Login;
