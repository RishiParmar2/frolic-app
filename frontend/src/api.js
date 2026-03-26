// src/api.js - Axios setup with base URL and auto JWT header

import axios from "axios";

// All API calls go to the backend at port 5000
const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Before every request, attach the JWT token if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
