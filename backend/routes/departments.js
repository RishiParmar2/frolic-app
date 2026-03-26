// routes/departments.js - CRUD for departments

const express = require("express");
const router = express.Router();
const Department = require("../models/Department");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");

// GET /api/departments - Get all departments (public)
router.get("/", async (req, res) => {
  try {
    const departments = await Department.find()
      .populate("instituteID", "instituteName")
      .populate("departmentCoOrdinatorID", "userName emailAddress");
    res.json(departments);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/institutes/:id/departments - Departments under one institute (public)
router.get("/institute/:instituteId", async (req, res) => {
  try {
    const departments = await Department.find({
      instituteID: req.params.instituteId,
    }).populate("departmentCoOrdinatorID", "userName emailAddress");
    res.json(departments);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/departments/:id - Get one department (public)
router.get("/:id", async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id).populate(
      "instituteID",
      "instituteName"
    );
    if (!dept) return res.status(404).json({ message: "Department not found" });
    res.json(dept);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/departments - Create department (admin only)
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const dept = new Department({ ...req.body, modifiedBy: req.user.id });
    await dept.save();
    res.status(201).json(dept);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PATCH /api/departments/:id - Update department (admin only)
router.patch("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const updated = await Department.findByIdAndUpdate(
      req.params.id,
      { ...req.body, modifiedAt: Date.now(), modifiedBy: req.user.id },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/departments/:id - Delete department (admin only)
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: "Department deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
