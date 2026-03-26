// src/pages/Users.js - Admin page to manage all users

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Users() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  // Only admin can see this page
  useEffect(() => {
    if (!currentUser.isAdmin) {
      navigate("/dashboard");
      return;
    }
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Toggle admin role for a user
  async function toggleAdmin(user) {
    if (user._id === currentUser.id) {
      alert("You cannot change your own admin status");
      return;
    }
    if (!window.confirm(`${user.isAdmin ? "Remove admin from" : "Make admin"}: ${user.userName}?`)) return;
    try {
      await api.patch(`/users/${user._id}`, { isAdmin: !user.isAdmin });
      fetchUsers();
    } catch (err) {
      alert("Update failed");
    }
  }

  async function handleDelete(user) {
    if (user._id === currentUser.id) {
      alert("You cannot delete yourself");
      return;
    }
    if (!window.confirm(`Delete user: ${user.userName}?`)) return;
    try {
      await api.delete(`/users/${user._id}`);
      fetchUsers();
    } catch (err) {
      alert("Delete failed");
    }
  }

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: "60vh" }}>
      <div className="frolic-spinner"></div>
    </div>
  );

  return (
    <div className="py-4">
      <div className="page-header">
        <h2>Users</h2>
        <p>Manage all users and their roles</p>
      </div>

      <div className="frolic-card p-0 overflow-hidden">
        <div className="table-responsive">
          <table className="table frolic-table mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u._id}>
                  <td style={{ color: "var(--frolic-muted)" }}>{i + 1}</td>
                  <td>
                    <strong>{u.userName}</strong>
                    {u._id === currentUser.id && (
                      <span className="badge-teal ms-2" style={{ fontSize: "0.7rem" }}>You</span>
                    )}
                  </td>
                  <td style={{ color: "var(--frolic-muted)" }}>{u.emailAddress}</td>
                  <td style={{ color: "var(--frolic-muted)" }}>{u.phoneNumber || "-"}</td>
                  <td>
                    {u.isAdmin
                      ? <span className="badge-amber">Admin</span>
                      : <span style={{ color: "var(--frolic-muted)", fontSize: "0.82rem" }}>User</span>}
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <button
                        className="btn-frolic-outline btn btn-sm"
                        onClick={() => toggleAdmin(u)}
                        disabled={u._id === currentUser.id}
                      >
                        {u.isAdmin ? "Remove Admin" : "Make Admin"}
                      </button>
                      <button
                        className="btn-frolic-danger btn btn-sm"
                        onClick={() => handleDelete(u)}
                        disabled={u._id === currentUser.id}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Users;
