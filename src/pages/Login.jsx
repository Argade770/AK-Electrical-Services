import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter email and password.");
      return;
    }

    setLoading(true);

    try {
      const result = await api("/login", {
        method: "POST",
        body: JSON.stringify(formData)
      });

      if (result.token) {
        localStorage.setItem("token", result.token);
      }

      if (result.user) {
        localStorage.setItem(
          "user",
          JSON.stringify(result.user)
        );
      }

      setMessage(result.message || "Login successful!");

      // Change this path if your project uses another user dashboard.
      navigate("/my-requests");

    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-form-container">

      <form onSubmit={handleSubmit} className="login-form">

        <div className="login-input-group">
          <label>Email Address</label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
        </div>

        <div className="login-input-group">
          <label>Password</label>

          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />
        </div>

        {error && (
          <p className="login-error">{error}</p>
        )}

        {message && (
          <p className="login-success">{message}</p>
        )}

        <button
          type="submit"
          className="login-submit-btn"
          disabled={loading}
        >
          {loading ? "Please wait..." : "Login"}
        </button>

        <p className="login-register-text">
          Don't have an account?{" "}
          <a href="/register">Register Now</a>
        </p>

      </form>

    </div>
  );
}