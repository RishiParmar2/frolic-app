// models/Winner.js - Defines how winner data is stored in MongoDB

const mongoose = require("mongoose");

const winnerSchema = new mongoose.Schema({
  // Which event
  eventID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: true,
  },
  // Which group won
  groupID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Group",
    required: true,
  },
  // Position: 1 = first, 2 = second, 3 = third
  sequence: {
    type: Number,
    required: true,
    enum: [1, 2, 3],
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

module.exports = mongoose.model("Winner", winnerSchema);
