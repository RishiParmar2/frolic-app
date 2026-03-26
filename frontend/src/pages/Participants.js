// src/pages/Participants.js - View and manage participants of a group

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Participants() {
  const navigate = useNavigate();

  // Read groupId and groupName from URL query params
  const params = new URLSearchParams(window.location.search);
  const groupId = params.get("groupId");
  const groupName = params.get("groupName") || "Group";

  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    participantName: "", participantEnrollmentNumber: "", participantInstituteName: "",
    participantCity: "", participantMobile: "", participantEmail: "", isGroupLeader: false,
  };
  const [form, setForm] = useState(emptyForm);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    if (groupId) fetchParticipants();
    else setLoading(false);
  }, [groupId]);

  async function fetchParticipants() {
    try {
      const res = await api.get(`/participants/group/${groupId}`);
      setParticipants(res.data);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setEditData(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  }

  function openEdit(p) {
    setEditData(p);
    setForm({
      participantName: p.participantName,
      participantEnrollmentNumber: p.participantEnrollmentNumber || "",
      participantInstituteName: p.participantInstituteName || "",
      participantCity: p.participantCity || "",
      participantMobile: p.participantMobile || "",
      participantEmail: p.participantEmail || "",
      isGroupLeader: p.isGroupLeader,
    });
    setError("");
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.participantName.trim()) return setError("Participant name is required");
    setSaving(true);
    try {
      if (editData) {
        await api.patch(`/participants/${editData._id}`, form);
      } else {
        await api.post("/participants", { ...form, groupID: groupId });
      }
      setShowModal(false);
      fetchParticipants();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Remove this participant?")) return;
    try {
      await api.delete(`/participants/${id}`);
      fetchParticipants();
    } catch (err) {
      alert("Delete failed");
    }
  }

  if (!groupId) return (
    <div className="py-4 text-center" style={{ color: "var(--frolic-muted)" }}>
      <i className="bi bi-arrow-left-circle fs-2 d-block mb-2"></i>
      No group selected. <span style={{ color: "var(--frolic-teal-light)", cursor: "pointer" }} onClick={() => navigate("/groups")}>Go to Groups</span>
    </div>
  );

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: "60vh" }}>
      <div className="frolic-spinner"></div>
    </div>
  );

  return (
    <div className="py-4">
      <button className="btn-frolic-outline btn btn-sm mb-4" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-1"></i>Back
      </button>

      <div className="page-header d-flex justify-content-between align-items-start">
        <div>
          <h2>Participants</h2>
          <p>Group: <strong style={{ color: "var(--frolic-teal-light)" }}>{decodeURIComponent(groupName)}</strong></p>
        </div>
        <button className="btn-frolic btn" onClick={openAdd}>
          <i className="bi bi-plus me-1"></i>Add Participant
        </button>
      </div>

      <div className="frolic-card p-0 overflow-hidden">
        {participants.length === 0 ? (
          <div className="text-center py-5" style={{ color: "var(--frolic-muted)" }}>
            <i className="bi bi-person-plus fs-2 d-block mb-2"></i>
            No participants yet. Add group members.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table frolic-table mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Enrollment No.</th>
                  <th>Institute</th>
                  <th>City</th>
                  <th>Contact</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((p, i) => (
                  <tr key={p._id}>
                    <td style={{ color: "var(--frolic-muted)" }}>{i + 1}</td>
                    <td><strong>{p.participantName}</strong></td>
                    <td style={{ color: "var(--frolic-muted)" }}>{p.participantEnrollmentNumber || "-"}</td>
                    <td style={{ color: "var(--frolic-muted)" }}>{p.participantInstituteName || "-"}</td>
                    <td style={{ color: "var(--frolic-muted)" }}>{p.participantCity || "-"}</td>
                    <td style={{ fontSize: "0.82rem" }}>
                      {p.participantMobile && <div><i className="bi bi-telephone me-1" style={{ color: "var(--frolic-teal)" }}></i>{p.participantMobile}</div>}
                      {p.participantEmail && <div style={{ color: "var(--frolic-muted)" }}>{p.participantEmail}</div>}
                    </td>
                    <td>
                      {p.isGroupLeader
                        ? <span className="badge-amber">Leader</span>
                        : <span style={{ color: "var(--frolic-muted)", fontSize: "0.78rem" }}>Member</span>}
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button className="btn-frolic-outline btn btn-sm" onClick={() => openEdit(p)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn-frolic-danger btn btn-sm" onClick={() => handleDelete(p._id)}>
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

      {/* Modal */}
      {showModal && (
        <div className="modal show d-block frolic-modal" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editData ? "Edit Participant" : "Add Participant"}</h5>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                {error && <div className="frolic-alert frolic-alert-error mb-3">{error}</div>}
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="frolic-label">Full Name *</label>
                    <input className="form-control frolic-input" placeholder="e.g. Rahul Sharma"
                      value={form.participantName}
                      onChange={(e) => setForm({ ...form, participantName: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="frolic-label">Enrollment Number</label>
                    <input className="form-control frolic-input" placeholder="e.g. 21CS001"
                      value={form.participantEnrollmentNumber}
                      onChange={(e) => setForm({ ...form, participantEnrollmentNumber: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="frolic-label">Institute Name</label>
                    <input className="form-control frolic-input" placeholder="e.g. SVIT Vasad"
                      value={form.participantInstituteName}
                      onChange={(e) => setForm({ ...form, participantInstituteName: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="frolic-label">City</label>
                    <input className="form-control frolic-input" placeholder="e.g. Surat"
                      value={form.participantCity}
                      onChange={(e) => setForm({ ...form, participantCity: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="frolic-label">Mobile</label>
                    <input className="form-control frolic-input" placeholder="10-digit number"
                      value={form.participantMobile}
                      onChange={(e) => setForm({ ...form, participantMobile: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="frolic-label">Email</label>
                    <input type="email" className="form-control frolic-input" placeholder="email@example.com"
                      value={form.participantEmail}
                      onChange={(e) => setForm({ ...form, participantEmail: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <div className="form-check" style={{ cursor: "pointer" }}>
                      <input className="form-check-input" type="checkbox" id="leaderCheck"
                        checked={form.isGroupLeader}
                        onChange={(e) => setForm({ ...form, isGroupLeader: e.target.checked })} />
                      <label className="form-check-label" htmlFor="leaderCheck" style={{ color: "var(--frolic-text)", cursor: "pointer" }}>
                        Set as Group Leader
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-frolic-outline btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn-frolic btn" onClick={handleSave} disabled={saving}>
                  {saving ? "Saving..." : editData ? "Update" : "Add Participant"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Participants;
