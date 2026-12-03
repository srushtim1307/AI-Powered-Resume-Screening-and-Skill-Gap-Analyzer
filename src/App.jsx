import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import SignUpPage from './pages/public/SignUpPage';

// Applicant Layout & Pages
import ApplicantLayout from './components/layout/ApplicantLayout';
import ApplicantDashboard from './pages/applicant/ApplicantDashboard';
import ResumeUpload from './pages/applicant/ResumeUpload';
import AnalysisResults from './pages/applicant/AnalysisResults';
import AnalysisHistory from './pages/applicant/AnalysisHistory';
import SkillGaps from './pages/applicant/SkillGaps';
import Recommendations from './pages/applicant/Recommendations';
import JobMatching from './pages/applicant/JobMatching';
import ApplicationStatus from './pages/applicant/ApplicationStatus';
import ApplicantMessages from './pages/applicant/Messages';

// Recruiter Layout & Pages
import RecruiterLayout from './components/layout/RecruiterLayout';
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import JobPostings from './pages/recruiter/JobPostings';
import CreateJob from './pages/recruiter/CreateJob';
import CandidateScreening from './pages/recruiter/CandidateScreening';
import CandidateDetails from './pages/recruiter/CandidateDetails';
import ShortlistedCandidates from './pages/recruiter/ShortlistedCandidates';
import RecruiterMessages from './pages/recruiter/Messages';
import RecruiterProfile from './pages/recruiter/RecruiterProfile';
import ProtectedRoute from './components/ProtectedRoute';




export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />

        {/* Applicant Protected Routes */}
        <Route element={<ProtectedRoute allowedRole="applicant" />}>
          <Route path="/applicant" element={<ApplicantLayout />}>
            <Route index element={<Navigate to="/applicant/dashboard" replace />} />
            <Route path="dashboard" element={<ApplicantDashboard />} />
            <Route path="analysis" element={<ResumeUpload />} />
            <Route path="analysis/results" element={<AnalysisResults />} />
            <Route path="analysis/history" element={<AnalysisHistory />} />
            <Route path="history" element={<AnalysisHistory />} />
            <Route path="skill-gaps" element={<SkillGaps />} />
            <Route path="recommendations" element={<Recommendations />} />
            <Route path="job-matching" element={<JobMatching />} />
            <Route path="applications" element={<ApplicationStatus />} />
            <Route path="messages" element={<ApplicantMessages />} />
          </Route>
        </Route>

        {/* Recruiter Protected Routes */}
        <Route element={<ProtectedRoute allowedRole="recruiter" />}>
          <Route path="/recruiter" element={<RecruiterLayout />}>
            <Route index element={<Navigate to="/recruiter/dashboard" replace />} />
            <Route path="dashboard" element={<RecruiterDashboard />} />
            <Route path="jobs" element={<JobPostings />} />
            <Route path="jobs/new" element={<CreateJob />} />
            <Route path="screening" element={<CandidateScreening />} />
            <Route path="candidates/:id" element={<CandidateDetails />} />
            <Route path="candidates" element={<CandidateScreening />} />
            <Route path="shortlisted" element={<ShortlistedCandidates />} />
            <Route path="messages" element={<RecruiterMessages />} />
            <Route path="profile" element={<RecruiterProfile />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
