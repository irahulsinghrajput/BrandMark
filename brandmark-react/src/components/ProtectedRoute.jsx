import React from 'react';
import { Navigate } from 'react-router-dom';

export const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('studentToken');
  const enrolledCourse = localStorage.getItem('enrolledCourse');

  // Only saves a signed-out visitor a wasted step. The server decides who gets the lessons.
  if (token && enrolledCourse) {
    return children;
  }

  // Redirect unauthorized users to student login
  return <Navigate to="/student-login" replace />;
};
