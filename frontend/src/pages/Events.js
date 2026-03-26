// src/pages/Events.js - List, add, edit, delete events

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Events() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Default empty form
  const emptyForm = {
    eventName: "", eventTagline: "", eventDescription: "", eventLocation: "",
    groupMinParticipants: 1, groupMaxParticipants: 5, eventFees: 0,
    eventFirstPrice: "", eventSecondPrice: "", eventThirdPrice: "",
    departmentID: "", eventCoOrdinatorID: "", maxGroupsAllowed: 20,
    eventMainStudentCoOrdinatorName: "", eventMainStudentCoOrdinatorPhone: "",
    eventMainStudentCoOrdinatorEmail: "",
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchEvents();
    fetchDepartments();
    if (user.isAdmin) fetchUsers();
  }, []);

  async function fetchEvents() {
    try {
      const res = await api.get("/events");
      setEvents(res.data);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchDepartments() {
    try {
      const res = await api.get("/departments");
      setDepartments(res.data);
    } catch (err) { console.log("err"); }
  }

  async function fetchUsers() {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) { console.log("err"); }
  }

  function openAdd() {
    setEditData(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  }

  function openEdit(ev) {
    setEditData(ev);
    setForm({
      eventName: ev.eventName,
      eventTagline: ev.eventTagline || "",
      eventDescription: ev.eventDescription || "",
      eventLocation: ev.eventLocation || "",
      groupMinParticipants: ev.groupMinParticipants,
      groupMaxParticipants: ev.groupMaxParticipants,
      eventFees: ev.eventFees,
      eventFirstPrice: ev.eventFirstPrice || "",
      eventSecondPrice: ev.eventSecondPrice || "",
      eventThirdPrice: ev.eventThirdPrice || "",
      departmentID: ev.departmentID?._id || "",
      eventCoOrdinatorID: ev.eventCoOrdinatorID?._id || "",
      maxGroupsAllowed: ev.maxGroupsAllowed,
      eventMainStudentCoOrdinatorName: ev.eventMainStudentCoOrdinatorName || "",
      eventMainStudentCoOrdinatorPhone: ev.eventMainStudentCoOrdinatorPhone || "",
      eventMainStudentCoOrdinatorEmail: ev.eventMainStudentCoOrdinatorEmail || "",
    });
    setError("");
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.eventName.trim()) return setError("Event name is required");
    if (!form.departmentID) return setError("Please select a department");
    if (Number(form.groupMinParticipants) > Number(form.groupMaxParticipants)) {
      return setError("Min participants cannot exceed max participants");
    }
    setSaving(true);
    try {
      if (editData) {
        await api.patch(`/events/${editData._id}`, form);
      } else {
        // await api.post("/events", form);
        const payload = {
          ...form,
          groupMinParticipants: Number(form.groupMinParticipants),
          groupMaxParticipants: Number(form.groupMaxParticipants),
          eventFees: Number(form.eventFees),
          maxGroupsAllowed: Number(form.maxGroupsAllowed),
        };

        if (!payload.eventCoOrdinatorID) {
          delete payload.eventCoOrdinatorID;
        }

        if (editData) {
          await api.patch(`/events/${editData._id}`, payload);
        } else {
          await api.post("/events", payload);
        }
      }
      setShowModal(false);
      fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this event?")) return;
    try {
      await api.delete(`/events/${id}`);
      fetchEvents();
    } catch (err) {
      alert("Delete failed");
    }
  }

  // Search filter
  const filtered = events.filter((ev) =>
    ev.eventName.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: "60vh" }}>
      <div className="frolic-spinner"></div>
    </div>
  );

  return (
    <div className="py-4">
      <div className="page-header d-flex justify-content-between align-items-start">
        <div>
          <h2>Events</h2>
          <p>Browse and manage all events</p>
        </div>
        {user.isAdmin && (
          <button className="btn-frolic btn" onClick={openAdd}>
            <i className="bi bi-plus me-1"></i>Add Event
          </button>
        )}
      </div>

      {/* Search bar */}
      <div className="mb-4" style={{ maxWidth: "320px" }}>
        <input className="form-control frolic-input" placeholder="Search events by name..."
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* Events grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-5" style={{ color: "var(--frolic-muted)" }}>
          <i className="bi bi-calendar-x fs-2 d-block mb-2"></i>
          No events found.
        </div>
      ) : (
        <div className="row g-3">
          {filtered.map((ev) => (
            <div className="col-12 col-md-6 col-lg-4" key={ev._id}>
              <div className="frolic-card p-4 h-100" style={{ cursor: "pointer" }}
                onClick={() => navigate(`/events/${ev._id}`)}>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <span className="badge-teal">{ev.departmentID?.departmentName || "N/A"}</span>
                  {ev.eventFees > 0
                    ? <span className="badge-amber">Rs. {ev.eventFees}</span>
                    : <span className="badge-success">Free</span>}
                </div>

                <h5 style={{ fontFamily: "Syne", fontWeight: 700, margin: "12px 0 4px", fontSize: "1.05rem" }}>
                  {ev.eventName}
                </h5>
                {ev.eventTagline && (
                  <p style={{ color: "var(--frolic-muted)", fontSize: "0.82rem", marginBottom: "12px" }}>
                    {ev.eventTagline}
                  </p>
                )}

                <div style={{ fontSize: "0.82rem", color: "var(--frolic-muted)" }}>
                  {ev.eventLocation && (
                    <span className="me-3"><i className="bi bi-geo-alt me-1"></i>{ev.eventLocation}</span>
                  )}
                  <span><i className="bi bi-people me-1"></i>{ev.groupMinParticipants}-{ev.groupMaxParticipants} members</span>
                </div>

                {user.isAdmin && (
                  <div className="d-flex gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
                    <button className="btn-frolic-outline btn btn-sm" onClick={() => openEdit(ev)}>
                      <i className="bi bi-pencil me-1"></i>Edit
                    </button>
                    <button className="btn-frolic-danger btn btn-sm" onClick={() => handleDelete(ev._id)}>
                      <i className="bi bi-trash me-1"></i>Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal show d-block frolic-modal" style={{ background: "rgba(0,0,0,0.7)", overflowY: "auto" }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editData ? "Edit Event" : "Add New Event"}</h5>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                {error && <div className="frolic-alert frolic-alert-error mb-3">{error}</div>}

                <div className="row g-3">
                  <div className="col-md-8">
                    <label className="frolic-label">Event Name *</label>
                    <input className="form-control frolic-input" placeholder="e.g. Code Sprint"
                      value={form.eventName} onChange={(e) => setForm({ ...form, eventName: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="frolic-label">Department *</label>
                    <select className="form-select frolic-input" value={form.departmentID}
                      onChange={(e) => setForm({ ...form, departmentID: e.target.value })}>
                      <option value="">-- Select --</option>
                      {departments.map((d) => (
                        <option key={d._id} value={d._id}>{d.departmentName}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="frolic-label">Tagline</label>
                    <input className="form-control frolic-input" placeholder="Short tagline..."
                      value={form.eventTagline} onChange={(e) => setForm({ ...form, eventTagline: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <label className="frolic-label">Description</label>
                    <textarea className="form-control frolic-input" rows="3"
                      value={form.eventDescription}
                      onChange={(e) => setForm({ ...form, eventDescription: e.target.value })}></textarea>
                  </div>
                  <div className="col-md-6">
                    <label className="frolic-label">Location</label>
                    <input className="form-control frolic-input" placeholder="e.g. Main Auditorium"
                      value={form.eventLocation} onChange={(e) => setForm({ ...form, eventLocation: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="frolic-label">Event Fees (Rs.)</label>
                    <input type="number" className="form-control frolic-input" value={form.eventFees}
                      onChange={(e) => setForm({ ...form, eventFees: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="frolic-label">Min Participants</label>
                    <input type="number" className="form-control frolic-input" value={form.groupMinParticipants}
                      onChange={(e) => setForm({ ...form, groupMinParticipants: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="frolic-label">Max Participants</label>
                    <input type="number" className="form-control frolic-input" value={form.groupMaxParticipants}
                      onChange={(e) => setForm({ ...form, groupMaxParticipants: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="frolic-label">Max Groups Allowed</label>
                    <input type="number" className="form-control frolic-input" value={form.maxGroupsAllowed}
                      onChange={(e) => setForm({ ...form, maxGroupsAllowed: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="frolic-label">1st Prize</label>
                    <input className="form-control frolic-input" placeholder="e.g. Rs. 5000"
                      value={form.eventFirstPrice} onChange={(e) => setForm({ ...form, eventFirstPrice: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="frolic-label">2nd Prize</label>
                    <input className="form-control frolic-input" placeholder="e.g. Rs. 3000"
                      value={form.eventSecondPrice} onChange={(e) => setForm({ ...form, eventSecondPrice: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="frolic-label">3rd Prize</label>
                    <input className="form-control frolic-input" placeholder="e.g. Rs. 1000"
                      value={form.eventThirdPrice} onChange={(e) => setForm({ ...form, eventThirdPrice: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="frolic-label">Select Student Coordinator</label>
                    <select
                      className="form-select frolic-input"
                      value={form.eventCoOrdinatorID}
                      onChange={(e) => {
                        const selectedUser = users.find(u => u._id === e.target.value);

                        setForm({
                          ...form,
                          eventCoOrdinatorID: e.target.value,

                          // 🔥 auto-fill fields
                          eventMainStudentCoOrdinatorName: selectedUser?.userName || "",
                          eventMainStudentCoOrdinatorEmail: selectedUser?.email || "",
                          eventMainStudentCoOrdinatorPhone: selectedUser?.phone || ""
                        });
                      }}
                    >
                      <option value="">-- Select Student --</option>
                      {users.map((u) => (
                        <option key={u._id} value={u._id}>
                          {u.userName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-12"><hr className="section-divider" /></div>
                  <div className="col-md-4">
                    <label className="frolic-label">Student Coord. Name</label>
                    <input className="form-control frolic-input"
                      value={form.eventMainStudentCoOrdinatorName}
                      onChange={(e) => setForm({ ...form, eventMainStudentCoOrdinatorName: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="frolic-label">Student Coord. Phone</label>
                    <input className="form-control frolic-input"
                      value={form.eventMainStudentCoOrdinatorPhone}
                      onChange={(e) => setForm({ ...form, eventMainStudentCoOrdinatorPhone: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="frolic-label">Student Coord. Email</label>
                    <input className="form-control frolic-input"
                      value={form.eventMainStudentCoOrdinatorEmail}
                      onChange={(e) => setForm({ ...form, eventMainStudentCoOrdinatorEmail: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-frolic-outline btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn-frolic btn" onClick={handleSave} disabled={saving}>
                  {saving ? "Saving..." : editData ? "Update Event" : "Add Event"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Events;
