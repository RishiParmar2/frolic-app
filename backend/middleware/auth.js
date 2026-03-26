// middleware/auth.js - Checks if user is logged in using JWT token

const jwt = require("jsonwebtoken");

// This function runs before protected routes
function authMiddleware(req, res, next) {
  // Get the token from request header
  const token = req.header("Authorization");

  // If no token, deny access
  if (!token) {
    return res.status(401).json({ message: "No token, access denied" });
  }

  try {
    // Remove "Bearer " prefix if present
    const cleanToken = token.startsWith("Bearer ") ? token.slice(7) : token;

    // Verify the token and get user info
    const decoded = jwt.verify(cleanToken, process.env.JWT_SECRET);

    // Save user info so routes can use it
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Token is not valid" });
  }
}

// Check if user is admin
function adminMiddleware(req, res, next) {
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

module.exports = { authMiddleware, adminMiddleware };
