const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());

app.use(express.json());

console.log(process.env.MONGO_URI)
mongoose
  .connect("mongodb://127.0.0.1:27017/frolic_database")
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.log("MongoDB connection error:", err));

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const instituteRoutes = require("./routes/institutes");
const departmentRoutes = require("./routes/departments");
const eventRoutes = require("./routes/events");
const groupRoutes = require("./routes/groups");
const participantRoutes = require("./routes/participants");
const winnerRoutes = require("./routes/winners");

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/institutes", instituteRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/participants", participantRoutes);
app.use("/api/winners", winnerRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Frolic Event Management API is running!" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
