
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { api } from '../api';
import AdminSettings from '../components/AdminSettings';

import './AdminAuth.css';

// Admin Dashboard Component
export default function Admin() {

  // Navigation साठी
  const nav = useNavigate();

  // Dashboard Data States
  const [contacts, setContacts] = useState([]);
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [activities, setActivities] = useState([]);

  // UI States
  const [tab, setTab] = useState('requests');
  const [notice, setNotice] = useState('');
  const [settings, setSettings] = useState(false);
  const [error, setError] = useState('');

  // सर्व Dashboard Data Load करणे
  async function load() {
    setError('');

    try {
      const [c, r, u, act] = await Promise.all([
        api('/contacts'),
        api('/admin/requests'),
        api('/admin/users'),
        api('/admin/activity')
      ]);

      setContacts(c);
      setRequests(r);
      setUsers(u);
      setActivities(act);

    } catch (e) {
      setError(e.message);

      // Admin Login नसेल तर Login Page वर पाठवणे
      if (e.message.includes('Admin login')) {
        nav('/admin');
      }
    }
  }

  // Component Load झाल्यावर Dashboard Data आणणे
  useEffect(() => {
    load();
  }, []);

  // Admin Logout Function
  async function logout() {
    await api('/admin/logout', {
      method: 'POST',
      body: '{}'
    });

    nav('/admin');
  }

  // Service Request Status Update करणे
  async function changeStatus(id, status) {
    try {
      await api(`/admin/requests/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });

      setNotice('Request status updated.');
      load();

    } catch (e) {
      setError(e.message);
    }
  }

  // Service Request Delete करणे
  async function deleteRequest(id) {

    if (!confirm('Delete this service request?')) return;

    try {
      await api(`/admin/requests/${id}`, {
        method: 'DELETE'
      });

      load();

    } catch (e) {
      setError(e.message);
    }
  }

  // Contact Message Status Update करणे
  async function updateContact(id, status) {
    try {
      await api(`/admin/contacts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });

      load();

    } catch (e) {
      setError(e.message);
    }
  }

  // Contact Message Delete करणे
  async function deleteContact(id) {

    if (!confirm('Delete this contact message?')) return;

    try {
      await api(`/admin/contacts/${id}`, {
        method: 'DELETE'
      });

      load();

    } catch (e) {
      setError(e.message);
    }
  }

  // Admin Dashboard UI
  return (
    <main className="admin-page">

      {/* Dashboard Header */}
      <div className="admin-heading">

        <div>
          <p className="eyebrow">
            MANAGE AK ELECTRICAL SERVICES
          </p>

          <h1>
            Admin <span>Dashboard</span>
          </h1>

          <p>
            Manage customers, service requests and contact messages.
          </p>
        </div>

        {/* Dashboard Action Buttons */}
        <div className="admin-top-actions">

          <button className="outline-btn" onClick={load}>
            ↻ Refresh
          </button>

          <button
            className="outline-btn"
            onClick={() => setSettings(!settings)}
          >
            ⚙ Settings
          </button>

          <button className="logout-btn" onClick={logout}>
            Logout
          </button>

        </div>
      </div>

      {/* Error Message */}
      {error && (
        <p className="error-message">
          {error}
        </p>
      )}

      {/* Success Message */}
      {notice && (
        <p className="success-message">
          {notice}
        </p>
      )}

      {/* Admin Settings Component */}
      {settings && <AdminSettings />}

      {/* Dashboard Statistics */}
      <div className="admin-stats">

        <div>
          <span>Registered Users</span>
          <strong>{users.length}</strong>
        </div>

        <div>
          <span>Service Requests</span>
          <strong>{requests.length}</strong>
        </div>

        <div>
          <span>Contact Messages</span>
          <strong>{contacts.length}</strong>
        </div>

      </div>

      {/* Dashboard Tabs */}
      <div className="admin-tabs">

        {[
          ['requests', 'Service Requests'],
          ['users', 'Registered Users'],
          ['contacts', 'Contact Messages'],
          ['activity', 'Activity Log']
        ].map(([k, v]) => (
          <button
            className={tab === k ? 'active' : ''}
            key={k}
            onClick={() => setTab(k)}
          >
            {v}
          </button>
        ))}

      </div>

      {/* ================= SERVICE REQUESTS TAB ================= */}

      {tab === 'requests' && (
        <div className="table-wrap">

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Service</th>
                <th>Address / Details</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {requests.map(r => (
                <tr key={r.id}>

                  <td>#{r.id}</td>

                  <td>
                    <b>{r.user}</b>
                    <p>
                      {r.email}
                      <br />
                      {r.phone}
                    </p>
                  </td>

                  <td>{r.workType}</td>

                  <td>
                    {r.address}
                    <p>{r.details}</p>
                  </td>

                  <td>
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>

                  <td>
                    <select
                      value={r.status}
                      onChange={e =>
                        changeStatus(r.id, e.target.value)
                      }
                    >
                      {[
                        'New',
                        'Pending',
                        'In Progress',
                        'Completed',
                        'Rejected'
                      ].map(x => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <button
                      className="delete-btn"
                      onClick={() => deleteRequest(r.id)}
                    >
                      Delete
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>

          {/* No Requests Message */}
          {!requests.length && (
            <p className="empty-state">
              No service requests yet.
            </p>
          )}

        </div>
      )}

      {/* ================= REGISTERED USERS TAB ================= */}

      {tab === 'users' && (
        <div className="table-wrap">

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Registered</th>
              </tr>
            </thead>

            <tbody>
              {users.map(u => (
                <tr key={u.id}>

                  <td>#{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>

                  <td>
                    {u.address || 'पत्ता उपलब्ध नाही'}
                  </td>

                  <td>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>

                </tr>
              ))}
            </tbody>
          </table>

        </div>
      )}

      {/* ================= ACTIVITY LOG TAB ================= */}

      {tab === 'activity' && (
        <div className="table-wrap">

          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Activity</th>
                <th>Details</th>
                <th>By</th>
              </tr>
            </thead>

            <tbody>
              {activities.map(x => (
                <tr key={x.id}>

                  <td>
                    {new Date(x.createdAt).toLocaleString()}
                  </td>

                  <td>{x.action}</td>
                  <td>{x.description}</td>
                  <td>{x.actor}</td>

                </tr>
              ))}
            </tbody>
          </table>

          {/* No Activities Message */}
          {!activities.length && (
            <p className="empty-state">
              No activities recorded yet.
            </p>
          )}

        </div>
      )}

      {/* ================= CONTACT MESSAGES TAB ================= */}

      {tab === 'contacts' && (
        <div className="table-wrap">

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Contact</th>
                <th>Subject / Message</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {contacts.map(c => (
                <tr key={c.id}>

                  <td>#{c.id}</td>
                  <td>{c.name}</td>

                  <td>
                    {c.email}
                    <p>{c.phone}</p>
                  </td>

                  <td>
                    {c.subject}
                    <p>{c.message}</p>
                  </td>

                  <td>
                    <select
                      value={c.status || 'New'}
                      onChange={e =>
                        updateContact(c.id, e.target.value)
                      }
                    >
                      {[
                        'New',
                        'Reviewed',
                        'Resolved'
                      ].map(x => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <button
                      className="delete-btn"
                      onClick={() => deleteContact(c.id)}
                    >
                      Delete
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>

        </div>
      )}

    </main>
  );
}
