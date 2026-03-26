// src/pages/Register.js - User registration page

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    userName: "",
    emailAddress: "",
    phoneNumber: "",
    userPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Update form field
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError("");

    // Check passwords match
    if (form.userPassword !== form.confirmPassword) {
      return setError("Passwords do not match");
    }

    setLoading(true);
    try {
      await api.post("/auth/register", {
        userName: form.userName,
        emailAddress: form.emailAddress,
        phoneNumber: form.phoneNumber,
        userPassword: form.userPassword,
      });
      setSuccess("Account created! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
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
      <div style={{ width: "100%", maxWidth: "440px" }}>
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
            Create your account
          </p>
        </div>

        <div className="frolic-card p-4">
          <h2 style={{ fontFamily: "Syne", fontSize: "1.25rem", fontWeight: 700, marginBottom: "24px" }}>
            Register
          </h2>

          {error && (
            <div className="frolic-alert frolic-alert-error mb-3">
              <i className="bi bi-exclamation-circle me-2"></i>{error}
            </div>
          )}
          {success && (
            <div className="frolic-alert frolic-alert-success mb-3">
              <i className="bi bi-check-circle me-2"></i>{success}
            </div>
          )}

          <form onSubmit={handleRegister}>
            <div className="mb-3">
              <label className="frolic-label">Full Name</label>
              <input name="userName" type="text" className="form-control frolic-input"
                placeholder="John Doe" value={form.userName} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label className="frolic-label">Email Address</label>
              <input name="emailAddress" type="email" className="form-control frolic-input"
                placeholder="you@example.com" value={form.emailAddress} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label className="frolic-label">Phone Number</label>
              <input name="phoneNumber" type="text" className="form-control frolic-input"
                placeholder="9876543210" value={form.phoneNumber} onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label className="frolic-label">Password</label>
              <input name="userPassword" type="password" className="form-control frolic-input"
                placeholder="Create a password" value={form.userPassword} onChange={handleChange} required />
            </div>
            <div className="mb-4">
              <label className="frolic-label">Confirm Password</label>
              <input name="confirmPassword" type="password" className="form-control frolic-input"
                placeholder="Repeat password" value={form.confirmPassword} onChange={handleChange} required />
            </div>

            <button type="submit" className="btn-frolic btn w-100" disabled={loading}>
              {loading ? (
                <span><span className="spinner-border spinner-border-sm me-2"></span>Creating...</span>
              ) : "Create Account"}
            </button>
          </form>

          <p className="text-center mt-3 mb-0" style={{ color: "var(--frolic-muted)", fontSize: "0.88rem" }}>
            Already have an account?{" "}
            <span style={{ color: "var(--frolic-teal-light)", cursor: "pointer" }} onClick={() => navigate("/login")}>
              Sign in
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
