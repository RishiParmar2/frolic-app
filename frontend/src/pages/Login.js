// src/pages/Login.js - Login page

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Login() {
  const navigate = useNavigate();

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle form submission
  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", {
        emailAddress: email,
        userPassword: password,
      });

      // Save token and user info in browser storage
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      // Go to dashboard
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--frolic-dark)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "420px" }}>

        {/* Logo */}
        <div className="text-center mb-4">
          <h1
            style={{
              fontFamily: "Syne, sans-serif",
              fontWeight: 800,
              fontSize: "2.6rem",
              color: "var(--frolic-teal-light)",
              letterSpacing: "-0.04em",
            }}
          >
            FROLIC
          </h1>
          <p style={{ color: "var(--frolic-muted)", fontSize: "0.9rem" }}>
            Event Management System
          </p>
        </div>

        {/* Card */}
        <div
          className="frolic-card p-4"
          style={{ borderRadius: "16px" }}
        >
          <h2
            style={{
              fontFamily: "Syne, sans-serif",
              fontSize: "1.25rem",
              fontWeight: 700,
              marginBottom: "24px",
            }}
          >
            Sign in to your account
          </h2>

          {/* Error message */}
          {error && (
            <div className="frolic-alert frolic-alert-error mb-3">
              <i className="bi bi-exclamation-circle me-2"></i>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            {/* Email */}
            <div className="mb-3">
              <label className="frolic-label">Email Address</label>
              <input
                type="email"
                className="form-control frolic-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div className="mb-4">
              <label className="frolic-label">Password</label>
              <input
                type="password"
                className="form-control frolic-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn-frolic btn w-100"
              disabled={loading}
            >
              {loading ? (
                <span>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Signing in...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Register link */}
          <p
            className="text-center mt-3 mb-0"
            style={{ color: "var(--frolic-muted)", fontSize: "0.88rem" }}
          >
            No account?{" "}
            <span
              style={{ color: "var(--frolic-teal-light)", cursor: "pointer" }}
              onClick={() => navigate("/register")}
            >
              Register here
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
