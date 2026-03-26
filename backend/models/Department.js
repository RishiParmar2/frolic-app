// models/Department.js - Defines how department data is stored in MongoDB

const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema({
  departmentName: {
    type: String,
    required: true,
    trim: true,
  },
  departmentImage: {
    type: String,
    default: "",
  },
  departmentDescription: {
    type: String,
    default: "",
  },
  // Which institute this department belongs to
  instituteID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Institute",
    required: true,
  },
  // The coordinator of this department
  departmentCoOrdinatorID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  modifiedAt: {
    type: Date,
    default: Date.now,
  },
  modifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
});

module.exports = mongoose.model("Department", departmentSchema);
