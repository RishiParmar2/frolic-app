// routes/winners.js - CRUD for event winners

const express = require("express");
const router = express.Router();
const Winner = require("../models/Winner");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");

// GET /api/winners/event/:eventId - Get winners for an event (public)
router.get("/event/:eventId", async (req, res) => {
  try {
    const winners = await Winner.find({ eventID: req.params.eventId })
      .populate("groupID", "groupName")
      .populate("eventID", "eventName eventFirstPrice eventSecondPrice eventThirdPrice")
      .sort({ sequence: 1 });
    res.json(winners);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/winners - Declare a winner (admin only)
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { eventID, groupID, sequence } = req.body;

    // Check if this position already has a winner for this event
    const existing = await Winner.findOne({ eventID, sequence });
    if (existing) {
      return res.status(400).json({
        message: `Position ${sequence} already has a winner for this event`,
      });
    }

    const winner = new Winner({
      eventID,
      groupID,
      sequence,
      modifiedBy: req.user.id,
    });

    await winner.save();
    res.status(201).json(winner);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PATCH /api/winners/:id - Update winner (admin only)
router.patch("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const updated = await Winner.findByIdAndUpdate(
      req.params.id,
      { ...req.body, modifiedAt: Date.now(), modifiedBy: req.user.id },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/winners/:id - Delete winner record (admin only)
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Winner.findByIdAndDelete(req.params.id);
    res.json({ message: "Winner record deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
