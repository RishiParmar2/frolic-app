// src/pages/Groups.js - View all groups, filter by event

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Groups() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [loading, setLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchEvents();
  }, []);

  // When user selects an event, fetch groups for it
  useEffect(() => {
    if (selectedEvent) {
      fetchGroups(selectedEvent);
    } else {
      setGroups([]);
    }
  }, [selectedEvent]);

  async function fetchEvents() {
    try {
      const res = await api.get("/events");
      setEvents(res.data);
    } catch (err) {
      console.log(err.message);
    }
  }

  async function fetchGroups(eventId) {
    setLoading(true);
    try {
      const res = await api.get(`/groups/event/${eventId}`);
      setGroups(res.data);
    } catch (err) {
      console.log("No groups found");
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }

  async function togglePayment(group) {
    if (!user.isAdmin) return;
    try {
      await api.patch(`/groups/${group._id}`, { isPaymentDone: !group.isPaymentDone });
      fetchGroups(selectedEvent);
    } catch (err) {
      alert("Update failed");
    }
  }

  async function togglePresence(group) {
    if (!user.isAdmin) return;
    try {
      await api.patch(`/groups/${group._id}`, { isPresent: !group.isPresent });
      fetchGroups(selectedEvent);
    } catch (err) {
      alert("Update failed");
    }
  }

  return (
    <div className="py-4">
      <div className="page-header">
        <h2>Groups</h2>
        <p>View and manage groups registered for events</p>
      </div>

      {/* Event selector */}
      <div className="mb-4" style={{ maxWidth: "360px" }}>
        <label className="frolic-label">Select Event</label>
        <select className="form-select frolic-input" value={selectedEvent}
          onChange={(e) => setSelectedEvent(e.target.value)}>
          <option value="">-- Choose an event --</option>
          {events.map((ev) => (
            <option key={ev._id} value={ev._id}>{ev.eventName}</option>
          ))}
        </select>
      </div>

      {!selectedEvent ? (
        <div className="text-center py-5" style={{ color: "var(--frolic-muted)" }}>
          <i className="bi bi-arrow-up-circle fs-2 d-block mb-2"></i>
          Select an event above to view its groups.
        </div>
      ) : loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ height: "200px" }}>
          <div className="frolic-spinner"></div>
        </div>
      ) : (
        <div className="frolic-card p-0 overflow-hidden">
          <div className="px-4 py-3 d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid var(--frolic-border)" }}>
            <span style={{ color: "var(--frolic-muted)", fontSize: "0.85rem" }}>
              {groups.length} group(s) found
            </span>
            <button className="btn-frolic-outline btn btn-sm" onClick={() => {
              const ev = events.find(e => e._id === selectedEvent);
              if (ev) navigate(`/events/${ev._id}`);
            }}>
              View Event Detail
            </button>
          </div>

          {groups.length === 0 ? (
            <div className="text-center py-5" style={{ color: "var(--frolic-muted)" }}>
              <i className="bi bi-people fs-2 d-block mb-2"></i>
              No groups registered for this event yet.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table frolic-table mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Group Name</th>
                    <th>Payment Status</th>
                    <th>Attendance</th>
                    <th>Participants</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.map((g, i) => (
                    <tr key={g._id}>
                      <td style={{ color: "var(--frolic-muted)" }}>{i + 1}</td>
                      <td><strong>{g.groupName}</strong></td>
                      <td>
                        <button
                          onClick={() => togglePayment(g)}
                          style={{ border: "none", borderRadius: "20px", padding: "4px 12px", fontSize: "0.78rem", cursor: user.isAdmin ? "pointer" : "default" }}
                          className={g.isPaymentDone ? "badge-success" : "badge-amber"}
                        >
                          {g.isPaymentDone ? "Paid" : "Pending"}
                        </button>
                      </td>
                      <td>
                        <button
                          onClick={() => togglePresence(g)}
                          style={{ border: "1px solid var(--frolic-border)", borderRadius: "20px", padding: "4px 12px", fontSize: "0.78rem", background: "transparent", cursor: user.isAdmin ? "pointer" : "default", color: g.isPresent ? "var(--frolic-success)" : "var(--frolic-muted)" }}
                        >
                          {g.isPresent ? "Present" : "Absent"}
                        </button>
                      </td>
                      <td>
                        <button className="btn-frolic-outline btn btn-sm"
                          onClick={() => navigate(`/participants?groupId=${g._id}&groupName=${encodeURIComponent(g.groupName)}`)}>
                          <i className="bi bi-person-lines-fill me-1"></i>View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Groups;
