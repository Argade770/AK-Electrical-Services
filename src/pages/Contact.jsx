
import { useState } from "react";
import { api } from "../api";
import "./Contact.css";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
  workType: "",
  subject: "",
  message: "",
};

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccess("");
    setError("");
    setLoading(true);

    try {
      await api("/contacts", {
        method: "POST",
        body: JSON.stringify(form),
      });

      setSuccess("Your message has been sent successfully!");
      setForm(initialForm);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <div className="contact-hero-content">
          <span className="contact-eyebrow">GET IN TOUCH</span>
          <h1>Contact <span>Us</span></h1>
          <p>
            We are here to help you with all your electrical needs.
            Get in touch with our team for service, support or any queries.
          </p>
          <div className="hero-line"></div>
        </div>
      </section>

      <section className="contact-layout">
        <div className="contact-details">
          <div className="contact-info-card">
            <div className="contact-icon">☎</div>
            <div>
              <h3>Phone Number</h3>
              <a href="tel:+917775940775">+91 7775940775</a>
              <a href="tel:+918575482432">+91 8575482432</a>
            </div>
          </div>

          <div className="contact-info-card">
            <div className="contact-icon">✉</div>
            <div>
              <h3>Email Address</h3>
              <a href="mailto:argadekiran@gmail.com">
                argadekiran@gmail.com
              </a>
            </div>
          </div>

          <div className="contact-info-card">
            <div className="contact-icon">⌖</div>
            <div>
              <h3>Our Location</h3>
              <p>Newasa, Ahilyanagar</p>
              <p>Maharashtra, India</p>
            </div>
          </div>

          <div className="contact-info-card">
            <div className="contact-icon">◷</div>
            <div>
              <h3>Working Hours</h3>
              <p>Monday – Saturday</p>
              <p>9:00 AM – 7:00 PM</p>
            </div>
          </div>
        </div>

        <div className="contact-form-card">
          <div className="contact-form-heading">
            <div className="message-icon">☏</div>
            <div>
              <h2>Send Us a <span>Message</span></h2>
              <p>
                Fill out the form below and our team will get back
                to you soon.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="contact-form-grid">
              <label className="contact-field">
                <span>♙ &nbsp; Full Name <b>*</b></span>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </label>

              <label className="contact-field">
                <span>✉ &nbsp; Email Address <b>*</b></span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
              </label>

              <label className="contact-field">
                <span>☎ &nbsp; Phone Number <b>*</b></span>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  pattern="[0-9+\-\s]{10,15}"
                  required
                />
              </label>

              <label className="contact-field">
                <span>◇ &nbsp; Subject <b>*</b></span>
                <input
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Enter subject"
                  required
                />
              </label>

              <label className="contact-field">
                <span>⌖ &nbsp; Full Address <b>*</b></span>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="House No, Street, Village, District, State, PIN Code"
                  rows="3"
                  required
                />
              </label>

              <label className="contact-field">
                <span>ϟ &nbsp; Select Work Type <b>*</b></span>
                <select
                  name="workType"
                  value={form.workType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Electrical Work Type</option>
                  <option value="House Wiring">House Wiring</option>
                  <option value="Industrial Wiring">Industrial Wiring</option>
                  <option value="Electrical Repair">Electrical Repair</option>
                  <option value="Fan Installation">Fan Installation</option>
                  <option value="Light Installation">Light Installation</option>
                  <option value="CCTV Installation">CCTV Installation</option>
                  <option value="Inverter Installation">Inverter Installation</option>
                  <option value="Solar Installation">Solar Installation</option>
                  <option value="Electrical Maintenance">Electrical Maintenance</option>
                  <option value="Other">Other</option>
                </select>
              </label>
            </div>

            <label className="contact-field contact-message-field">
              <span>✉ &nbsp; Your Message <b>*</b></span>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                rows="4"
                required
              />
            </label>

            <button
              type="submit"
              className="contact-submit"
              disabled={loading}
            >
              {loading ? "Sending..." : "➤  Send Message"}
            </button>

            {success && <p className="contact-success">{success}</p>}
            {error && <p className="contact-error">{error}</p>}
          </form>
        </div>
      </section>

      <section className="contact-bottom">
        <span>⚡</span>
        <h2>Powering Your World With Reliable Solutions</h2>
        <p>
          Professional electrical services. Quality work.
          Reliable support.
        </p>
      </section>
    </main>
  );
}
