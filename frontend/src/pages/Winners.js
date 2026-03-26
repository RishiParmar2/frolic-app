// src/pages/Winners.js - Declare and view event winners

import React, { useState, useEffect } from "react";
import api from "../api";

function Winners() {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [winners, setWinners] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ groupID: "", sequence: 1 });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (selectedEvent) {
      fetchWinners(selectedEvent);
      fetchGroups(selectedEvent);
    } else {
      setWinners([]);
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

  async function fetchWinners(eventId) {
    setLoading(true);
    try {
      const res = await api.get(`/winners/event/${eventId}`);
      setWinners(res.data);
    } catch (err) {
      setWinners([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchGroups(eventId) {
    try {
      const res = await api.get(`/groups/event/${eventId}`);
      setGroups(res.data);
    } catch (err) {
      setGroups([]);
    }
  }

  async function handleDeclare() {
    if (!form.groupID) return setError("Please select a group");
    setSaving(true);
    try {
      await api.post("/winners", {
        eventID: selectedEvent,
        groupID: form.groupID,
        sequence: form.sequence,
      });
      setShowModal(false);
      fetchWinners(selectedEvent);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to declare winner");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteWinner(id) {
    if (!window.confirm("Remove this winner record?")) return;
    try {
      await api.delete(`/winners/${id}`);
      fetchWinners(selectedEvent);
    } catch (err) {
      alert("Delete failed");
    }
  }

  // Get the selected event's prize details
  const selectedEventData = events.find((e) => e._id === selectedEvent);

  // Helper: get winner by sequence
  function getWinner(seq) {
    return winners.find((w) => w.sequence === seq);
  }

  const rankConfig = [
    { seq: 1, label: "1st Place", color: "#f59e0b", cls: "gold", prize: selectedEventData?.eventFirstPrice },
    { seq: 2, label: "2nd Place", color: "#94a3b8", cls: "silver", prize: selectedEventData?.eventSecondPrice },
    { seq: 3, label: "3rd Place", color: "#b45309", cls: "bronze", prize: selectedEventData?.eventThirdPrice },
  ];

  return (
    <div className="py-4">
      <div className="page-header d-flex justify-content-between align-items-start">
        <div>
          <h2>Winners</h2>
          <p>Declare and display event results</p>
        </div>
        {user.isAdmin && selectedEvent && (
          <button className="btn-frolic btn" onClick={() => { setForm({ groupID: "", sequence: 1 }); setError(""); setShowModal(true); }}>
            <i className="bi bi-trophy me-1"></i>Declare Winner
          </button>
        )}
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
          <i className="bi bi-trophy fs-2 d-block mb-2"></i>
          Select an event to view or declare winners.
        </div>
      ) : loading ? (
        <div className="d-flex justify-content-center" style={{ height: "200px", alignItems: "center" }}>
          <div className="frolic-spinner"></div>
        </div>
      ) : (
        <>
          {/* Winner podium cards */}
          <div className="row g-3 mb-4">
            {rankConfig.map((r) => {
              const w = getWinner(r.seq);
              return (
                <div className="col-md-4" key={r.seq}>
                  <div className={`winner-card ${r.cls}`}>
                    <div className="winner-rank" style={{ color: r.color }}>{r.seq}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--frolic-muted)", marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      {r.label}
                    </div>
                    {w ? (
                      <>
                        <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "1.1rem", marginBottom: "6px" }}>
                          {w.groupID?.groupName || "Unknown Group"}
                        </div>
                        {r.prize && (
                          <div style={{ color: r.color, fontSize: "0.85rem" }}>{r.prize}</div>
                        )}
                        {user.isAdmin && (
                          <button className="btn-frolic-danger btn btn-sm mt-3" onClick={() => handleDeleteWinner(w._id)}>
                            <i className="bi bi-x me-1"></i>Remove
                          </button>
                        )}
                      </>
                    ) : (
                      <div style={{ color: "var(--frolic-muted)", fontSize: "0.88rem" }}>
                        Not declared yet
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {winners.length === 0 && (
            <div className="text-center py-3" style={{ color: "var(--frolic-muted)", fontSize: "0.9rem" }}>
              No winners declared for this event yet.
            </div>
          )}
        </>
      )}

      {/* Declare Winner Modal */}
      {showModal && (
        <div className="modal show d-block frolic-modal" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Declare Winner</h5>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                {error && <div className="frolic-alert frolic-alert-error mb-3">{error}</div>}
                <div className="mb-3">
                  <label className="frolic-label">Position *</label>
                  <select className="form-select frolic-input" value={form.sequence}
                    onChange={(e) => setForm({ ...form, sequence: Number(e.target.value) })}>
                    <option value={1}>1st Place</option>
                    <option value={2}>2nd Place</option>
                    <option value={3}>3rd Place</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="frolic-label">Winning Group *</label>
                  <select className="form-select frolic-input" value={form.groupID}
                    onChange={(e) => setForm({ ...form, groupID: e.target.value })}>
                    <option value="">-- Select Group --</option>
                    {groups.map((g) => (
                      <option key={g._id} value={g._id}>{g.groupName}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-frolic-outline btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn-frolic btn" onClick={handleDeclare} disabled={saving}>
                  {saving ? "Saving..." : "Declare Winner"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Winners;
