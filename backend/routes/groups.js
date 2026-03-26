// routes/groups.js - CRUD for groups

const express = require("express");
const router = express.Router();
const Group = require("../models/Group");
const Event = require("../models/Event");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");

// GET /api/groups/event/:eventId - All groups for an event
router.get("/event/:eventId", authMiddleware, async (req, res) => {
  try {
    const groups = await Group.find({ eventID: req.params.eventId }).populate(
      "createdByUserID",
      "userName"
    );
    res.json(groups);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/groups/:id - Get one group
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id).populate(
      "eventID",
      "eventName"
    );
    if (!group) return res.status(404).json({ message: "Group not found" });
    res.json(group);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/groups - Create a group for an event (logged in user)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { groupName, eventID } = req.body;

    // Check if max groups limit reached for this event
    const event = await Event.findById(eventID);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const groupCount = await Group.countDocuments({ eventID });
    if (groupCount >= event.maxGroupsAllowed) {
      return res
        .status(400)
        .json({ message: "Maximum group limit reached for this event" });
    }

    const group = new Group({
      groupName,
      eventID,
      createdByUserID: req.user.id,
      modifiedBy: req.user.id,
    });

    await group.save();
    res.status(201).json(group);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PATCH /api/groups/:id - Update group (admin, coordinator, or owner)
router.patch("/:id", authMiddleware, async (req, res) => {
  try {
    const updated = await Group.findByIdAndUpdate(
      req.params.id,
      { ...req.body, modifiedAt: Date.now(), modifiedBy: req.user.id },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/groups/:id - Delete group (admin or owner)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Group.findByIdAndDelete(req.params.id);
    res.json({ message: "Group deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
