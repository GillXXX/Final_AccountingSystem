// src/components/ProtectedRoute.js
import React from "react";
import { Navigate } from "react-router-dom";

// Props: children = the component you want to protect
export default function ProtectedRoute({ children }) {
  // Check if user is logged in (for demo, check localStorage)
  const user = JSON.parse(localStorage.getItem("user")); 

  if (!user) {
    // Not logged in, redirect to login
    return <Navigate to="/" replace />;
  }

  // Logged in, render children components
  return <>{children}</>;
}
