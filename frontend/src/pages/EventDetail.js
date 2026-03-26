// src/pages/EventDetail.js - Full detail of one event with groups

import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";

function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [groupError, setGroupError] = useState("");
  const [saving, setSaving] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchEvent();
    fetchGroups();
  }, [id]);

  async function fetchEvent() {
    try {
      const res = await api.get(`/events/${id}`);
      setEvent(res.data);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchGroups() {
    try {
      const res = await api.get(`/groups/event/${id}`);
      setGroups(res.data);
    } catch (err) {
      console.log("Groups not loaded");
    }
  }

  async function handleCreateGroup() {
    if (!newGroupName.trim()) return setGroupError("Group name is required");
    setSaving(true);
    try {
      await api.post("/groups", { groupName: newGroupName, eventID: id });
      setShowGroupModal(false);
      setNewGroupName("");
      fetchGroups();
    } catch (err) {
      setGroupError(err.response?.data?.message || "Failed to create group");
    } finally {
      setSaving(false);
    }
  }

  async function togglePayment(group) {
    try {
      await api.patch(`/groups/${group._id}`, { isPaymentDone: !group.isPaymentDone });
      fetchGroups();
    } catch (err) {
      alert("Update failed");
    }
  }

  async function togglePresence(group) {
    try {
      await api.patch(`/groups/${group._id}`, { isPresent: !group.isPresent });
      fetchGroups();
    } catch (err) {
      alert("Update failed");
    }
  }

  async function handleDeleteGroup(groupId) {
    if (!window.confirm("Delete this group?")) return;
    try {
      await api.delete(`/groups/${groupId}`);
      fetchGroups();
    } catch (err) {
      alert("Delete failed");
    }
  }

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: "60vh" }}>
      <div className="frolic-spinner"></div>
    </div>
  );

  if (!event) return (
    <div className="text-center py-5" style={{ color: "var(--frolic-muted)" }}>
      Event not found. <span style={{ color: "var(--frolic-teal-light)", cursor: "pointer" }} onClick={() => navigate("/events")}>Go back</span>
    </div>
  );

  return (
    <div className="py-4">
      {/* Back button */}
      <button className="btn-frolic-outline btn btn-sm mb-4" onClick={() => navigate("/events")}>
        <i className="bi bi-arrow-left me-1"></i>Back to Events
      </button>

      {/* Event Header Card */}
      <div className="event-detail-header mb-4">
        <div className="row">
          <div className="col-md-8">
            <span className="badge-teal mb-2 d-inline-block">
              {event.departmentID?.departmentName || "General"}
            </span>
            <h2 style={{ fontFamily: "Syne", fontWeight: 800, fontSize: "2rem", margin: "8px 0 6px" }}>
              {event.eventName}
            </h2>
            {event.eventTagline && (
              <p style={{ color: "var(--frolic-muted)", fontSize: "1rem", marginBottom: "16px" }}>
                {event.eventTagline}
              </p>
            )}
            {event.eventDescription && (
              <p style={{ color: "#cbd5e1", lineHeight: "1.7", fontSize: "0.9rem" }}>
                {event.eventDescription}
              </p>
            )}
          </div>
          <div className="col-md-4">
            <div style={{ background: "rgba(0,0,0,0.3)", borderRadius: "10px", padding: "20px" }}>
              {event.eventLocation && (
                <div className="mb-2" style={{ fontSize: "0.85rem" }}>
                  <i className="bi bi-geo-alt me-2" style={{ color: "var(--frolic-teal-light)" }}></i>
                  {event.eventLocation}
                </div>
              )}
              <div className="mb-2" style={{ fontSize: "0.85rem" }}>
                <i className="bi bi-people me-2" style={{ color: "var(--frolic-teal-light)" }}></i>
                {event.groupMinParticipants} - {event.groupMaxParticipants} members/group
              </div>
              <div className="mb-2" style={{ fontSize: "0.85rem" }}>
                <i className="bi bi-collection me-2" style={{ color: "var(--frolic-teal-light)" }}></i>
                Max {event.maxGroupsAllowed} groups
              </div>
              <div className="mb-2" style={{ fontSize: "0.85rem" }}>
                <i className="bi bi-cash me-2" style={{ color: "var(--frolic-amber)" }}></i>
                {event.eventFees > 0 ? `Rs. ${event.eventFees}` : "Free"}
              </div>
              {(event.eventFirstPrice || event.eventSecondPrice || event.eventThirdPrice) && (
                <div className="mt-3">
                  <div style={{ fontSize: "0.75rem", color: "var(--frolic-muted)", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Prizes</div>
                  {event.eventFirstPrice && <div style={{ fontSize: "0.83rem" }}>1st: {event.eventFirstPrice}</div>}
                  {event.eventSecondPrice && <div style={{ fontSize: "0.83rem" }}>2nd: {event.eventSecondPrice}</div>}
                  {event.eventThirdPrice && <div style={{ fontSize: "0.83rem" }}>3rd: {event.eventThirdPrice}</div>}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Student coordinator */}
        {event.eventMainStudentCoOrdinatorName && (
          <div className="mt-3 pt-3" style={{ borderTop: "1px solid var(--frolic-border)" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--frolic-muted)", marginRight: "12px" }}>Student Coordinator:</span>
            <strong style={{ fontSize: "0.88rem" }}>{event.eventMainStudentCoOrdinatorName}</strong>
            {event.eventMainStudentCoOrdinatorPhone && (
              <span style={{ color: "var(--frolic-muted)", fontSize: "0.83rem", marginLeft: "10px" }}>
                <i className="bi bi-telephone me-1"></i>{event.eventMainStudentCoOrdinatorPhone}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Groups Section */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 style={{ fontFamily: "Syne", fontWeight: 700, margin: 0 }}>
          Registered Groups
          <span className="badge-teal ms-2">{groups.length}/{event.maxGroupsAllowed}</span>
        </h4>
        <button className="btn-frolic btn btn-sm" onClick={() => { setShowGroupModal(true); setGroupError(""); }}>
          <i className="bi bi-plus me-1"></i>Register Group
        </button>
      </div>

      <div className="frolic-card p-0 overflow-hidden">
        {groups.length === 0 ? (
          <div className="text-center py-5" style={{ color: "var(--frolic-muted)" }}>
            <i className="bi bi-people fs-2 d-block mb-2"></i>
            No groups registered yet.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table frolic-table mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Group Name</th>
                  <th>Payment</th>
                  <th>Attendance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((g, i) => (
                  <tr key={g._id}>
                    <td style={{ color: "var(--frolic-muted)" }}>{i + 1}</td>
                    <td><strong>{g.groupName}</strong></td>
                    <td>
                      <button
                        className={`btn btn-sm ${g.isPaymentDone ? "badge-success" : "badge-amber"}`}
                        style={{ cursor: user.isAdmin ? "pointer" : "default", border: "none", padding: "4px 10px", borderRadius: "20px" }}
                        onClick={() => user.isAdmin && togglePayment(g)}
                      >
                        {g.isPaymentDone ? "Paid" : "Pending"}
                      </button>
                    </td>
                    <td>
                      <button
                        className={`btn btn-sm ${g.isPresent ? "badge-success" : ""}`}
                        style={{ cursor: user.isAdmin ? "pointer" : "default", border: "1px solid var(--frolic-border)", borderRadius: "20px", fontSize: "0.75rem", padding: "4px 10px", background: "transparent", color: g.isPresent ? "var(--frolic-success)" : "var(--frolic-muted)" }}
                        onClick={() => user.isAdmin && togglePresence(g)}
                      >
                        {g.isPresent ? "Present" : "Absent"}
                      </button>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button className="btn-frolic-outline btn btn-sm"
                          onClick={() => navigate(`/participants?groupId=${g._id}&groupName=${g.groupName}`)}>
                          <i className="bi bi-person-lines-fill me-1"></i>Participants
                        </button>
                        <button className="btn-frolic-danger btn btn-sm" onClick={() => handleDeleteGroup(g._id)}>
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Group Modal */}
      {showGroupModal && (
        <div className="modal show d-block frolic-modal" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Register New Group</h5>
                <button className="btn-close" onClick={() => setShowGroupModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                {groupError && <div className="frolic-alert frolic-alert-error mb-3">{groupError}</div>}
                <label className="frolic-label">Group Name *</label>
                <input className="form-control frolic-input" placeholder="e.g. Team Phoenix"
                  value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} />
              </div>
              <div className="modal-footer">
                <button className="btn-frolic-outline btn" onClick={() => setShowGroupModal(false)}>Cancel</button>
                <button className="btn-frolic btn" onClick={handleCreateGroup} disabled={saving}>
                  {saving ? "Creating..." : "Create Group"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventDetail;
