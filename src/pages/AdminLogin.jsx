
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';

const BACKEND_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'
).replace(/\/$/, '');

export default function AdminLogin() {
  const nav = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      await api('/admin/login', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      nav('/admin-dashboard');
    } catch (x) {
      setError(x.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-auth-page">
      <form className="admin-auth-card" onSubmit={submit}>
        <div className="admin-auth-icon">🔐</div>
        <h1>Admin Login</h1>
        <p>AK Electrical Services Dashboard</p>

        <label>Username</label>
        <input
          required
          value={form.username}
          onChange={e => setForm({ ...form, username: e.target.value })}
          placeholder="Admin username"
        />

        <label>Password</label>
        <input
          type="password"
          required
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
          placeholder="Admin password"
        />

        {error && <p className="auth-error">{error}</p>}

        <button disabled={busy}>
          {busy ? 'Signing in...' : 'Login'}
        </button>

        <small><Link to="/login">User Login</Link></small>

        <small>
          First-time setup: open{' '}
          <a href={`${BACKEND_URL}/setup`} target="_blank" rel="noreferrer">
            Admin Setup
          </a>{' '}
          on the backend.
        </small>
      </form>
    </main>
  );
}
