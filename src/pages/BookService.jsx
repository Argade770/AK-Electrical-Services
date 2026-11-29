import { useState } from "react";
import { api } from "../api";
import "./BookService.css";

export default function BookService() {
  const [formData, setFormData] = useState({
    workType: "",
    address: "",
    details: ""
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!formData.workType || !formData.address.trim()) {
      setError("Please fill all required fields.");
      return;
    }

    setLoading(true);

    try {
      // Backend endpoint must match your Python route.
      const result = await api("/bookings", {
        method: "POST",
        body: JSON.stringify(formData)
      });

      setMessage(
        result.message || "Your service request was submitted successfully!"
      );

      setFormData({
        workType: "",
        address: "",
        details: ""
      });
    } catch (err) {
      setError(err.message || "Unable to submit request.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="ak-booking-page">

      <div className="ak-booking-glow"></div>

      <div className="ak-booking-container">

        {/* LEFT SECTION */}

        <section className="ak-booking-left">

          <div className="ak-booking-label">
            <span>⚡</span>
            AK ELECTRICAL SERVICES
          </div>

          <h1>
            Book a <span>Service</span>
          </h1>

          <div className="ak-title-line"></div>

          <p className="ak-booking-description">
            Professional electrical solutions for your
            home and business. Book your service today
            and let our experts handle the rest.
          </p>

          <div className="ak-service-benefits">

            <div className="ak-benefit-card">
              <div className="ak-benefit-icon">👷</div>
              <div>
                <h3>Expert Electricians</h3>
                <p>Professional and skilled team</p>
              </div>
            </div>

            <div className="ak-benefit-card">
              <div className="ak-benefit-icon">✓</div>
              <div>
                <h3>Reliable Service</h3>
                <p>Safe and quality workmanship</p>
              </div>
            </div>

            <div className="ak-benefit-card">
              <div className="ak-benefit-icon">⚡</div>
              <div>
                <h3>Quick Response</h3>
                <p>Fast customer support</p>
              </div>
            </div>

          </div>

        </section>

        {/* BOOKING FORM */}

        <section className="ak-booking-form-card">

          <div className="ak-form-heading">

            <div className="ak-form-main-icon">
              ⚡
            </div>

            <div>
              <h2>Service Request</h2>
              <p>Fill in the details below</p>
            </div>

          </div>

          <form onSubmit={handleSubmit}>

            <div className="ak-form-group">
              <label>
                Electrical Work Type <span>*</span>
              </label>

              <select
                name="workType"
                value={formData.workType}
                onChange={handleChange}
                required
              >
                <option value="">Select Work Type</option>
                <option value="Light Installation">
                  Light Installation
                </option>
                <option value="Fan Installation">
                  Fan Installation
                </option>
                <option value="House Wiring">
                  House Wiring
                </option>
                <option value="Switch Board Repair">
                  Switch Board Repair
                </option>
                <option value="MCB Installation">
                  MCB Installation
                </option>
                <option value="Electrical Maintenance">
                  Electrical Maintenance
                </option>
                <option value="Other Electrical Work">
                  Other Electrical Work
                </option>
              </select>
            </div>

            <div className="ak-form-group">
              <label>
                Full Address <span>*</span>
              </label>

              <textarea
                name="address"
                rows="3"
                placeholder="Enter your complete address"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="ak-form-group">
              <label>Additional Details</label>

              <textarea
                name="details"
                rows="4"
                placeholder="Describe the electrical work you need..."
                value={formData.details}
                onChange={handleChange}
              />
            </div>

            {message && (
              <div className="ak-success-message">
                ✓ {message}
              </div>
            )}

            {error && (
              <div className="ak-error-message">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="ak-submit-button"
              disabled={loading}
            >
              {loading ? "Submitting..." : "⚡ Submit Request →"}
            </button>

            <p className="ak-form-footer">
              <span>*</span> Required fields
            </p>

          </form>

        </section>

      </div>

    </main>
  );
}