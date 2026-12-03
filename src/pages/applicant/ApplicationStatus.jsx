import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL, getFriendlyApiError } from '../../config';

export default function ApplicationStatus() {
  const [shortlists, setShortlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    const token = sessionStorage.getItem("access_token");
    if (!token) {
      setError("SESSION_EXPIRED");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/applicant/shortlists`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setError("SESSION_EXPIRED");
        return;
      }
      if (!res.ok) {
        throw new Error("Failed to load application status records");
      }
      const data = await res.json();
      setShortlists(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(getFriendlyApiError(err, "Failed to load recruitment records"));
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "Interview Ready":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "Under Review":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "Rejected":
        return "bg-rose-100 text-rose-800 border-rose-300";
      case "Shortlisted":
      default:
        return "bg-primary text-white border-primary";
    }
  };

  if (loading) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full flex flex-col items-center justify-center min-h-[400px]">
        <div className="relative w-12 h-12 mb-4">
          <div className="absolute inset-0 rounded-full border-4 border-surface-container-highest"></div>
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        </div>
        <p className="font-body-md text-on-surface-variant font-medium">Loading application status...</p>
      </div>
    );
  }

  if (error === "SESSION_EXPIRED") {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full">
        <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-8 text-center max-w-lg mx-auto shadow-sm">
          <span className="material-symbols-outlined text-error text-3xl mb-2">lock</span>
          <h2 className="font-headline-md text-lg font-bold text-on-surface mb-2">Session Expired</h2>
          <p className="font-body-md text-sm text-on-surface-variant mb-4">Please log in again to view your applications.</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-primary text-white font-label-md py-2 px-5 rounded-lg hover:bg-surface-tint"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full flex flex-col gap-lg">
      {/* Header */}
      <section className="bg-gradient-to-r from-primary-fixed to-surface-container-low rounded-2xl p-6 sm:p-8 border border-outline-variant/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-primary text-2xl">work_history</span>
            <h1 className="font-headline-md text-2xl font-bold text-on-surface">My Applications &amp; Recruitment Status</h1>
          </div>
          <p className="font-body-md text-sm text-on-surface-variant max-w-2xl">
            Track roles where recruiters have screened and shortlisted your profile, view hiring stage updates, and contact recruiters directly.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchApplications}
            className="bg-surface-container-lowest text-on-surface border border-outline-variant/60 font-label-md text-xs font-semibold py-2 px-4 rounded-lg hover:bg-surface-container-low transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">refresh</span>
            Refresh Status
          </button>
          <button
            onClick={() => navigate('/applicant/messages')}
            className="bg-primary text-white font-label-md text-xs font-semibold py-2 px-4 rounded-lg hover:bg-surface-tint transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">chat</span>
            View Messages
          </button>
        </div>
      </section>

      {/* Main List */}
      {shortlists.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary-container/20 text-primary flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-3xl">inbox</span>
          </div>
          <h2 className="font-headline-md text-lg font-bold text-on-surface mb-2">No Active Shortlists Yet</h2>
          <p className="font-body-md text-sm text-on-surface-variant max-w-md mx-auto mb-6">
            When recruiters review your uploaded resumes and shortlist you for opportunities, your active hiring statuses and recruiter communications will appear here.
          </p>
          <button
            onClick={() => navigate('/applicant/job-matching')}
            className="bg-primary text-white font-label-md text-sm font-semibold py-2.5 px-6 rounded-lg hover:bg-surface-tint transition-colors shadow-sm inline-flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">handshake</span>
            Match Resumes with Job Descriptions
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {shortlists.map((app) => (
            <div
              key={app.id}
              className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant/30 pb-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-headline-md text-lg font-bold text-on-surface">
                      {app.job_title}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border shadow-sm ${getStatusBadgeStyle(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-on-surface-variant font-medium">
                    <span className="text-primary font-semibold">{app.company_name}</span>
                    {app.department && <span>• {app.department}</span>}
                    {app.location && <span>• {app.location}</span>}
                    {app.employment_type && <span>• {app.employment_type}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-auto">
                  {app.match_score !== null && (
                    <div className="text-right">
                      <div className="text-xs text-on-surface-variant font-medium">Match Score</div>
                      <div className="text-base font-bold text-primary">{Math.round(app.match_score)}%</div>
                    </div>
                  )}
                  <button
                    onClick={() => navigate('/applicant/messages')}
                    className="bg-primary text-white font-label-md text-xs font-semibold py-2 px-4 rounded-lg hover:bg-surface-tint transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]">chat</span>
                    Message Recruiter
                  </button>
                </div>
              </div>

              {/* Recruiter Details & Contact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-surface-container-low/60 rounded-xl p-4 border border-outline-variant/30 text-xs">
                <div>
                  <h4 className="font-semibold text-on-surface mb-1 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[18px]">person</span>
                    Hiring Contact
                  </h4>
                  <p className="text-on-surface font-medium">
                    {app.recruiter_name} {app.recruiter_job_title ? `(${app.recruiter_job_title})` : ''}
                  </p>
                  <p className="text-on-surface-variant mt-0.5">
                    Organization: <strong>{app.company_name}</strong>
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-on-surface mb-1 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[18px]">contact_mail</span>
                    Direct Recruiter Contact Options
                  </h4>
                  {app.recruiter_email || app.recruiter_phone ? (
                    <div className="flex flex-col gap-1 text-on-surface-variant">
                      {app.recruiter_email && (
                        <div className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[16px] text-on-surface-variant">mail</span>
                          <span>{app.recruiter_email}</span>
                        </div>
                      )}
                      {app.recruiter_phone && (
                        <div className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[16px] text-on-surface-variant">call</span>
                          <span>{app.recruiter_phone}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-on-surface-variant/80 italic">
                      Direct phone/email visibility is restricted by the recruiter; use in-app messaging to communicate.
                    </p>
                  )}
                </div>
              </div>

              {/* Matched skills chips */}
              {app.matched_skills && app.matched_skills.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-xs font-semibold text-on-surface-variant mr-1">Matched Skills:</span>
                  {app.matched_skills.map((s, idx) => (
                    <span key={idx} className="bg-emerald-50 text-emerald-700 text-xs font-medium px-2.5 py-0.5 rounded-full border border-emerald-200">
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between text-[11px] text-on-surface-variant/80 pt-2 border-t border-outline-variant/20">
                <span>Shortlisted on: {new Date(app.added_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Active Recruitment Record
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
