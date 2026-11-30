import { useState } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes
} from "react-router-dom";

import Home from "./pages/Home.jsx";
import Contact from "./pages/Contact.jsx";
import Admin from "./pages/Admin.jsx";
import RoleLogin from "./pages/RoleLogin.jsx";
import MyRequests from "./pages/MyRequests.jsx";
import LoginBookService from "./pages/LoginBookService.jsx";
import Register from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";

import "./App.css";
import { useLanguage } from "./language";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const { t, lang, toggleLanguage } = useLanguage();

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">

      <Link to="/" className="brand" onClick={closeMenu}>
        <img
          src="/logo.jpeg"
          alt="AK Electrical Services"
          className="brand-logo"
        />

        <span className="brand-name">
          AK Electrical
          <b> {t("Services")}</b>
        </span>
      </Link>

      <button
        type="button"
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? t("Close menu") : t("Open menu")}
        aria-expanded={menuOpen}
      >
        <span>{menuOpen ? t("Close") : t("Menu")}</span>
        <span></span>
        <span></span>
      </button>

      <button
        type="button"
        className="outline-btn language-toggle"
        onClick={toggleLanguage}
      >
        {lang === "en" ? "मराठी" : "English"}
      </button>

      <nav className={`main-nav ${menuOpen ? "menu-open" : ""}`}>

        <NavLink to="/" end onClick={closeMenu}>
          {t("Home")}
        </NavLink>

        <a href="/#categories" onClick={closeMenu}>
          {t("Categories")}
        </a>

        <a href="/#products" onClick={closeMenu}>
          {t("Services")}
        </a>

        <a href="/#offers" onClick={closeMenu}>
          {t("Offers")}
        </a>

        <NavLink to="/book-service" onClick={closeMenu}>
          {t("Book Service")}
        </NavLink>

        <NavLink to="/my-requests" onClick={closeMenu}>
          {t("My Requests")}
        </NavLink>

        <NavLink to="/contact" onClick={closeMenu}>
          {t("Contact")}
        </NavLink>

        <NavLink to="/login" onClick={closeMenu}>
          {t("Login / Register")}
        </NavLink>

      </nav>
    </header>
  );
}

function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="site-footer">

      <div className="footer-grid">

        <div>
          <h2>
            AK Electrical <span>{t("Services")}</span>
          </h2>

          <p>{t("Footer Description")}</p>
        </div>

        <div>
          <h3>{t("Quick Links")}</h3>

          <Link to="/">{t("Home")}</Link>
          <Link to="/contact">{t("Contact")}</Link>
          <Link to="/login">{t("Login / Register")}</Link>
        </div>

        <div>
          <h3>{t("Our Services")}</h3>

          <p>{t("Electrical Installation")}</p>
          <p>{t("Lighting Solutions")}</p>
          <p>{t("Switchboard Repair")}</p>
          <p>{t("Wiring & Piping")}</p>
        </div>

        <div>
          <h3>{t("Contact Us")}</h3>

          <p>☎ +91 7775940775 / +91 8975482432</p>
          <p>✉ argadekiran@gmail.com</p>
          <p>⌖ {t("Location")}</p>
        </div>

      </div>

      <div className="copyright">
        © {new Date().getFullYear()} AK Electrical Services.
        {" "}{t("All rights reserved.")}
      </div>

    </footer>
  );
}

export default function App() {
  return (
    <>
      <Header />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin" element={<RoleLogin />} />

        <Route
          path="/admin-dashboard"
          element={<Admin />}
        />

        <Route path="/login" element={<RoleLogin />} />

        <Route
          path="/book-service"
          element={<LoginBookService />}
        />

        <Route path="/register" element={<Register />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/my-requests"
          element={<MyRequests />}
        />
      </Routes>

      <Footer />
    </>
  );
}