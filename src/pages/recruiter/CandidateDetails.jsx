import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_URL, getFriendlyApiError, isReadOnlyDemoUser } from '../../config';

export default function CandidateDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isReadOnlyDemo = isReadOnlyDemoUser();

  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [shortlistLoading, setShortlistLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState('');
  const [messagingLoading, setMessagingLoading] = useState(false);

  useEffect(() => {
    fetchCandidateDetail();
  }, [id]);

  const handleMessageCandidate = async () => {
    if (!candidate) return;
    const token = sessionStorage.getItem("access_token");
    if (!token) return;

    // Must be shortlisted first
    if (!candidate.is_shortlisted) {
      alert("Please shortlist this candidate before initiating a direct message.");
      return;
    }

    setMessagingLoading(true);
    try {
      const res = await fetch(`${API_URL}/conversations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          job_id: candidate.job_id,
          candidate_id: candidate.candidate_id,
        }),
      });

      if (res.ok) {
        const conv = await res.json();
        navigate(`/recruiter/messages?conv_id=${conv.id}`);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || "Unable to open conversation.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to connect to messaging service.");
    } finally {
      setMessagingLoading(false);
    }
  };

  const fetchCandidateDetail = async () => {
    const token = sessionStorage.getItem("access_token");
    if (!token) {
      setErrorMsg("Your session has expired. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/candidates/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || `Candidate record not found (HTTP ${response.status})`);
      }

      const data = await response.json();
      setCandidate(data);
    } catch (err) {
      console.error(err);
      setErrorMsg(getFriendlyApiError(err, "Failed to load candidate screening details."));
    } finally {
      setLoading(false);
    }
  };

  const handleShortlistToggle = async (targetStatus = 'Shortlisted') => {
    const token = sessionStorage.getItem("access_token");
    if (!token || !candidate) return;

    setShortlistLoading(true);
    setActionMsg('');

    try {
      const response = await fetch(`${API_URL}/jobs/${candidate.job_id}/shortlist/${candidate.candidate_id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: targetStatus }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || `Action failed (HTTP ${response.status})`);
      }

      const data = await response.json();
      setCandidate((prev) => ({
        ...prev,
        is_shortlisted: true,
        shortlist_id: data.id,
        shortlist_status: data.status,
      }));
      setActionMsg(`Status set to "${data.status}"`);
      setTimeout(() => setActionMsg(''), 3000);
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to update shortlist status.");
    } finally {
      setShortlistLoading(false);
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '—';
    }
  };

  if (loading) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop flex flex-col items-center justify-center min-h-[450px]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-on-surface-variant font-medium text-sm">Loading candidate profile...</p>
      </div>
    );
  }

  if (errorMsg || !candidate) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full pb-20">
        <button
          onClick={() => navigate('/recruiter/screening')}
          className="flex items-center gap-2 text-primary font-label-md text-sm hover:underline font-semibold mb-6"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Back to Candidate Screening
        </button>

        <div className="bg-surface-container-lowest border border-error/40 rounded-xl p-8 text-center shadow-sm">
          <span className="material-symbols-outlined text-error text-4xl mb-2">error</span>
          <h3 className="font-bold text-lg text-on-surface mb-2">Candidate Not Found</h3>
          <p className="text-on-surface-variant text-sm mb-6">{errorMsg || "Unable to retrieve candidate record."}</p>
          <button
            onClick={() => navigate('/recruiter/screening')}
            className="px-6 py-2.5 bg-primary text-white font-semibold rounded-lg text-sm hover:bg-primary/90 transition-colors"
          >
            Return to Candidate Screening
          </button>
        </div>
      </div>
    );
  }

  const initials = (candidate.candidate_name || 'Candidate')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const isStrong = candidate.match_score >= 70;

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full space-y-gutter pb-20">
      {/* Back and Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button
          onClick={() => navigate('/recruiter/screening')}
          className="flex items-center gap-2 text-primary font-label-md text-sm hover:underline font-semibold"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Back to Candidate Screening
        </button>

        {/* Shortlist Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {actionMsg && (
            <span className="text-xs text-green-700 bg-green-50 px-2.5 py-1 rounded-md border border-green-200 font-medium">
              {actionMsg}
            </span>
          )}
          {candidate.is_shortlisted ? (
            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-lg font-semibold text-xs bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">star</span>
                <span>{candidate.shortlist_status || 'Shortlisted'}</span>
              </span>
              <select
                value={candidate.shortlist_status || 'Shortlisted'}
                onChange={(e) => handleShortlistToggle(e.target.value)}
                disabled={shortlistLoading || isReadOnlyDemo}
                title={isReadOnlyDemo ? 'Read-only demo account' : 'Change shortlist status'}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-surface border border-outline-variant text-on-surface focus:ring-2 focus:ring-primary focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="Shortlisted">Shortlisted</option>
                <option value="Under Review">Under Review</option>
                <option value="Interview Ready">Interview Ready</option>
                <option value="Rejected">Rejected</option>
              </select>

              <button
                onClick={handleMessageCandidate}
                disabled={messagingLoading || isReadOnlyDemo}
                title={isReadOnlyDemo ? 'Messaging disabled in read-only demo mode' : 'Message Candidate'}
                className="px-3.5 py-1.5 rounded-lg font-semibold text-xs bg-primary text-white hover:bg-surface-tint transition-colors shadow-sm flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
                <span>{isReadOnlyDemo ? 'Message (Read-Only)' : messagingLoading ? 'Opening...' : 'Message Candidate'}</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleShortlistToggle('Shortlisted')}
              disabled={shortlistLoading || isReadOnlyDemo}
              title={isReadOnlyDemo ? 'Shortlisting disabled in read-only demo mode' : 'Shortlist Candidate'}
              className="px-4 py-2 rounded-lg font-semibold text-xs bg-primary text-white hover:bg-primary/90 transition-colors shadow-sm flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[16px]">star</span>
              <span>{isReadOnlyDemo ? 'Shortlist Disabled (Demo)' : shortlistLoading ? 'Shortlisting...' : 'Shortlist Candidate'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-gutter">
          {/* Candidate Profile Header Card */}
          <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm flex flex-col md:flex-row gap-6 items-start relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-primary"></div>
            <div className="w-16 h-16 rounded-full bg-primary/10 text-primary font-bold font-display text-xl flex items-center justify-center border-2 border-primary/20 shrink-0">
              {initials}
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="flex justify-between items-start flex-wrap gap-2 mb-2">
                <div>
                  <h2 className="font-headline-md text-xl font-bold text-on-surface mb-0.5">
                    {candidate.candidate_name}
                  </h2>
                  <p className="font-body-md text-sm text-primary font-medium">
                    {candidate.predicted_role || 'Candidate'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-on-surface-variant pt-2 border-t border-outline-variant/40">
                <div className="flex items-center gap-2 truncate">
                  <span className="material-symbols-outlined text-outline text-[16px]">email</span>
                  <span className="truncate">{candidate.candidate_email || '—'}</span>
                </div>
                <div className="flex items-center gap-2 truncate">
                  <span className="material-symbols-outlined text-outline text-[16px]">description</span>
                  <span className="truncate" title={candidate.filename}>{candidate.filename}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-outline text-[16px]">calendar_today</span>
                  <span>{formatDate(candidate.screened_at)}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Skills Analysis */}
          <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm">
            <h3 className="font-headline-md text-base font-bold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">psychology</span>
              Skills Analysis Against Job Requirements
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Matched */}
              <div className="bg-surface-container-low rounded-lg p-4 border border-outline-variant/30">
                <h4 className="font-label-md text-xs uppercase tracking-wider text-green-800 mb-3 flex items-center gap-2 font-semibold">
                  <span className="material-symbols-outlined text-green-600 text-[18px]">check_circle</span>
                  Matched Skills ({candidate.matched_skills?.length || 0})
                </h4>
                {candidate.matched_skills && candidate.matched_skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {candidate.matched_skills.map((s, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full bg-green-50 text-green-800 border border-green-200 font-label-sm text-xs font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-on-surface-variant italic">No required skills detected on resume.</p>
                )}
              </div>

              {/* Missing */}
              <div className="bg-surface-container-low rounded-lg p-4 border border-outline-variant/30">
                <h4 className="font-label-md text-xs uppercase tracking-wider text-red-800 mb-3 flex items-center gap-2 font-semibold">
                  <span className="material-symbols-outlined text-red-600 text-[18px]">cancel</span>
                  Missing Skills ({candidate.missing_skills?.length || 0})
                </h4>
                {candidate.missing_skills && candidate.missing_skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {candidate.missing_skills.map((s, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full bg-red-50 text-red-800 border border-red-200 font-label-sm text-xs font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-on-surface-variant italic">All required job skills were matched!</p>
                )}
              </div>
            </div>
          </section>

          {/* Extracted Resume Text (Actual Stored Data) */}
          <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm">
            <h3 className="font-headline-md text-base font-bold text-on-surface mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">article</span>
              Extracted Resume Text
            </h3>
            <p className="text-xs text-on-surface-variant mb-4">
              Below is the raw extracted text from {candidate.filename} stored in PostgreSQL.
            </p>
            <div className="bg-surface-container-low rounded-lg p-4 border border-outline-variant/30 max-h-96 overflow-y-auto">
              <pre className="font-mono text-xs text-on-surface whitespace-pre-wrap leading-relaxed">
                {candidate.resume_text || "No resume text content available."}
              </pre>
            </div>
          </section>
        </div>

        {/* Right Column: Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-gutter">
          {/* Match Score Dial */}
          <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm text-center">
            <h3 className="font-headline-md text-base font-bold text-on-surface mb-3">AI Hybrid Match Score</h3>
            <div className="relative w-36 h-36 mx-auto mb-3 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="44" fill="none" stroke="#e6eeff" strokeWidth="8"></circle>
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="#7800ce"
                  strokeWidth="8"
                  strokeDasharray="276"
                  strokeDashoffset={276 - (276 * (candidate.match_score || 0)) / 100}
                  strokeLinecap="round"
                ></circle>
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-display font-bold text-primary">{Math.round(candidate.match_score || 0)}%</span>
              </div>
            </div>
            <div
              className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-1 ${
                candidate.match_score >= 75
                  ? 'bg-green-100 text-green-800'
                  : candidate.match_score >= 50
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {candidate.match_label || (candidate.match_score >= 75 ? 'Strong Match' : candidate.match_score >= 50 ? 'Moderate Match' : 'Low Match')}
            </div>
            <p className="text-xs text-on-surface-variant mt-1">
              Evaluated against role: <span className="font-semibold">{candidate.job_title || 'Target Job'}</span>
            </p>

            {/* Score Breakdown Bars */}
            <div className="mt-4 pt-3 border-t border-outline-variant/30 text-left space-y-2 text-xs">
              <div>
                <div className="flex justify-between text-[11px] font-medium text-on-surface-variant mb-1">
                  <span>Required Skills (45%)</span>
                  <span className="font-bold text-on-surface">{Math.round(candidate.required_coverage || candidate.skill_coverage || 0)}%</span>
                </div>
                <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${Math.min(100, candidate.required_coverage || candidate.skill_coverage || 0)}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-medium text-on-surface-variant mb-1">
                  <span>Text Similarity TF-IDF (40%)</span>
                  <span className="font-bold text-on-surface">{Math.round(candidate.tfidf_score || 0)}%</span>
                </div>
                <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${Math.min(100, candidate.tfidf_score || 0)}%` }}
                  ></div>
                </div>
              </div>

              {candidate.preferred_coverage !== undefined && candidate.preferred_coverage !== null && (
                <div>
                  <div className="flex justify-between text-[11px] font-medium text-on-surface-variant mb-1">
                    <span>Preferred Skills (15%)</span>
                    <span className="font-bold text-on-surface">{Math.round(candidate.preferred_coverage || 0)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${Math.min(100, candidate.preferred_coverage || 0)}%` }}
                    ></div>
                  </div>
                </div>
              )}

              <p className="text-[10px] text-on-surface-variant/70 italic pt-1">
                Scoring algorithm: {candidate.scoring_version || 'v2_hybrid'}
              </p>
            </div>
          </section>

          {/* Screening Metadata */}
          <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm space-y-3 text-xs">
            <h3 className="font-headline-md text-base font-bold text-on-surface mb-2 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-primary text-[18px]">info</span>
              Evaluation Metrics
            </h3>
            <div className="flex justify-between py-1 border-b border-outline-variant/30">
              <span className="text-on-surface-variant">Job Title</span>
              <span className="font-semibold text-on-surface">{candidate.job_title || '—'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-outline-variant/30">
              <span className="text-on-surface-variant">Predicted Role</span>
              <span className="font-semibold text-primary">{candidate.predicted_role || '—'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-outline-variant/30">
              <span className="text-on-surface-variant">Required Coverage</span>
              <span className="font-semibold text-on-surface">{candidate.required_coverage || candidate.skill_coverage || 0}%</span>
            </div>
            <div className="flex justify-between py-1 border-b border-outline-variant/30">
              <span className="text-on-surface-variant">TF-IDF Similarity</span>
              <span className="font-semibold text-on-surface">{candidate.tfidf_score || 0}%</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-on-surface-variant">Screening Timestamp</span>
              <span className="font-medium text-on-surface">{formatDate(candidate.screened_at)}</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
