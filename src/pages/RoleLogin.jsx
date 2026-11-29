
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import "./AdminAuth.css";
import { useLanguage } from "../language";

const BACKEND_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"
).replace(/\/$/, "");

export default function RoleLogin() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [role, setRole] = useState("user");
  const [form, setForm] = useState({ email: "", username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      if (role === "admin") {
        await api("/admin/login", {
          method: "POST",
          body: JSON.stringify({
            username: form.username,
            password: form.password
          })
        });
        navigate("/admin-dashboard");
      } else {
        await api("/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: form.email,
            password: form.password
          })
        });
        navigate("/my-requests");
      }
    } catch (err) {
      setError(err.message || "Unable to login. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="role-auth-page">
      <section className="role-auth-card">
        <div className="role-auth-brand">
          <img src="/logo.jpeg" alt="AK Electrical Services" />
          <span>AK Electrical <b>Services</b></span>
        </div>

        <p className="role-auth-eyebrow">WELCOME BACK</p>
        <h1>Sign in to your <span>account</span></h1>
        <p className="role-auth-subtitle">
          {t("Choose your account type to continue.")}
        </p>

        <div className="role-switch" aria-label="Choose login role">
          <button
            type="button"
            className={role === "user" ? "selected" : ""}
            onClick={() => {
              setRole("user");
              setError("");
            }}
          >
            <span>👤</span> User
          </button>

          <button
            type="button"
            className={role === "admin" ? "selected" : ""}
            onClick={() => {
              setRole("admin");
              setError("");
            }}
          >
            <span>🔐</span> Admin
          </button>
        </div>

        <form onSubmit={submit} className="role-auth-form">
          {role === "user" ? (
            <label>
              Email Address
              <input
                type="email"
                required
                autoComplete="username"
                placeholder="Enter your registered email"
                value={form.email}
                onChange={e =>
                  setForm({ ...form, email: e.target.value })
                }
              />
            </label>
          ) : (
            <label>
              Admin Username
              <input
                required
                autoComplete="username"
                placeholder="Enter admin username"
                value={form.username}
                onChange={e =>
                  setForm({ ...form, username: e.target.value })
                }
              />
            </label>
          )}

          <label>
            Password
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              value={form.password}
              onChange={e =>
                setForm({ ...form, password: e.target.value })
              }
            />
          </label>

          {role === "user" && (
            <p className="role-auth-foot">
              <Link to="/forgot-password">Forgot password?</Link>
            </p>
          )}

          {error && (
            <p className="auth-error" role="alert">{error}</p>
          )}

          <button className="role-submit" disabled={busy}>
            {busy
              ? "Signing in..."
              : `Login as ${role === "user" ? "User" : "Admin"}`}
          </button>
        </form>

        {role === "user" ? (
          <p className="role-auth-foot">
            New customer? <Link to="/register">Create an account</Link>
          </p>
        ) : (
          <p className="role-auth-foot">
            Admin access only.{" "}
            <a
              href={`${BACKEND_URL}/setup`}
              target="_blank"
              rel="noreferrer"
            >
              First-time setup
            </a>
          </p>
        )}

        <Link className="role-back-home" to="/">
          ← Back to website
        </Link>
      </section>
    </main>
  );
}
