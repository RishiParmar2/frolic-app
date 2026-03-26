// models/Group.js - Defines how group data is stored in MongoDB

const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema({
  groupName: {
    type: String,
    required: true,
    trim: true,
  },
  // Which event this group is registered for
  eventID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: true,
  },
  // Created by which user
  createdByUserID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  isPaymentDone: {
    type: Boolean,
    default: false,
  },
  isPresent: {
    type: Boolean,
    default: false,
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

module.exports = mongoose.model("Group", groupSchema);
