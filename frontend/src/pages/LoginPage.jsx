import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/v1/auth/login`, {
        email: email.trim(),
        password,
      });

      const { user, token, role } = response.data;
      const resolvedRole = role || user?.role;
      login(user, token, resolvedRole);
      navigate(resolvedRole === 'doctor' ? '/doctor' : '/my-appointments');
    } catch (err) {
      if (err.response) {
        setError(err.response.data?.message || 'Invalid email or password.');
      } else {
        setError('Unable to reach server. Please ensure the backend API is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-container auth-page">
      <div className="card auth-card">
        <div className="card-header">
          <span className="eyebrow">MediSlot Clinic Portal</span>
          <h1>Sign in to your account</h1>
          <p className="subtitle">
            Manage appointments, schedule clinic visits, and access care securely.
          </p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack" noValidate>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@medislot.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default LoginPage;
