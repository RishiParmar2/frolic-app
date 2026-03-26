// src/App.js - Main app with all routes defined

import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "./styles/global.css";

// Import all pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Institutes from "./pages/Institutes";
import Departments from "./pages/Departments";
import Events from "./pages/Events";
import EventDetail from "./pages/EventDetail";
import Groups from "./pages/Groups";
import Participants from "./pages/Participants";
import Winners from "./pages/Winners";
import Users from "./pages/Users";

// Import shared Navbar
import Navbar from "./components/Navbar";

// Helper: check if user is logged in
function isLoggedIn() {
  return !!localStorage.getItem("token");
}

// Protected route - redirects to login if not logged in
function PrivateRoute({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes - no navbar */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes - with navbar */}
        <Route
          path="/*"
          element={
            <PrivateRoute>
              <Navbar />
              <div className="container-fluid px-4" style={{ maxWidth: "1200px", margin: "0 auto" }}>
                <Routes>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/institutes" element={<Institutes />} />
                  <Route path="/departments" element={<Departments />} />
                  <Route path="/events" element={<Events />} />
                  <Route path="/events/:id" element={<EventDetail />} />
                  <Route path="/groups" element={<Groups />} />
                  <Route path="/participants" element={<Participants />} />
                  <Route path="/winners" element={<Winners />} />
                  <Route path="/users" element={<Users />} />
                  {/* Default redirect */}
                  <Route path="/" element={<Navigate to="/dashboard" />} />
                </Routes>
              </div>
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
