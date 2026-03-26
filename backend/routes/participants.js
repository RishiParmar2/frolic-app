// routes/participants.js - CRUD for participants

const express = require("express");
const router = express.Router();
const Participant = require("../models/Participant");
const Group = require("../models/Group");
const Event = require("../models/Event");
const { authMiddleware } = require("../middleware/auth");

// GET /api/participants/group/:groupId - All participants in a group
router.get("/group/:groupId", authMiddleware, async (req, res) => {
  try {
    const participants = await Participant.find({
      groupID: req.params.groupId,
    });
    res.json(participants);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/participants - Add participant to a group
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { groupID } = req.body;

    // Find the group and its event
    const group = await Group.findById(groupID);
    if (!group) return res.status(404).json({ message: "Group not found" });

    const event = await Event.findById(group.eventID);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // Count how many participants already in this group
    const count = await Participant.countDocuments({ groupID });

    // Check max participants limit
    if (count >= event.groupMaxParticipants) {
      return res
        .status(400)
        .json({ message: "Maximum participants reached for this group" });
    }

    // Only one leader allowed per group
    if (req.body.isGroupLeader) {
      const existingLeader = await Participant.findOne({
        groupID,
        isGroupLeader: true,
      });
      if (existingLeader) {
        return res
          .status(400)
          .json({ message: "Group already has a leader" });
      }
    }

    const participant = new Participant({
      ...req.body,
      modifiedBy: req.user.id,
    });

    await participant.save();
    res.status(201).json(participant);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PATCH /api/participants/:id - Update participant
router.patch("/:id", authMiddleware, async (req, res) => {
  try {
    const updated = await Participant.findByIdAndUpdate(
      req.params.id,
      { ...req.body, modifiedAt: Date.now(), modifiedBy: req.user.id },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/participants/:id - Remove participant
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Participant.findByIdAndDelete(req.params.id);
    res.json({ message: "Participant removed" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
