// routes/institutes.js - CRUD for institutes

const express = require("express");
const router = express.Router();
const Institute = require("../models/Institute");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");

// GET /api/institutes - Get all institutes (public)
router.get("/", async (req, res) => {
  try {
    const institutes = await Institute.find().populate(
      "instituteCoOrdinatorID",
      "userName emailAddress"
    );
    res.json(institutes);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/institutes/:id - Get one institute (public)
router.get("/:id", async (req, res) => {
  try {
    const institute = await Institute.findById(req.params.id).populate(
      "instituteCoOrdinatorID",
      "userName emailAddress"
    );
    if (!institute)
      return res.status(404).json({ message: "Institute not found" });
    res.json(institute);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/institutes - Create institute (admin only)
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const institute = new Institute({
      ...req.body,
      modifiedBy: req.user.id,
    });
    await institute.save();
    res.status(201).json(institute);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PATCH /api/institutes/:id - Update institute (admin only)
router.patch("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const updated = await Institute.findByIdAndUpdate(
      req.params.id,
      { ...req.body, modifiedAt: Date.now(), modifiedBy: req.user.id },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/institutes/:id - Delete institute (admin only)
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Institute.findByIdAndDelete(req.params.id);
    res.json({ message: "Institute deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
