import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL, getFriendlyApiError } from '../../config';

export default function AnalysisHistory() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    async function fetchHistory() {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setError("SESSION_EXPIRED");
        setLoading(false);
        return;
      }

      try {
        const headers = { Authorization: `Bearer ${token}` };

        const [resumesRes, analysesRes] = await Promise.all([
          fetch(`${API_URL}/resumes/my`, { method: "GET", headers }),
          fetch(`${API_URL}/analyses/my`, { method: "GET", headers }),
        ]);

        if (resumesRes.status === 401 || analysesRes.status === 401) {
          setError("SESSION_EXPIRED");
          setLoading(false);
          return;
        }

        if (!resumesRes.ok || !analysesRes.ok) {
          throw new Error('Failed to load history records');
        }

        const resumesData = await resumesRes.json();
        const analysesData = await analysesRes.json();

        const resumeItems = Array.isArray(resumesData) ? resumesData : [];
        const analysisItems = Array.isArray(analysesData) ? analysesData : [];

        setResumes(resumeItems);
        setAnalyses(analysisItems);

        // Auto select first available item
        if (analysisItems.length > 0) {
          setSelectedId(`match-${analysisItems[0].id}`);
        } else if (resumeItems.length > 0) {
          setSelectedId(`resume-${resumeItems[0].id}`);
        }
      } catch (err) {
        console.error("History fetch error:", err);
        setError(getFriendlyApiError(err, "Unable to connect to server."));
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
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
        <p className="font-body-md text-on-surface-variant font-medium">Loading analysis history...</p>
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
            Please sign in again to view your analysis history.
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
          <h3 className="font-headline-md text-lg font-bold text-on-surface mb-2">Unable to Load History</h3>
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

  // Construct unified history list
  const matchItems = analyses.map((a) => ({
    id: `match-${a.id}`,
    rawId: a.id,
    type: 'Job Match',
    icon: 'handshake',
    filename: a.filename || 'Resume Document',
    targetRole: a.target_role || 'Target Role',
    matchScore: a.match_score !== null && a.match_score !== undefined ? `${a.match_score}%` : '—',
    scoreVal: a.match_score,
    date: a.created_at,
    status: 'Completed',
    jobDescription: a.job_description,
    matchedSkills: a.result_json?.matched_skills || [],
    missingSkills: a.result_json?.missing_skills || [],
  }));

  const uploadItems = resumes.map((r) => ({
    id: `resume-${r.id}`,
    rawId: r.id,
    type: 'Resume Analysis',
    icon: 'psychology',
    filename: r.filename,
    targetRole: r.predicted_role || 'Classified Role',
    matchScore: '—',
    scoreVal: null,
    date: r.uploaded_at,
    status: 'Saved',
    jobDescription: null,
  }));

  const allItems = [...matchItems, ...uploadItems].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  if (allItems.length === 0) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full space-y-6">
        <div>
          <h1 className="text-headline-lg font-headline-lg text-on-background mb-2">Analysis History</h1>
          <p className="text-body-md font-body-md text-on-surface-variant">View and manage your previous resume analyses and job match comparisons.</p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-12 text-center flex flex-col items-center justify-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary-fixed-dim text-primary flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[32px]">history</span>
          </div>
          <h3 className="font-headline-md text-xl font-bold text-on-surface mb-2">No History Available</h3>
          <p className="font-body-md text-on-surface-variant max-w-md mb-6 text-sm">
            You haven't uploaded resumes or compared jobs yet. Upload a resume to automatically predict your role and compare against job postings.
          </p>
          <button
            onClick={() => navigate('/applicant/analysis')}
            className="bg-primary text-white font-label-md text-label-md font-semibold py-3 px-6 rounded-lg hover:bg-surface-tint transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">upload_file</span>
            Upload Your First Resume
          </button>
        </div>
      </div>
    );
  }

  const filteredItems = allItems.filter((item) => {
    if (activeTab === 'Job Matching' && item.type !== 'Job Match') return false;
    if (activeTab === 'Resume Analysis' && item.type !== 'Resume Analysis') return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const role = (item.targetRole || '').toLowerCase();
      const fname = (item.filename || '').toLowerCase();
      return role.includes(q) || fname.includes(q);
    }
    return true;
  });

  const selectedItem = allItems.find((i) => i.id === selectedId) || allItems[0];

  // Compute average match score across real job match analyses
  const validScores = analyses.filter((a) => typeof a.match_score === 'number' && isFinite(a.match_score));
  const avgScore = validScores.length > 0
    ? Math.round(validScores.reduce((sum, a) => sum + a.match_score, 0) / validScores.length)
    : null;

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full flex-1 flex flex-col lg:flex-row gap-8 pb-16">
      {/* Left Column: Main History List */}
      <div className="flex-1 flex flex-col gap-8 max-w-[800px]">
        {/* Page Header */}
        <section>
          <h1 className="text-headline-lg font-headline-lg text-on-background mb-2">Analysis History</h1>
          <p className="text-body-md font-body-md text-on-surface-variant">View and manage your saved resume analyses and job match comparisons.</p>
        </section>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-[0px_1px_3px_rgba(0,0,0,0.05)]">
            <div className="flex items-center gap-3 mb-3 text-on-surface-variant">
              <span className="material-symbols-outlined text-[20px]">analytics</span>
              <span className="font-label-md text-label-md font-semibold">Total Records</span>
            </div>
            <div className="text-headline-lg font-headline-lg text-primary font-bold">{allItems.length}</div>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-[0px_1px_3px_rgba(0,0,0,0.05)]">
            <div className="flex items-center gap-3 mb-3 text-on-surface-variant">
              <span className="material-symbols-outlined text-[20px]">track_changes</span>
              <span className="font-label-md text-label-md font-semibold">Average Match</span>
            </div>
            <div className="text-headline-lg font-headline-lg text-primary font-bold">
              {avgScore !== null ? `${avgScore}%` : '—'}
            </div>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-[0px_1px_3px_rgba(0,0,0,0.05)]">
            <div className="flex items-center gap-3 mb-3 text-on-surface-variant">
              <span className="material-symbols-outlined text-[20px]">event</span>
              <span className="font-label-md text-label-md font-semibold">Latest Activity</span>
            </div>
            <div className="text-headline-md font-headline-md text-on-background font-bold">
              {formatDate(allItems[0]?.date)}
            </div>
          </div>
        </section>

        {/* Filter Bar */}
        <section className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-72">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">search</span>
            <input
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-10 pr-4 py-2 font-body-md text-body-md text-on-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-sm"
              placeholder="Search by role or file..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-hide">
            {['All', 'Job Matching', 'Resume Analysis'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-full font-label-sm text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeTab === tab
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-surface-container-low border border-outline-variant/60 text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            onClick={() => navigate('/applicant/job-matching')}
            className="w-full md:w-auto px-4 py-2 bg-primary text-white rounded-lg font-label-md text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-surface-tint transition-colors shadow-sm whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            New Match
          </button>
        </section>

        {/* History Table */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-[0px_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container border-b border-outline-variant text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Document</th>
                  <th className="px-5 py-3">Target / Predicted Role</th>
                  <th className="px-5 py-3">Match Score</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-sm">
                {filteredItems.map((item) => {
                  const isSelected = selectedId === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={`hover:bg-surface-container-low transition-colors cursor-pointer ${
                        isSelected ? 'bg-primary-container/5 border-l-4 border-primary' : 'border-l-4 border-transparent'
                      }`}
                    >
                      <td className="px-5 py-4 whitespace-nowrap text-on-surface-variant">{formatDate(item.date)}</td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 font-medium text-on-surface">
                          <span className="material-symbols-outlined text-[18px] text-primary">{item.icon}</span>
                          {item.type}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-semibold text-on-surface truncate max-w-[160px]" title={item.filename}>
                        {item.filename}
                      </td>
                      <td className="px-5 py-4 text-on-surface truncate max-w-[160px]" title={item.targetRole}>
                        {item.targetRole}
                      </td>
                      <td className="px-5 py-4 font-bold text-primary">{item.matchScore}</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#eef2ff] text-primary border border-primary-fixed-dim">
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => setSelectedId(item.id)}
                          className="text-primary hover:text-primary-container font-label-md text-xs font-bold transition-colors"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Right Column: Detailed Preview Panel */}
      <aside className="w-full lg:w-[380px] shrink-0">
        <div className="bg-surface-container-lowest/80 backdrop-blur-md border border-outline-variant rounded-2xl shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)] sticky top-24 overflow-hidden flex flex-col">
          {/* Preview Header */}
          <div className="bg-surface-container p-6 border-b border-outline-variant relative">
            <div className="relative z-10 flex justify-between items-start">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-container-lowest text-on-surface-variant text-xs font-semibold mb-3 border border-outline-variant shadow-sm">
                  <span className="material-symbols-outlined text-[14px]">{selectedItem.icon}</span>
                  {selectedItem.type}
                </span>
                <h3 className="text-headline-md font-headline-md font-bold text-on-background leading-tight mb-1">
                  {selectedItem.targetRole}
                </h3>
                <p className="text-label-sm font-label-sm text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">description</span>
                  {selectedItem.filename}
                </p>
              </div>
            </div>
          </div>

          {/* Preview Body */}
          <div className="p-6 flex-1 space-y-5">
            {/* Real Match Score Circle if score exists */}
            {selectedItem.scoreVal !== null && selectedItem.scoreVal !== undefined ? (
              <div className="flex flex-col items-center justify-center p-4 bg-surface-container-low rounded-xl border border-outline-variant">
                <span className="text-xs text-on-surface-variant uppercase font-semibold mb-2">Match Percentage</span>
                <div className="relative w-28 h-28 flex items-center justify-center my-1">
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
                      strokeDashoffset={276 - (276 * selectedItem.scoreVal) / 100}
                      strokeLinecap="round"
                    ></circle>
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-2xl font-bold text-primary font-display">{selectedItem.scoreVal}%</span>
                  </div>
                </div>
                <span className="text-xs text-on-surface-variant mt-1">Computed via TF-IDF Similarity</span>
              </div>
            ) : (
              <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant">
                <span className="text-xs text-on-surface-variant uppercase font-semibold block mb-1">Status</span>
                <p className="text-base font-bold text-primary">Resume Document Active</p>
                <p className="text-xs text-on-surface-variant mt-1">Ready for job matching and skill comparison</p>
              </div>
            )}

            <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Document:</span>
                <span className="font-semibold text-on-surface truncate max-w-[200px]" title={selectedItem.filename}>{selectedItem.filename}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Date:</span>
                <span className="font-semibold text-on-surface">{formatDate(selectedItem.date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Target Role:</span>
                <span className="font-semibold text-on-surface truncate max-w-[200px]" title={selectedItem.targetRole}>{selectedItem.targetRole}</span>
              </div>
            </div>

            {selectedItem.jobDescription && (
              <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant text-xs">
                <span className="font-semibold text-on-surface block mb-1">Job Description Snippet:</span>
                <p className="text-on-surface-variant line-clamp-3 italic">
                  "{selectedItem.jobDescription}"
                </p>
              </div>
            )}

            {((selectedItem.matchedSkills && selectedItem.matchedSkills.length > 0) ||
              (selectedItem.missingSkills && selectedItem.missingSkills.length > 0)) && (
              <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant text-xs space-y-3">
                {selectedItem.matchedSkills && selectedItem.matchedSkills.length > 0 && (
                  <div>
                    <span className="font-semibold text-emerald-700 block mb-1">Matched Skills:</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedItem.matchedSkills.slice(0, 6).map((s, i) => (
                        <span key={i} className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[11px] font-medium">
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {selectedItem.missingSkills && selectedItem.missingSkills.length > 0 && (
                  <div>
                    <span className="font-semibold text-rose-700 block mb-1">Missing Skills:</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedItem.missingSkills.slice(0, 6).map((s, i) => (
                        <span key={i} className="bg-rose-50 text-rose-800 border border-rose-200 px-2 py-0.5 rounded text-[11px] font-medium">
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Preview Footer / Actions */}
          <div className="p-6 bg-surface-container-lowest border-t border-outline-variant flex flex-col gap-3">
            <button
              onClick={() => navigate('/applicant/job-matching')}
              className="w-full py-2.5 bg-primary text-white font-label-md text-sm rounded-lg shadow-sm hover:bg-surface-tint transition-colors flex justify-center items-center gap-2 font-semibold"
            >
              <span className="material-symbols-outlined text-[18px]">handshake</span>
              Compare in Job Matching
            </button>
            <button
              onClick={() => navigate('/applicant/analysis')}
              className="w-full py-2 bg-surface-container-low border border-outline-variant text-on-surface font-label-md text-sm rounded-lg hover:bg-surface-container transition-colors font-medium"
            >
              Upload Another Resume
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
