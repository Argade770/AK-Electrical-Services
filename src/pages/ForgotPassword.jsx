
import { useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api";
import "./AdminAuth.css";

// Forgot Password Component
export default function ForgotPassword() {

  // Password Reset Steps
  // 1 = Email पाठवणे
  // 2 = OTP Verify करणे
  // 3 = New Password सेट करणे
  // 4 = Password Successfully Updated
  const [step, setStep] = useState(1);

  // Form Input States
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  // Success आणि Error Messages
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Loading State
  const [busy, setBusy] = useState(false);

  // Common API Action Function
  async function run(action) {

    setBusy(true);
    setError("");
    setMessage("");

    try {

      // API Action Execute करणे
      await action();

    } catch (e) {

      // Error Message दाखवणे
      setError(e.message || "Something went wrong.");

    } finally {

      // Loading बंद करणे
      setBusy(false);
    }
  }

  // Forgot Password UI
  return (
    <main className="role-auth-page">

      <section className="role-auth-card">

        {/* Website Logo आणि Brand Name */}
        <div className="role-auth-brand">

          <img
            src="/logo.jpeg"
            alt="AK Electrical Services"
          />

          <span>
            AK Electrical <b>Services</b>
          </span>

        </div>

        {/* Page Heading */}
        <p className="role-auth-eyebrow">
          ACCOUNT RECOVERY
        </p>

        <h1>Forgot Password?</h1>

        {/* ================= STEP 1: SEND OTP ================= */}

        {step === 1 && (
          <form
            className="role-auth-form"
            onSubmit={(e) => {
              e.preventDefault();

              run(async () => {

                // Registered Email वर OTP Request पाठवणे
                const r = await api(
                  "/auth/forgot-password/request",
                  {
                    method: "POST",
                    body: JSON.stringify({ email })
                  }
                );

                // Response Message दाखवणे
                setMessage(r.message);

                // पुढच्या Step वर जाणे
                setStep(2);

              });
            }}
          >

            <label>
              Registered Email Address

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
              />

            </label>

            {/* Send OTP Button */}
            <button
              className="role-submit"
              disabled={busy}
            >
              {busy ? "Sending..." : "Send OTP"}
            </button>

          </form>
        )}

        {/* ================= STEP 2: VERIFY OTP ================= */}

        {step === 2 && (
          <form
            className="role-auth-form"
            onSubmit={(e) => {
              e.preventDefault();

              run(async () => {

                // OTP Backend कडे Verify करण्यासाठी पाठवणे
                const r = await api(
                  "/auth/forgot-password/verify",
                  {
                    method: "POST",
                    body: JSON.stringify({
                      email,
                      otp
                    })
                  }
                );

                // Backend कडून मिळालेला Reset Token साठवणे
                setResetToken(r.reset_token);

                setMessage(r.message);

                // New Password Step
                setStep(3);

              });
            }}
          >

            <label>
              6-digit Email OTP

              <input
                inputMode="numeric"
                maxLength="6"
                required
                pattern="[0-9]{6}"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, ""))
                }
                placeholder="Enter OTP"
              />

            </label>

            {/* Verify OTP Button */}
            <button
              className="role-submit"
              disabled={busy}
            >
              {busy ? "Verifying..." : "Verify OTP"}
            </button>

          </form>
        )}

        {/* ================= STEP 3: RESET PASSWORD ================= */}

        {step === 3 && (
          <form
            className="role-auth-form"
            onSubmit={(e) => {
              e.preventDefault();

              // दोन्ही Password Match आहेत का तपासणे
              if (password !== confirm) {
                setError("Passwords do not match.");
                return;
              }

              run(async () => {

                // New Password Backend कडे पाठवणे
                const r = await api(
                  "/auth/forgot-password/reset",
                  {
                    method: "POST",

                    body: JSON.stringify({
                      email,
                      reset_token: resetToken,
                      new_password: password
                    })
                  }
                );

                // Success Message
                setMessage(r.message);

                // Password Reset Complete
                setStep(4);

              });
            }}
          >

            {/* New Password Input */}
            <label>
              New Password

              <input
                type="password"
                minLength="8"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />

            </label>

            {/* Confirm Password Input */}
            <label>
              Confirm New Password

              <input
                type="password"
                minLength="8"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter password"
              />

            </label>

            {/* Reset Password Button */}
            <button
              className="role-submit"
              disabled={busy}
            >
              {busy ? "Updating..." : "Reset Password"}
            </button>

          </form>
        )}

        {/* ================= STEP 4: SUCCESS ================= */}

        {step === 4 && (
          <p className="role-auth-foot">

            Password updated successfully.

            <Link to="/login">
              Login now
            </Link>

          </p>
        )}

        {/* Success Message */}
        {message && (
          <p
            className="role-auth-foot"
            role="status"
          >
            {message}
          </p>
        )}

        {/* Error Message */}
        {error && (
          <p
            className="auth-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* Back To Login Link */}
        {step !== 4 && (
          <p className="role-auth-foot">
            <Link to="/login">
              Back to Login
            </Link>
          </p>
        )}

      </section>
    </main>
  );
}
