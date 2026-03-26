// models/Participant.js - Defines how participant data is stored in MongoDB

const mongoose = require("mongoose");

const participantSchema = new mongoose.Schema({
  participantName: {
    type: String,
    required: true,
    trim: true,
  },
  participantEnrollmentNumber: {
    type: String,
    default: "",
  },
  participantInstituteName: {
    type: String,
    default: "",
  },
  participantCity: {
    type: String,
    default: "",
  },
  participantMobile: {
    type: String,
    default: "",
  },
  participantEmail: {
    type: String,
    default: "",
  },
  // Is this person the leader of the group?
  isGroupLeader: {
    type: Boolean,
    default: false,
  },
  // Which group this participant belongs to
  groupID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Group",
    required: true,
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

module.exports = mongoose.model("Participant", participantSchema);
