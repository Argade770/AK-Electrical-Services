import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import "./AdminAuth.css";

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function run(action) { setBusy(true); setError(""); setMessage(""); try { await action(); } catch(e) { setError(e.message || "Something went wrong."); } finally { setBusy(false); } }
  return <main className="role-auth-page"><section className="role-auth-card">
    <div className="role-auth-brand"><img src="/logo.jpeg" alt="AK Electrical Services"/><span>AK Electrical <b>Services</b></span></div>
    <p className="role-auth-eyebrow">ACCOUNT RECOVERY</p><h1>Forgot Password?</h1>
    {step===1 && <form className="role-auth-form" onSubmit={e=>{e.preventDefault();run(async()=>{const r=await api("/auth/forgot-password/request",{method:"POST",body:JSON.stringify({email})});setMessage(r.message);setStep(2);});}}>
      <label>Registered Email Address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Enter your registered email"/></label><button className="role-submit" disabled={busy}>{busy?"Sending...":"Send OTP"}</button></form>}
    {step===2 && <form className="role-auth-form" onSubmit={e=>{e.preventDefault();run(async()=>{const r=await api("/auth/forgot-password/verify",{method:"POST",body:JSON.stringify({email,otp})});setResetToken(r.reset_token);setMessage(r.message);setStep(3);});}}>
      <label>6-digit Email OTP<input inputMode="numeric" maxLength="6" required pattern="[0-9]{6}" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g, ""))} placeholder="Enter OTP"/></label><button className="role-submit" disabled={busy}>{busy?"Verifying...":"Verify OTP"}</button></form>}
    {step===3 && <form className="role-auth-form" onSubmit={e=>{e.preventDefault();if(password!==confirm){setError("Passwords do not match.");return;}run(async()=>{const r=await api("/auth/forgot-password/reset",{method:"POST",body:JSON.stringify({email,reset_token:resetToken,new_password:password})});setMessage(r.message);setStep(4);});}}>
      <label>New Password<input type="password" minLength="8" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label><label>Confirm New Password<input type="password" minLength="8" required value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Re-enter password"/></label><button className="role-submit" disabled={busy}>{busy?"Updating...":"Reset Password"}</button></form>}
    {step===4 && <p className="role-auth-foot">Password updated successfully. <Link to="/login">Login now</Link></p>}
    {message && <p className="role-auth-foot" role="status">{message}</p>}{error && <p className="auth-error" role="alert">{error}</p>}
    {step!==4 && <p className="role-auth-foot"><Link to="/login">Back to Login</Link></p>}
  </section></main>;
}
