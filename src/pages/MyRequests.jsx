import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useLanguage } from "../language";

export default function MyRequests() {
  const { t } = useLanguage();
  const [rows, setRows] = useState([]);
  const [bills, setBills] = useState([]);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [billError, setBillError] = useState("");
  const [selectedBill, setSelectedBill] = useState(null);
  const [loadingBill, setLoadingBill] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    let active = true;
    const refresh = () => Promise.all([
      api("/auth/me"), api("/requests/mine"), api("/bills/mine")
    ]).then(([u, requests, customerBills]) => {
      if (!active) return;
      setUser(u);
      setRows(requests);
      setBills(customerBills);
      setError("");
    }).catch((e) => { if (active) setError(e.message); });
    refresh();
    const timer = window.setInterval(refresh, 12000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  async function logout() {
    await api("/auth/logout", { method: "POST", body: "{}" });
    nav("/login");
  }

  async function viewBill(id) {
    setLoadingBill(true);
    setBillError("");
    try {
      setSelectedBill(await api(`/bills/mine/${id}`));
    } catch (e) {
      setBillError(e.message);
    } finally {
      setLoadingBill(false);
    }
  }

  function printBill(bill) {
    const w = window.open("", "_blank", "width=850,height=700");
    if (!w) {
      setBillError("Print window was blocked. Please allow pop-ups for this site.");
      return;
    }
    const rowsHtml = (bill.items || []).map((item, index) =>
      `<tr><td>${index + 1}</td><td>${escapeHtml(item.name)}</td><td>${item.qty}</td><td>₹${Number(item.rate).toFixed(2)}</td><td>₹${Number(item.amount).toFixed(2)}</td></tr>`
    ).join("");
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(bill.billNo)}</title>
      <style>body{font:15px Arial;max-width:800px;margin:35px auto;color:#172033}.head{display:flex;justify-content:space-between;border-bottom:2px solid #d9a52d;padding-bottom:15px}table{width:100%;border-collapse:collapse;margin-top:25px}td,th{border:1px solid #ddd;padding:10px;text-align:left}.total{margin-left:auto;width:280px;margin-top:20px}.total p{display:flex;justify-content:space-between}.grand{font-size:22px;font-weight:bold;border-top:2px solid #222;padding-top:12px}@media print{button{display:none}}</style></head><body>
      <button onclick="window.print()">{t("Print Bill")}</button><div class="head"><div><h1>AK Electrical Services</h1><p>Newasa, Ahilyanagar, Maharashtra</p><p>Phone: +91 7775940775</p></div><div><h2>INVOICE</h2><b>${escapeHtml(bill.billNo)}</b><p>${new Date(bill.createdAt).toLocaleDateString("en-IN")}</p></div></div>
      <h3>Bill To: ${escapeHtml(bill.customer)}</h3><p>Mobile: ${escapeHtml(bill.phone || "")}<br>Address: ${escapeHtml(bill.address || "")}</p>
      <table><tr><th>Sr.</th><th>Material / Work</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>${rowsHtml}</table>
      <div class="total"><p><span>Subtotal</span><b>₹${Number(bill.subtotal).toFixed(2)}</b></p><p><span>Discount</span><b>− ₹${Number(bill.discount).toFixed(2)}</b></p><p class="grand"><span>Grand Total</span><span>₹${Number(bill.total).toFixed(2)}</span></p></div>
      <p style="margin-top:50px">Thank you for choosing AK Electrical Services!</p></body></html>`);
    w.document.close();
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));
  }

  const statusColor = (status) =>
    status === "Completed" ? "success" :
    status === "Rejected" ? "danger" :
    status === "In Progress" ? "info" : "warning";

  return (
    <main className="contact-page">
      <div className="admin-heading">
        <div>
          <p className="eyebrow">CUSTOMER ACCOUNT</p>
          <h1>My <span>Requests & Bills</span></h1>
          <p>{user ? `Welcome, ${user.name}` : "Your electrical service bookings and bills"}</p>
        </div>
        <div className="admin-top-actions">
          <Link className="gold-btn" to="/book-service">+ Book Service</Link>
          <button className="outline-btn" onClick={logout}>{t("Logout")}</button>
        </div>
      </div>

      {error && <p className="error-message">{error} — <Link to="/login">Login</Link></p>}

      <section style={{ marginTop: 32 }}>
        <h2 style={{ color: "#e5b84b", marginBottom: 18 }}>{t("My Bills")}</h2>
        {billError && <p className="error-message">{billError}</p>}
        {bills.length === 0 ? (
          <div className="empty-state">
            <h3>{t("No bills available")}</h3>
            <p>Admin ने तुमच्या registered mobile number वर बिल तयार केल्यावर ते येथे दिसेल.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Bill No.</th><th>{t("Date")}</th><th>Customer</th><th>Total Amount</th><th>Action</th></tr></thead>
              <tbody>
                {bills.map((bill) => (
                  <tr key={bill.id}>
                    <td><strong>{bill.billNo}</strong></td>
                    <td>{new Date(bill.createdAt).toLocaleDateString("en-IN")}</td>
                    <td>{bill.customer}</td>
                    <td><strong>₹{Number(bill.total).toFixed(2)}</strong></td>
                    <td><button className="gold-btn" onClick={() => viewBill(bill.id)}>{t("View Bill")}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {loadingBill && <p>Loading bill...</p>}
        {selectedBill && (
          <div style={{ marginTop: 22, padding: 22, border: "1px solid #a98535", borderRadius: 12, background: "#1d1d1d" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div><h3>{selectedBill.billNo}</h3><p>{selectedBill.customer} · {new Date(selectedBill.createdAt).toLocaleDateString("en-IN")}</p></div>
              <button className="outline-btn" onClick={() => printBill(selectedBill)}>{t("Print Bill")}</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Material / Work</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
                <tbody>{selectedBill.items.map((item, index) => (
                  <tr key={index}><td>{item.name}</td><td>{item.qty}</td><td>₹{Number(item.rate).toFixed(2)}</td><td>₹{Number(item.amount).toFixed(2)}</td></tr>
                ))}</tbody>
              </table>
            </div>
            <p style={{ textAlign: "right", marginTop: 14 }}>Subtotal: ₹{Number(selectedBill.subtotal).toFixed(2)}</p>
            <p style={{ textAlign: "right" }}>Discount: ₹{Number(selectedBill.discount).toFixed(2)}</p>
            <h3 style={{ textAlign: "right", color: "#e5b84b" }}>Grand Total: ₹{Number(selectedBill.total).toFixed(2)}</h3>
          </div>
        )}
      </section>

      <section style={{ marginTop: 42 }}>
        <h2 style={{ marginBottom: 18 }}>{t("My Service Requests")}</h2>
        {rows.length === 0 && !error ? (
          <div className="empty-state"><h3>No service requests yet</h3><p>Book an electrical service to see its progress here.</p><Link to="/book-service" className="gold-btn">Book a Service</Link></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>{t("Request ID")}</th><th>{t("Service")}</th><th>{t("Address")}</th><th>{t("Date")}</th><th>{t("Status")}</th></tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r.id}><td>#{r.id}</td><td><strong>{r.workType}</strong><p>{r.details}</p></td><td>{r.address}</td><td>{new Date(r.createdAt).toLocaleDateString("en-IN")}</td><td><span className={`status-pill ${statusColor(r.status)}`}>{r.status}</span></td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
