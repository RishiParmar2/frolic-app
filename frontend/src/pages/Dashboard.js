// src/pages/Dashboard.js - Admin dashboard with summary counts

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Dashboard() {
  const navigate = useNavigate();

  // State to store counts
  const [counts, setCounts] = useState({
    institutes: 0,
    departments: 0,
    events: 0,
    groups: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentEvents, setRecentEvents] = useState([]);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Fetch all counts when page loads
  useEffect(() => {
    async function fetchData() {
      try {
        const [instRes, deptRes, eventsRes, groupsRes] = await Promise.all([
          api.get("/institutes"),
          api.get("/departments"),
          api.get("/events"),
          api.get("/groups/event/all").catch(() => ({ data: [] })),
        ]);

        setCounts({
          institutes: instRes.data.length,
          departments: deptRes.data.length,
          events: eventsRes.data.length,
          groups: 0,
        });

        // Show last 5 events
        setRecentEvents(eventsRes.data.slice(0, 5));
      } catch (err) {
        console.log("Error loading dashboard:", err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Stat card data
  const stats = [
    {
      label: "Total Institutes",
      value: counts.institutes,
      icon: "bi-building",
      color: "#0d9488",
      bg: "rgba(13, 148, 136, 0.12)",
      link: "/institutes",
    },
    {
      label: "Total Departments",
      value: counts.departments,
      icon: "bi-diagram-3",
      color: "#f59e0b",
      bg: "rgba(245, 158, 11, 0.12)",
      link: "/departments",
    },
    {
      label: "Total Events",
      value: counts.events,
      icon: "bi-calendar-event",
      color: "#6366f1",
      bg: "rgba(99, 102, 241, 0.12)",
      link: "/events",
    },
    {
      label: "Registered Groups",
      value: counts.groups,
      icon: "bi-people",
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.12)",
      link: "/groups",
    },
  ];

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "60vh" }}>
        <div className="frolic-spinner"></div>
      </div>
    );
  }

  return (
    <div className="py-4">
      {/* Page header */}
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>
          Welcome back, <strong style={{ color: "var(--frolic-teal-light)" }}>{user.userName}</strong>.
          Here is your system overview.
        </p>
      </div>

      {/* Stat cards row */}
      <div className="row g-3 mb-4">
        {stats.map((s, i) => (
          <div className="col-6 col-md-3" key={i}>
            <div
              className="stat-card"
              style={{ cursor: "pointer" }}
              onClick={() => navigate(s.link)}
            >
              <div className="stat-icon" style={{ background: s.bg, color: s.color }}>
                <i className={`bi ${s.icon}`}></i>
              </div>
              <div className="stat-number">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Events table */}
      <div className="frolic-card p-0 overflow-hidden">
        <div className="d-flex justify-content-between align-items-center px-4 py-3" style={{ borderBottom: "1px solid var(--frolic-border)" }}>
          <h5 style={{ fontFamily: "Syne", fontWeight: 700, margin: 0, fontSize: "1rem" }}>
            Recent Events
          </h5>
          <button className="btn-frolic-outline btn btn-sm" onClick={() => navigate("/events")}>
            View All
          </button>
        </div>

        {recentEvents.length === 0 ? (
          <div className="text-center py-5" style={{ color: "var(--frolic-muted)" }}>
            <i className="bi bi-calendar-x fs-2 d-block mb-2"></i>
            No events yet. Create your first event.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table frolic-table mb-0">
              <thead>
                <tr>
                  <th>Event Name</th>
                  <th>Department</th>
                  <th>Location</th>
                  <th>Fees</th>
                  <th>Max Groups</th>
                </tr>
              </thead>
              <tbody>
                {recentEvents.map((ev) => (
                  <tr
                    key={ev._id}
                    style={{ cursor: "pointer" }}
                    onClick={() => navigate(`/events/${ev._id}`)}
                  >
                    <td>
                      <strong>{ev.eventName}</strong>
                      {ev.eventTagline && (
                        <div style={{ color: "var(--frolic-muted)", fontSize: "0.78rem" }}>
                          {ev.eventTagline}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="badge-teal">
                        {ev.departmentID?.departmentName || "N/A"}
                      </span>
                    </td>
                    <td style={{ color: "var(--frolic-muted)" }}>{ev.eventLocation || "-"}</td>
                    <td>
                      {ev.eventFees > 0 ? (
                        <span className="badge-amber">Rs. {ev.eventFees}</span>
                      ) : (
                        <span className="badge-success">Free</span>
                      )}
                    </td>
                    <td style={{ color: "var(--frolic-muted)" }}>{ev.maxGroupsAllowed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions (admin only) */}
      {user.isAdmin && (
        <div className="mt-4">
          <h5 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "1rem", marginBottom: "16px" }}>
            Quick Actions
          </h5>
          <div className="d-flex flex-wrap gap-2">
            <button className="btn-frolic btn" onClick={() => navigate("/institutes")}>
              <i className="bi bi-plus me-1"></i>Add Institute
            </button>
            <button className="btn-frolic btn" onClick={() => navigate("/departments")}>
              <i className="bi bi-plus me-1"></i>Add Department
            </button>
            <button className="btn-frolic btn" onClick={() => navigate("/events")}>
              <i className="bi bi-plus me-1"></i>Add Event
            </button>
            <button className="btn-frolic-outline btn" onClick={() => navigate("/winners")}>
              <i className="bi bi-trophy me-1"></i>Declare Winners
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
