// models/Institute.js - Defines how institute data is stored in MongoDB

const mongoose = require("mongoose");

const instituteSchema = new mongoose.Schema({
  instituteName: {
    type: String,
    required: true,
    trim: true,
  },
  instituteImage: {
    type: String,
    default: "",
  },
  instituteDescription: {
    type: String,
    default: "",
  },
  // This stores the UserID of the coordinator
  instituteCoOrdinatorID: {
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

module.exports = mongoose.model("Institute", instituteSchema);
