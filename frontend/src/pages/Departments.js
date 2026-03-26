// src/pages/Departments.js - List, add, edit, delete departments

import React, { useState, useEffect } from "react";
import api from "../api";

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [institutes, setInstitutes] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState({ departmentName: "", departmentDescription: "", instituteID: "", departmentCoOrdinatorID: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [filterInstitute, setFilterInstitute] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchDepartments();
    fetchInstitutes();
    if (user.isAdmin) fetchUsers();
  }, []);

  async function fetchDepartments() {
    try {
      const res = await api.get("/departments");
      setDepartments(res.data);
    } catch (err) {
      console.log("Error:", err.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchInstitutes() {
    try {
      const res = await api.get("/institutes");
      setInstitutes(res.data);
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
    setForm({ departmentName: "", departmentDescription: "", instituteID: "", departmentCoOrdinatorID: "" });
    setError("");
    setShowModal(true);
  }

  function openEdit(dept) {
    setEditData(dept);
    setForm({
      departmentName: dept.departmentName,
      departmentDescription: dept.departmentDescription || "",
      instituteID: dept.instituteID?._id || "",
      departmentCoOrdinatorID: dept.departmentCoOrdinatorID?._id || "",
    });
    setError("");
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.departmentName.trim()) return setError("Department name is required");
    if (!form.instituteID) return setError("Please select an institute");
    setSaving(true);
    try {
      if (editData) {
        await api.patch(`/departments/${editData._id}`, form);
      } else {
        await api.post("/departments", form);
      }
      setShowModal(false);
      fetchDepartments();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this department?")) return;
    try {
      await api.delete(`/departments/${id}`);
      fetchDepartments();
    } catch (err) {
      alert("Delete failed");
    }
  }

  // Filter departments by selected institute
  const filtered = filterInstitute
    ? departments.filter((d) => d.instituteID?._id === filterInstitute)
    : departments;

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: "60vh" }}>
      <div className="frolic-spinner"></div>
    </div>
  );

  return (
    <div className="py-4">
      <div className="page-header d-flex justify-content-between align-items-start">
        <div>
          <h2>Departments</h2>
          <p>Manage departments across all institutes</p>
        </div>
        {user.isAdmin && (
          <button className="btn-frolic btn" onClick={openAdd}>
            <i className="bi bi-plus me-1"></i>Add Department
          </button>
        )}
      </div>

      {/* Filter by institute */}
      <div className="mb-3" style={{ maxWidth: "280px" }}>
        <select className="form-select frolic-input" value={filterInstitute}
          onChange={(e) => setFilterInstitute(e.target.value)}>
          <option value="">All Institutes</option>
          {institutes.map((inst) => (
            <option key={inst._id} value={inst._id}>{inst.instituteName}</option>
          ))}
        </select>
      </div>

      <div className="frolic-card p-0 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-5" style={{ color: "var(--frolic-muted)" }}>
            <i className="bi bi-diagram-3 fs-2 d-block mb-2"></i>
            No departments found.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table frolic-table mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Department Name</th>
                  <th>Institute</th>
                  <th>Coordinator</th>
                  {user.isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((dept, i) => (
                  <tr key={dept._id}>
                    <td style={{ color: "var(--frolic-muted)" }}>{i + 1}</td>
                    <td>
                      <strong>{dept.departmentName}</strong>
                      {dept.departmentDescription && (
                        <div style={{ color: "var(--frolic-muted)", fontSize: "0.78rem" }}>{dept.departmentDescription.slice(0, 60)}</div>
                      )}
                    </td>
                    <td><span className="badge-amber">{dept.instituteID?.instituteName || "N/A"}</span></td>
                    <td>
                      {dept.departmentCoOrdinatorID ? (
                        <span className="badge-teal">{dept.departmentCoOrdinatorID.userName}</span>
                      ) : "-"}
                    </td>
                    {user.isAdmin && (
                      <td>
                        <div className="d-flex gap-2">
                          <button className="btn-frolic-outline btn btn-sm" onClick={() => openEdit(dept)}>
                            <i className="bi bi-pencil me-1"></i>Edit
                          </button>
                          <button className="btn-frolic-danger btn btn-sm" onClick={() => handleDelete(dept._id)}>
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
                <h5 className="modal-title">{editData ? "Edit Department" : "Add Department"}</h5>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                {error && <div className="frolic-alert frolic-alert-error mb-3">{error}</div>}
                <div className="mb-3">
                  <label className="frolic-label">Department Name *</label>
                  <input className="form-control frolic-input" placeholder="e.g. Computer Science"
                    value={form.departmentName}
                    onChange={(e) => setForm({ ...form, departmentName: e.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="frolic-label">Institute *</label>
                  <select className="form-select frolic-input" value={form.instituteID}
                    onChange={(e) => setForm({ ...form, instituteID: e.target.value })}>
                    <option value="">-- Select Institute --</option>
                    {institutes.map((inst) => (
                      <option key={inst._id} value={inst._id}>{inst.instituteName}</option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="frolic-label">Description</label>
                  <textarea className="form-control frolic-input" rows="2"
                    value={form.departmentDescription}
                    onChange={(e) => setForm({ ...form, departmentDescription: e.target.value })}></textarea>
                </div>
                <div className="mb-3">
                  <label className="frolic-label">Coordinator</label>
                  <select className="form-select frolic-input" value={form.departmentCoOrdinatorID}
                    onChange={(e) => setForm({ ...form, departmentCoOrdinatorID: e.target.value })}>
                    <option value="">-- Select Coordinator --</option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>{u.userName}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-frolic-outline btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn-frolic btn" onClick={handleSave} disabled={saving}>
                  {saving ? "Saving..." : editData ? "Update" : "Add Department"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Departments;
