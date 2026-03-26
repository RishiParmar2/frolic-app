// models/Event.js - Defines how event data is stored in MongoDB

const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  eventName: {
    type: String,
    required: true,
    trim: true,
  },
  eventTagline: {
    type: String,
    default: "",
  },
  eventImage: {
    type: String,
    default: "",
  },
  eventDescription: {
    type: String,
    default: "",
  },
  groupMinParticipants: {
    type: Number,
    required: true,
    default: 1,
  },
  groupMaxParticipants: {
    type: Number,
    required: true,
    default: 5,
  },
  eventFees: {
    type: Number,
    default: 0,
  },
  eventFirstPrice: {
    type: String,
    default: "",
  },
  eventSecondPrice: {
    type: String,
    default: "",
  },
  eventThirdPrice: {
    type: String,
    default: "",
  },
  // Which department this event belongs to
  departmentID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department",
    required: true,
  },
  // The coordinator managing this event
  eventCoOrdinatorID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  // Student coordinator contact info
  eventMainStudentCoOrdinatorName: {
    type: String,
    default: "",
  },
  eventMainStudentCoOrdinatorPhone: {
    type: String,
    default: "",
  },
  eventMainStudentCoOrdinatorEmail: {
    type: String,
    default: "",
  },
  eventLocation: {
    type: String,
    default: "",
  },
  maxGroupsAllowed: {
    type: Number,
    default: 20,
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

module.exports = mongoose.model("Event", eventSchema);
