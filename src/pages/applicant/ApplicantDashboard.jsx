import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL, getFriendlyApiError } from '../../config';

export default function ApplicantDashboard() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [shortlists, setShortlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchDashboardData() {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setError("SESSION_EXPIRED");
        setLoading(false);
        return;
      }

      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [resumesRes, analysesRes, shortlistsRes] = await Promise.all([
          fetch(`${API_URL}/resumes/my`, { method: "GET", headers }),
          fetch(`${API_URL}/analyses/my`, { method: "GET", headers }),
          fetch(`${API_URL}/applicant/shortlists`, { method: "GET", headers }),
        ]);

        if (resumesRes.status === 401 || analysesRes.status === 401) {
          setError("SESSION_EXPIRED");
          setLoading(false);
          return;
        }

        if (!resumesRes.ok) {
          throw new Error(`Failed to load resumes (status ${resumesRes.status})`);
        }

        const resumesData = await resumesRes.json();
        setResumes(Array.isArray(resumesData) ? resumesData : []);

        if (analysesRes.ok) {
          const analysesData = await analysesRes.json();
          setAnalyses(Array.isArray(analysesData) ? analysesData : []);
        }

        if (shortlistsRes && shortlistsRes.ok) {
          const shortlistsData = await shortlistsRes.json();
          setShortlists(Array.isArray(shortlistsData) ? shortlistsData : []);
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        setError(getFriendlyApiError(err, "Unable to connect to the server."));
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  }

  if (loading) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full flex flex-col items-center justify-center min-h-[450px]">
        <div className="relative w-12 h-12 mb-4">
          <div className="absolute inset-0 rounded-full border-4 border-surface-container-highest"></div>
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        </div>
        <p className="font-body-md text-on-surface-variant font-medium">Loading your dashboard...</p>
      </div>
    );
  }

  if (error === "SESSION_EXPIRED") {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full">
        <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-8 text-center max-w-lg mx-auto shadow-sm">
          <div className="w-12 h-12 rounded-full bg-error-container text-error flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-[24px]">lock</span>
          </div>
          <h2 className="font-headline-md text-headline-md font-bold text-on-surface mb-2">Session Expired</h2>
          <p className="font-body-md text-on-surface-variant mb-6">
            Your login session has expired or you are not signed in. Please sign in to view your dashboard.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="bg-primary text-white font-label-md text-label-md font-semibold py-2.5 px-6 rounded-lg hover:bg-surface-tint transition-colors shadow-sm"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full">
        <div className="bg-surface-container-lowest border border-error/20 rounded-xl p-6 text-center max-w-lg mx-auto shadow-sm">
          <span className="material-symbols-outlined text-error text-[36px] mb-2">error</span>
          <h3 className="font-headline-md text-lg font-bold text-on-surface mb-2">Unable to Load Resumes</h3>
          <p className="font-body-md text-sm text-on-surface-variant mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-primary text-white font-label-md text-sm font-semibold py-2 px-5 rounded-lg hover:bg-surface-tint transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const hasResumes = resumes.length > 0;
  const latestResume = hasResumes ? resumes[0] : null;

  // Derive job match metrics from latest analysis
  const latestAnalysis = analyses.length > 0 ? analyses[0] : null;
  const latestMatchScore = latestAnalysis?.match_score != null ? Math.round(latestAnalysis.match_score) : null;
  const latestMissingList = latestAnalysis?.result_json?.missing_skills || latestAnalysis?.missing_skills;
  const latestMatchedList = latestAnalysis?.result_json?.matched_skills || latestAnalysis?.matched_skills;
  const latestMissingCount = Array.isArray(latestMissingList) ? latestMissingList.length : null;
  const latestMatchedCount = Array.isArray(latestMatchedList) ? latestMatchedList.length : 0;

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full flex flex-col gap-lg">
      {/* Quick Action Area */}
      <section className="bg-gradient-to-r from-primary-fixed to-surface-container-low rounded-2xl p-8 border border-outline-variant/30 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex-1">
          <h2 className="font-headline-md text-headline-md font-bold text-on-surface mb-2">
            {hasResumes ? "Resume Analysis Dashboard" : "Welcome to ResumeAI"}
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
            {hasResumes
              ? "Your uploaded resumes and model predictions are saved. Match against job descriptions or analyze a new resume."
              : "Upload your resume to get automated role classification, evaluate qualifications, and match with job postings."}
          </p>
        </div>
        <div className="flex gap-4 shrink-0 flex-wrap">
          <button
            onClick={() => navigate('/applicant/history')}
            className="bg-white border border-outline-variant text-on-surface font-label-md text-label-md font-medium py-3 px-6 rounded-lg hover:bg-surface-bright transition-colors shadow-sm"
          >
            View History ({resumes.length})
          </button>
          <button
            onClick={() => navigate('/applicant/analysis')}
            className="bg-primary text-white font-label-md text-label-md font-semibold py-3 px-6 rounded-lg hover:bg-surface-tint transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">upload_file</span>
            Analyze Resume
          </button>
        </div>
      </section>

      {/* Recruiter Shortlists & Opportunities Banner */}
      {shortlists.length > 0 && (
        <section className="bg-gradient-to-r from-primary-fixed to-surface-container-low border-2 border-primary/30 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-outline-variant/30">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center shadow-sm shrink-0">
                <span className="material-symbols-outlined text-[24px]">workspace_premium</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline-md text-lg font-bold text-on-surface">
                    🎉 Recruiter Shortlists &amp; Interview Status
                  </h3>
                  <span className="bg-primary text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                    {shortlists.length} Role{shortlists.length > 1 ? 's' : ''}
                  </span>
                </div>
                <p className="font-body-md text-xs text-on-surface-variant mt-0.5">
                  Great news! Hiring recruiters have reviewed your resume and shortlisted your profile for the following position(s).
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wider bg-white px-3 py-1.5 rounded-full border border-primary/30 shadow-sm self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              Active Shortlist
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shortlists.map((sl) => (
              <div
                key={sl.id}
                className="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h4 className="font-headline-md text-base font-bold text-on-surface hover:text-primary transition-colors">
                        {sl.job_title}
                      </h4>
                      <p className="font-body-md text-xs text-on-surface-variant mt-0.5">
                        {sl.department ? `${sl.department} • ` : ''}{sl.location || 'Location flexible'}{sl.employment_type ? ` • ${sl.employment_type}` : ''}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 shadow-sm ${
                      sl.status === 'Interview Ready'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-primary text-white border border-primary'
                    }`}>
                      {sl.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-on-surface-variant pt-3 border-t border-outline-variant/30 mt-3">
                    <span className="flex items-center gap-1 font-medium text-on-surface">
                      <span className="material-symbols-outlined text-[16px] text-primary">person</span>
                      Hiring Recruiter: <strong className="text-on-surface">{sl.recruiter_name}</strong>
                    </span>
                    {sl.match_score !== null && sl.match_score !== undefined && (
                      <span className="flex items-center gap-1 font-semibold text-primary">
                        <span className="material-symbols-outlined text-[16px]">analytics</span>
                        Score: {sl.match_score}%
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-on-surface-variant">
                      <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                      {formatDate(sl.added_at)}
                    </span>
                  </div>

                  {sl.matched_skills && sl.matched_skills.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-outline-variant/20 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-on-surface-variant mr-1">Matched:</span>
                      {sl.matched_skills.slice(0, 5).map((s, idx) => (
                        <span key={idx} className="bg-emerald-50 text-emerald-700 text-[11px] font-medium px-2 py-0.5 rounded border border-emerald-200">
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Metric Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1: Resumes Uploaded */}
        <div
          onClick={() => navigate('/applicant/history')}
          className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.05)] hover:shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)] transition-all duration-300 flex flex-col gap-4 cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Resumes Uploaded</span>
            <div className="w-10 h-10 rounded-full bg-primary-fixed-dim flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[20px]">description</span>
            </div>
          </div>
          <div className="flex items-end gap-2">
            <span className="font-display text-display font-bold text-on-surface">{resumes.length}</span>
            <span className="font-body-md text-body-md text-on-surface-variant pb-2">saved</span>
          </div>
        </div>

        {/* Metric 2: Primary Predicted Role */}
        <div
          onClick={() => navigate(hasResumes ? '/applicant/analysis/results' : '/applicant/analysis')}
          className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.05)] hover:shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)] transition-all duration-300 flex flex-col gap-4 cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Predicted Role</span>
            <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center text-secondary group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[20px]">psychology</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-headline-sm text-[20px] font-bold text-on-surface leading-tight line-clamp-1">
              {latestResume?.predicted_role || "—"}
            </span>
            <span className="font-body-sm text-xs text-on-surface-variant mt-1">
              {latestResume ? `From ${latestResume.filename}` : "No resume analyzed"}
            </span>
          </div>
        </div>

        {/* Metric 3: Job Match */}
        <div
          onClick={() => navigate('/applicant/job-matching')}
          className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.05)] hover:shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)] transition-all duration-300 flex flex-col gap-4 cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Job Match</span>
            <div className="w-10 h-10 rounded-full bg-tertiary-fixed-dim flex items-center justify-center text-tertiary group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[20px]">work_outline</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-display text-display font-bold text-on-surface">
              {latestMatchScore !== null ? `${latestMatchScore}%` : '—'}
            </span>
            <span className="font-body-sm text-xs text-on-surface-variant">
              {latestMatchScore !== null
                ? `${latestAnalysis.target_role || 'Latest match'}`
                : 'Run Job Matching to calculate'}
            </span>
          </div>
        </div>

        {/* Metric 4: Skill Gaps */}
        <div
          onClick={() => navigate('/applicant/skill-gaps')}
          className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.05)] hover:shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)] transition-all duration-300 flex flex-col gap-4 cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Skill Gaps</span>
            <div className="w-10 h-10 rounded-full bg-error-container flex items-center justify-center text-error group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[20px]">warning</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-display text-display font-bold text-on-surface">
              {latestMissingCount !== null ? `${latestMissingCount} Gaps` : '—'}
            </span>
            <span className="font-body-sm text-xs text-on-surface-variant">
              {latestMissingCount !== null ? `${latestMatchedCount} skills matched` : 'Compare against target job'}
            </span>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      {!hasResumes ? (
        /* Empty State for New Users */
        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-12 text-center flex flex-col items-center justify-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary-fixed-dim text-primary flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[32px]">upload_file</span>
          </div>
          <h3 className="font-headline-md text-xl font-bold text-on-surface mb-2">No Resumes Uploaded Yet</h3>
          <p className="font-body-md text-on-surface-variant max-w-md mb-6 text-sm">
            Upload your resume in PDF or DOCX format. Our machine learning model will analyze your profile and predict your target job role.
          </p>
          <button
            onClick={() => navigate('/applicant/analysis')}
            className="bg-primary text-white font-label-md text-label-md font-semibold py-3 px-6 rounded-lg hover:bg-surface-tint transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            Upload Your First Resume
          </button>
        </div>
      ) : (
        /* Two Column Layout for Users with Resumes */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Latest Resume Information */}
          <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-4">
              <div>
                <h3 className="font-headline-md text-[18px] font-bold text-on-surface">Latest Resume Evaluation</h3>
                <p className="font-label-sm text-label-sm text-on-surface-variant">
                  {latestResume.predicted_role} • Uploaded {formatDate(latestResume.uploaded_at)}
                </p>
              </div>
              <button
                onClick={() => navigate('/applicant/history')}
                className="text-primary font-label-md text-label-md hover:underline flex items-center gap-1 font-semibold"
              >
                All Resumes ({resumes.length}) <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>

            {/* 3 Real Metadata Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1">
                <span className="font-label-sm text-[12px] text-on-surface-variant uppercase font-medium">Predicted Role</span>
                <span className="text-xl font-bold text-primary truncate" title={latestResume.predicted_role}>
                  {latestResume.predicted_role}
                </span>
                <span className="font-label-sm text-[12px] text-on-surface-variant">ML Model Output</span>
              </div>
              <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1">
                <span className="font-label-sm text-[12px] text-on-surface-variant uppercase font-medium">Filename</span>
                <span className="text-xl font-bold text-on-surface truncate" title={latestResume.filename}>
                  {latestResume.filename}
                </span>
                <span className="font-label-sm text-[12px] text-on-surface-variant">Active resume</span>
              </div>
              <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1">
                <span className="font-label-sm text-[12px] text-on-surface-variant uppercase font-medium">Uploaded Date</span>
                <span className="text-xl font-bold text-on-surface">
                  {formatDate(latestResume.uploaded_at)}
                </span>
                <span className="font-label-sm text-[12px] text-on-surface-variant">Saved to profile</span>
              </div>
            </div>

            {/* Next Step Action Banner */}
            <div className="border border-outline-variant/30 rounded-lg p-5 bg-surface-container-low flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-fixed-dim text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">target</span>
                </div>
                <div>
                  <h4 className="font-label-md text-label-md font-bold text-on-surface">
                    Ready for Job Matching
                  </h4>
                  <p className="font-body-md text-[13px] text-on-surface-variant">
                    Compare <span className="font-semibold text-on-surface">{latestResume.filename}</span> against any job description to compute your match percentage and find skill gaps.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate('/applicant/job-matching')}
                className="shrink-0 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-surface-tint transition-colors shadow-sm flex items-center gap-1.5"
              >
                <span>Match Job</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </div>
          </div>

          {/* Right Column: Role Fit & Quick Links */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm flex flex-col gap-4">
              <h3 className="font-headline-md text-[18px] font-bold text-on-surface">Role Classification</h3>
              <div className="space-y-3">
                <div className="bg-surface-container-low p-4 rounded-lg border border-outline-variant/30">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-label-md text-sm font-bold text-on-surface">{latestResume.predicted_role}</span>
                    <span className="inline-block px-2 py-0.5 bg-green-100 text-green-800 rounded-full text-xs font-semibold">Active</span>
                  </div>
                  <p className="text-xs text-on-surface-variant">
                    Classified by ResumeAI NLP & ML role classifier
                  </p>
                </div>

                <div className="p-3.5 bg-surface-container-lowest border border-dashed border-outline-variant/60 rounded-lg text-xs text-on-surface-variant">
                  <span className="font-semibold text-on-surface block mb-1">Looking for a specific role?</span>
                  Paste any job description in Job Matching to evaluate your fit and uncover skill gaps.
                </div>
              </div>

              <Link
                to="/applicant/job-matching"
                className="w-full py-2.5 bg-surface-container-low text-primary rounded-lg font-label-md text-label-md font-semibold hover:bg-primary hover:text-white transition-colors flex items-center justify-center gap-2 mt-2"
              >
                <span className="material-symbols-outlined text-[18px]">work_outline</span>
                Open Job Matching
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
