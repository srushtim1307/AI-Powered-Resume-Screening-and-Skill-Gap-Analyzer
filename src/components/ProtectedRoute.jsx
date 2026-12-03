
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute({ allowedRole }) {
  const token = sessionStorage.getItem('access_token');

  let user = null;

  try {
    user = JSON.parse(sessionStorage.getItem('resumeai_user') || 'null');
  } catch {
    user = null;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === 'recruiter' ? '/recruiter/dashboard' : '/applicant/dashboard'}
        replace
      />
    );
  }

  return <Outlet />;
}
