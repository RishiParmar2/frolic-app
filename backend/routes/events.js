// routes/events.js - CRUD for events

const express = require("express");
const router = express.Router();
const Event = require("../models/Event");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");

// GET /api/events - Get all events (public)
router.get("/", async (req, res) => {
  try {
    // Support search by name using query param ?q=name
    let filter = {};
    if (req.query.q) {
      filter.eventName = { $regex: req.query.q, $options: "i" };
    }

    const events = await Event.find(filter)
      .populate("departmentID", "departmentName")
      .populate("eventCoOrdinatorID", "userName emailAddress");
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/events/:id - Get one event (public)
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("departmentID", "departmentName")
      .populate("eventCoOrdinatorID", "userName emailAddress");
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/events/department/:deptId - Events under a department (public)
router.get("/department/:deptId", async (req, res) => {
  try {
    const events = await Event.find({ departmentID: req.params.deptId });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/events - Create event (admin only)
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    // Validation: min participants must be less than max
    if (req.body.groupMinParticipants > req.body.groupMaxParticipants) {
      return res
        .status(400)
        .json({ message: "Min participants cannot exceed max participants" });
    }

    console.log("BODY:", req.body);
    console.log("USER:", req.user);

    const event = new Event({ ...req.body, modifiedBy: req.user.id });
    await event.save();
    res.status(201).json(event);
  } catch (err) {
    console.log("ERROR FULL:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PATCH /api/events/:id - Update event (admin only)
router.patch("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const updated = await Event.findByIdAndUpdate(
      req.params.id,
      { ...req.body, modifiedAt: Date.now(), modifiedBy: req.user.id },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/events/:id - Delete event (admin only)
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: "Event deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
