// src/components/Navbar.js - Top navigation bar

import React, { useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  // Get user info from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [menuOpen, setMenuOpen] = useState(false);

  // Logout: clear storage and go to login
  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  return (
    <nav className="frolic-navbar navbar navbar-expand-lg">
      <div className="container-fluid px-4" style={{ maxWidth: "1200px", margin: "0 auto" }}>

        {/* Brand */}
        <NavLink className="navbar-brand" to="/dashboard">
          FROLIC
        </NavLink>

        {/* Toggle button for mobile */}
        <button
          className="navbar-toggler border-0"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          style={{ color: "#94a3b8" }}
        >
          <i className="bi bi-list fs-4"></i>
        </button>

        {/* Nav links */}
        <div className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}>
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-1">
            <li className="nav-item">
              <NavLink className="nav-link" to="/dashboard">
                <i className="bi bi-grid me-1"></i>Dashboard
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/institutes">
                <i className="bi bi-building me-1"></i>Institutes
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/departments">
                <i className="bi bi-diagram-3 me-1"></i>Departments
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/events">
                <i className="bi bi-calendar-event me-1"></i>Events
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/groups">
                <i className="bi bi-people me-1"></i>Groups
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/winners">
                <i className="bi bi-trophy me-1"></i>Winners
              </NavLink>
            </li>
            {/* Show Users link only for admin */}
            {user.isAdmin && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/users">
                  <i className="bi bi-person-gear me-1"></i>Users
                </NavLink>
              </li>
            )}
          </ul>

          {/* Right side: user info + logout */}
          <div className="d-flex align-items-center gap-3">
            <span style={{ color: "#64748b", fontSize: "0.85rem" }}>
              <i className="bi bi-person-circle me-1"></i>
              {user.userName || "User"}
              {user.isAdmin && (
                <span className="badge-teal ms-2">Admin</span>
              )}
            </span>
            <button className="btn-frolic-outline btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
