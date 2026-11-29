
// React मधून useState import केला
import { useState } from 'react';

// API function import केला
import { api } from '../api';

// AdminSettings Component
export default function AdminSettings() {

  // Form मधील input values साठवण्यासाठी state
  const [currentPassword, setCurrentPassword] = useState('');
  const [username, setUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Success आणि Error messages साठी state
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Form Submit Function
  async function submit(e) {

    // Page reload होऊ नये म्हणून
    e.preventDefault();

    // जुने messages clear करणे
    setError('');
    setMessage('');

    try {

      // Backend API ला credentials पाठवणे
      const r = await api('/admin/change-credentials', {
        method: 'POST',

        // Input values JSON मध्ये पाठवणे
        body: JSON.stringify({
          currentPassword,
          username,
          newPassword
        })
      });

      // Success message दाखवणे
      setMessage(r.message);

      // Password fields रिकामे करणे
      setCurrentPassword('');
      setNewPassword('');

    } catch (x) {

      // Error message दाखवणे
      setError(x.message);
    }
  }

  // Component UI
  return (
    <section className="admin-settings">

      {/* Page Heading */}
      <h2>⚙ Admin Account Settings</h2>

      {/* Credentials Update Form */}
      <form onSubmit={submit}>

        {/* Current Password */}
        <label>Current Password</label>

        <input
          type="password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />

        {/* New Username */}
        <label>New Username</label>

        <input
          required
          minLength="3"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="New admin username"
        />

        {/* New Password */}
        <label>New Password</label>

        <input
          type="password"
          required
          minLength="8"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />

        {/* Submit Button */}
        <button type="submit">
          Update Credentials
        </button>

        {/* Success Message */}
        {message && (
          <p className="auth-success">
            {message}
          </p>
        )}

        {/* Error Message */}
        {error && (
          <p className="auth-error">
            {error}
          </p>
        )}

      </form>
    </section>
  );
}
