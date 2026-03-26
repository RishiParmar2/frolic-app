// src/pages/Institutes.js - List, add, edit, delete institutes

import React, { useState, useEffect } from "react";
import api from "../api";

function Institutes() {
  const [institutes, setInstitutes] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null); // null = adding new
  const [form, setForm] = useState({ instituteName: "", instituteDescription: "", instituteCoOrdinatorID: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Load institutes and users when page opens
  useEffect(() => {
    fetchInstitutes();
    if (user.isAdmin) fetchUsers();
  }, []);

  async function fetchInstitutes() {
    try {
      const res = await api.get("/institutes");
      setInstitutes(res.data);
    } catch (err) {
      console.log("Error:", err.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchUsers() {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.log("Error fetching users");
    }
  }

  // Open modal for adding
  function openAdd() {
    setEditData(null);
    setForm({ instituteName: "", instituteDescription: "", instituteCoOrdinatorID: "" });
    setError("");
    setShowModal(true);
  }

  // Open modal for editing
  function openEdit(inst) {
    setEditData(inst);
    setForm({
      instituteName: inst.instituteName,
      instituteDescription: inst.instituteDescription || "",
      instituteCoOrdinatorID: inst.instituteCoOrdinatorID?._id || "",
    });
    setError("");
    setShowModal(true);
  }

  // Save (add or update)
  async function handleSave() {
    if (!form.instituteName.trim()) return setError("Institute name is required");
    setSaving(true);
    try {
      if (editData) {
        await api.patch(`/institutes/${editData._id}`, form);
      } else {
        await api.post("/institutes", form);
      }
      setShowModal(false);
      fetchInstitutes();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  // Delete institute
  async function handleDelete(id) {
    if (!window.confirm("Delete this institute? This cannot be undone.")) return;
    try {
      await api.delete(`/institutes/${id}`);
      fetchInstitutes();
    } catch (err) {
      alert("Delete failed: " + err.response?.data?.message);
    }
  }

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: "60vh" }}>
      <div className="frolic-spinner"></div>
    </div>
  );

  return (
    <div className="py-4">
      {/* Header */}
      <div className="page-header d-flex justify-content-between align-items-start">
        <div>
          <h2>Institutes</h2>
          <p>Manage all registered institutes in the system</p>
        </div>
        {user.isAdmin && (
          <button className="btn-frolic btn" onClick={openAdd}>
            <i className="bi bi-plus me-1"></i>Add Institute
          </button>
        )}
      </div>

      {/* Table */}
      <div className="frolic-card p-0 overflow-hidden">
        {institutes.length === 0 ? (
          <div className="text-center py-5" style={{ color: "var(--frolic-muted)" }}>
            <i className="bi bi-building fs-2 d-block mb-2"></i>
            No institutes found. Add one to get started.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table frolic-table mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Institute Name</th>
                  <th>Description</th>
                  <th>Coordinator</th>
                  {user.isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {institutes.map((inst, i) => (
                  <tr key={inst._id}>
                    <td style={{ color: "var(--frolic-muted)" }}>{i + 1}</td>
                    <td><strong>{inst.instituteName}</strong></td>
                    <td style={{ color: "var(--frolic-muted)", maxWidth: "260px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {inst.instituteDescription || "-"}
                    </td>
                    <td>
                      {inst.instituteCoOrdinatorID ? (
                        <span className="badge-teal">{inst.instituteCoOrdinatorID.userName}</span>
                      ) : "-"}
                    </td>
                    {user.isAdmin && (
                      <td>
                        <div className="d-flex gap-2">
                          <button className="btn-frolic-outline btn btn-sm" onClick={() => openEdit(inst)}>
                            <i className="bi bi-pencil me-1"></i>Edit
                          </button>
                          <button className="btn-frolic-danger btn btn-sm" onClick={() => handleDelete(inst._id)}>
                            <i className="bi bi-trash me-1"></i>Delete
                          </button>
                        </div>
                      </td>
                    )}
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
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editData ? "Edit Institute" : "Add Institute"}</h5>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                {error && <div className="frolic-alert frolic-alert-error mb-3">{error}</div>}

                <div className="mb-3">
                  <label className="frolic-label">Institute Name *</label>
                  <input className="form-control frolic-input" placeholder="e.g. SVIT College"
                    value={form.instituteName}
                    onChange={(e) => setForm({ ...form, instituteName: e.target.value })} />
                </div>

                <div className="mb-3">
                  <label className="frolic-label">Description</label>
                  <textarea className="form-control frolic-input" rows="3" placeholder="Short description..."
                    value={form.instituteDescription}
                    onChange={(e) => setForm({ ...form, instituteDescription: e.target.value })}></textarea>
                </div>

                <div className="mb-3">
                  <label className="frolic-label">Coordinator</label>
                  <select className="form-select frolic-input"
                    value={form.instituteCoOrdinatorID}
                    onChange={(e) => setForm({ ...form, instituteCoOrdinatorID: e.target.value })}>
                    <option value="">-- Select Coordinator --</option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>{u.userName} ({u.emailAddress})</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-frolic-outline btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn-frolic btn" onClick={handleSave} disabled={saving}>
                  {saving ? "Saving..." : editData ? "Update" : "Add Institute"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Institutes;
