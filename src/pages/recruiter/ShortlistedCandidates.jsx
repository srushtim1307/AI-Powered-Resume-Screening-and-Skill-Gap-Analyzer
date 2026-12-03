import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL, getFriendlyApiError, isReadOnlyDemoUser } from '../../config';

export default function ShortlistedCandidates() {
  const navigate = useNavigate();
  const isReadOnlyDemo = isReadOnlyDemoUser();
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [shortlisted, setShortlisted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [noteLoading, setNoteLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    if (selectedJobId) {
      fetchShortlisted(selectedJobId);
    }
  }, [selectedJobId]);

  const fetchJobs = async () => {
    const token = sessionStorage.getItem("access_token");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/jobs/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data) ? data : [];
        setJobs(list);
        if (list.length > 0) {
          setSelectedJobId(list[0].id);
        }
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(getFriendlyApiError(err, "Failed to load recruiter jobs."));
    } finally {
      setLoading(false);
    }
  };

  const fetchShortlisted = async (jobId) => {
    const token = sessionStorage.getItem("access_token");
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/jobs/${jobId}/shortlisted`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data) ? data : [];
        setShortlisted(list);
        if (list.length > 0) {
          setSelectedCandidateId(list[0].id);
          // Set initial compare pair if at least 2 exist
          if (list.length >= 2) {
            setCompareIds([list[0].id, list[1].id]);
          } else {
            setCompareIds([list[0].id]);
          }
        } else {
          setSelectedCandidateId(null);
          setCompareIds([]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusUpdate = async (shortlistId, nextStatus) => {
    const token = sessionStorage.getItem("access_token");
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/shortlists/${shortlistId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (response.ok) {
        const updated = await response.json();
        setShortlisted((prev) => prev.map((item) => (item.id === shortlistId ? updated : item)));
        showFeedback(`Status updated to "${nextStatus}"`);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update candidate status.");
    }
  };

  const handleRemove = async (shortlistId, candidateName) => {
    if (!window.confirm(`Remove ${candidateName} from this job's shortlist?`)) return;

    const token = sessionStorage.getItem("access_token");
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/shortlists/${shortlistId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setShortlisted((prev) => prev.filter((item) => item.id !== shortlistId));
        setCompareIds((prev) => prev.filter((id) => id !== shortlistId));
        if (selectedCandidateId === shortlistId) {
          const remaining = shortlisted.filter((item) => item.id !== shortlistId);
          setSelectedCandidateId(remaining.length > 0 ? remaining[0].id : null);
        }
        showFeedback(`${candidateName} removed from shortlist`);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to remove candidate.");
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim() || !selectedCandidateId) return;

    const token = sessionStorage.getItem("access_token");
    if (!token) return;

    setNoteLoading(true);
    try {
      const response = await fetch(`${API_URL}/shortlists/${selectedCandidateId}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: newNote.trim() }),
      });

      if (response.ok) {
        const createdNote = await response.json();
        setShortlisted((prev) =>
          prev.map((item) => {
            if (item.id === selectedCandidateId) {
              const notes = [createdNote, ...(item.notes || [])];
              return { ...item, notes, notes_count: notes.length };
            }
            return item;
          })
        );
        setNewNote('');
        showFeedback("Note added successfully");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to add note.");
    } finally {
      setNoteLoading(false);
    }
  };

  const showFeedback = (msg) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(''), 3000);
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((i) => i !== id);
      }
      if (prev.length >= 2) {
        return [prev[1], id];
      }
      return [...prev, id];
    });
  };

  const selectedJob = jobs.find((j) => j.id === Number(selectedJobId)) || null;

  const filteredCandidates = shortlisted.filter((c) => {
    if (filter === 'Shortlisted' && c.status !== 'Shortlisted') return false;
    if (filter === 'Interview' && c.status !== 'Interview Ready') return false;
    if (filter === 'Under Review' && c.status !== 'Under Review') return false;
    if (filter === 'Rejected' && c.status !== 'Rejected') return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = c.candidate_name?.toLowerCase().includes(q);
      const matchEmail = c.candidate_email?.toLowerCase().includes(q);
      if (!matchName && !matchEmail) return false;
    }
    return true;
  });

  const currentCandidate = shortlisted.find((c) => c.id === selectedCandidateId) || (shortlisted[0] || null);

  const compareCandidates = compareIds
    .map((cid) => shortlisted.find((c) => c.id === cid))
    .filter(Boolean);

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return '—';
    }
  };

  if (loading) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-on-surface-variant font-medium text-sm">Loading shortlisted candidates...</p>
      </div>
    );
  }

  // Empty state: No jobs created yet
  if (jobs.length === 0) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto flex flex-col gap-lg pb-20">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-12 text-center flex flex-col items-center justify-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[32px]">work_outline</span>
          </div>
          <h3 className="font-headline-md text-xl font-bold text-on-surface mb-2">No Job Postings Found</h3>
          <p className="font-body-md text-on-surface-variant max-w-md mb-6 text-sm">
            Create a job posting and screen candidates first before managing shortlists.
          </p>
          <button
            onClick={() => navigate('/recruiter/jobs/new')}
            className="bg-primary text-white font-label-md text-sm font-semibold py-2.5 px-6 rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
          >
            Create a Job Posting
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto flex flex-col gap-lg pb-20">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold">Shortlisted Candidates</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Review top evaluated candidates, track interview stages, compare skill sets, and manage recruiter notes.
          </p>
        </div>

        {/* Selected Job Dropdown */}
        <div className="w-full md:w-auto">
          <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1">
            Job Posting
          </label>
          <select
            value={selectedJobId || ''}
            onChange={(e) => setSelectedJobId(Number(e.target.value))}
            className="bg-surface-container-lowest border border-outline-variant text-on-surface font-label-md text-sm px-4 py-2 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none w-full md:w-64"
          >
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} ({job.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3 bg-green-500/10 border border-green-500 text-green-800 rounded-lg text-xs font-semibold flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">check_circle</span>
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Real Summary Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-sm md:gap-md">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex items-center justify-between text-on-surface-variant mb-sm">
            <span className="font-label-md text-xs font-medium">Total Shortlisted</span>
            <span className="material-symbols-outlined text-primary text-[20px]">group</span>
          </div>
          <div className="font-display text-2xl font-bold text-on-surface">{shortlisted.length}</div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex items-center justify-between text-on-surface-variant mb-sm">
            <span className="font-label-md text-xs font-medium">Strong Matches</span>
            <span className="material-symbols-outlined text-green-600 text-[20px]">verified</span>
          </div>
          <div className="font-display text-2xl font-bold text-green-600">
            {shortlisted.filter((c) => (c.match_score || 0) >= 70).length}
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex items-center justify-between text-on-surface-variant mb-sm">
            <span className="font-label-md text-xs font-medium">Under Review</span>
            <span className="material-symbols-outlined text-outline text-[20px]">pending_actions</span>
          </div>
          <div className="font-display text-2xl font-bold text-on-surface-variant">
            {shortlisted.filter((c) => c.status === 'Under Review').length}
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex items-center justify-between text-on-surface-variant mb-sm">
            <span className="font-label-md text-xs font-medium">Interview Ready</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">forum</span>
          </div>
          <div className="font-display text-2xl font-bold text-primary">
            {shortlisted.filter((c) => c.status === 'Interview Ready').length}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {shortlisted.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-12 text-center flex flex-col items-center justify-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[32px]">star_outline</span>
          </div>
          <h3 className="font-headline-md text-lg font-bold text-on-surface mb-2">No Shortlisted Candidates Yet</h3>
          <p className="font-body-md text-on-surface-variant max-w-md mb-6 text-sm">
            Candidates you shortlist during screening will appear here for status tracking and notes.
          </p>
          <button
            onClick={() => navigate('/recruiter/screening')}
            className="bg-primary text-white font-label-md text-sm font-semibold py-2.5 px-6 rounded-lg hover:bg-primary/90 transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">psychology</span>
            <span>Go to Candidate Screening</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
          {/* Main Table & Compare Canvas (Left 8 Cols) */}
          <div className="lg:col-span-8 flex flex-col gap-lg">
            {/* Filter & Search Bar */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-sm shadow-sm flex flex-col md:flex-row items-center gap-sm justify-between">
              <div className="relative w-full md:w-64">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
                  search
                </span>
                <input
                  className="w-full bg-surface border border-outline-variant rounded-lg py-1.5 pl-9 pr-3 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Search candidate..."
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex gap-1 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
                {['All', 'Shortlisted', 'Interview', 'Under Review', 'Rejected'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      filter === tab
                        ? 'bg-primary text-white font-semibold'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Candidate Table */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface/50 border-b border-outline-variant text-[11px] uppercase tracking-wider font-semibold text-on-surface-variant">
                      <th className="py-3 px-3 w-10 text-center">Compare</th>
                      <th className="py-3 px-4">Candidate</th>
                      <th className="py-3 px-4">Match Score</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 hidden md:table-cell">Added</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/30 text-xs">
                    {filteredCandidates.map((cand) => {
                      const isSelected = selectedCandidateId === cand.id;
                      const isCompared = compareIds.includes(cand.id);
                      const initials = (cand.candidate_name || 'Candidate')
                        .split(' ')
                        .filter(Boolean)
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase();

                      return (
                        <tr
                          key={cand.id}
                          onClick={() => setSelectedCandidateId(cand.id)}
                          className={`hover:bg-surface-container-low transition-colors cursor-pointer ${
                            isSelected ? 'bg-primary/5 font-medium' : ''
                          }`}
                        >
                          <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={isCompared}
                              onChange={() => toggleCompare(cand.id)}
                              className="rounded border-outline text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                              title="Select to compare side-by-side"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                                {initials}
                              </div>
                              <div className="overflow-hidden">
                                <p className="font-semibold text-on-surface truncate">{cand.candidate_name}</p>
                                <p className="text-[11px] text-on-surface-variant truncate">{cand.candidate_email || cand.filename}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-bold text-on-surface text-sm">
                              {cand.match_score !== null ? `${cand.match_score}%` : '—'}
                            </span>
                          </td>
                          <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={cand.status}
                              disabled={isReadOnlyDemo}
                              title={isReadOnlyDemo ? 'Status updates disabled in read-only demo' : 'Update status'}
                              onChange={(e) => handleStatusUpdate(cand.id, e.target.value)}
                              className={`text-[11px] font-semibold px-2 py-1 rounded-md border cursor-pointer focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed ${
                                cand.status === 'Interview Ready'
                                  ? 'bg-purple-50 text-purple-800 border-purple-200'
                                  : cand.status === 'Shortlisted'
                                  ? 'bg-blue-50 text-blue-800 border-blue-200'
                                  : cand.status === 'Under Review'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-red-50 text-red-800 border-red-200'
                              }`}
                            >
                              <option value="Shortlisted">Shortlisted</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Interview Ready">Interview Ready</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 hidden md:table-cell text-on-surface-variant text-[11px]">
                            {formatDate(cand.added_at)}
                          </td>
                          <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1">
                              {cand.screening_id && (
                                <button
                                  onClick={() => navigate(`/recruiter/candidates/${cand.screening_id}`)}
                                  className="text-primary hover:bg-primary/10 p-1.5 rounded transition-colors text-xs font-semibold"
                                  title="View Full Profile"
                                >
                                  <span className="material-symbols-outlined text-[16px]">visibility</span>
                                </button>
                              )}
                              <button
                                onClick={() => handleRemove(cand.id, cand.candidate_name)}
                                disabled={isReadOnlyDemo}
                                className="text-on-surface-variant hover:text-error hover:bg-error/10 p-1.5 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                title={isReadOnlyDemo ? "Removal disabled in read-only demo" : "Remove from Shortlist"}
                              >
                                <span className="material-symbols-outlined text-[16px]">close</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Compare Candidates Section */}
            {compareCandidates.length >= 2 && (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
                <div className="flex items-center justify-between mb-4 border-b border-outline-variant/40 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[20px]">compare_arrows</span>
                    <h3 className="font-headline-md text-base font-bold text-on-surface">Candidate Comparison</h3>
                  </div>
                  <span className="text-xs text-on-surface-variant">Comparing 2 Selected Candidates</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {compareCandidates.slice(0, 2).map((cand) => (
                    <div key={cand.id} className="bg-surface-container-low rounded-lg p-4 border border-outline-variant/30 space-y-3 text-xs">
                      <div className="flex justify-between items-start pb-2 border-b border-outline-variant/30">
                        <div>
                          <p className="font-bold text-sm text-on-surface">{cand.candidate_name}</p>
                          <p className="text-[11px] text-primary font-medium">{cand.predicted_role || 'Candidate'}</p>
                        </div>
                        <span className="text-base font-bold font-display text-primary">{cand.match_score || 0}%</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-on-surface-variant uppercase text-[10px] font-semibold">Status</p>
                          <p className="font-semibold text-on-surface">{cand.status}</p>
                        </div>
                        <div>
                          <p className="text-on-surface-variant uppercase text-[10px] font-semibold">Added On</p>
                          <p className="text-on-surface">{formatDate(cand.added_at)}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-on-surface-variant uppercase text-[10px] font-semibold mb-1">
                          Matched Skills ({cand.matched_skills?.length || 0})
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {cand.matched_skills && cand.matched_skills.length > 0 ? (
                            cand.matched_skills.slice(0, 4).map((s, i) => (
                              <span key={i} className="px-2 py-0.5 bg-green-100 text-green-800 rounded text-[10px] font-medium">
                                {s}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-on-surface-variant italic">None</span>
                          )}
                        </div>
                      </div>

                      <div>
                        <p className="text-on-surface-variant uppercase text-[10px] font-semibold mb-1">
                          Missing Skills ({cand.missing_skills?.length || 0})
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {cand.missing_skills && cand.missing_skills.length > 0 ? (
                            cand.missing_skills.slice(0, 4).map((s, i) => (
                              <span key={i} className="px-2 py-0.5 bg-red-100 text-red-800 rounded text-[10px] font-medium">
                                {s}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-on-surface-variant italic">None</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Selected Candidate & Notes Panel (4 Cols) */}
          <aside className="lg:col-span-4 flex flex-col gap-lg">
            {currentCandidate ? (
              <>
                {/* Candidate Summary Card */}
                <div className="bg-surface-container-lowest border border-primary/20 rounded-xl p-md shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-outline-variant/40">
                    <h3 className="font-label-sm text-xs uppercase tracking-wider text-primary font-bold">
                      Selected Candidate
                    </h3>
                    <span className="text-lg font-bold text-primary font-display">{currentCandidate.match_score || 0}%</span>
                  </div>

                  <div>
                    <h4 className="font-bold text-base text-on-surface">{currentCandidate.candidate_name}</h4>
                    <p className="text-xs text-on-surface-variant">{currentCandidate.job_title}</p>
                    <p className="text-xs text-primary font-medium mt-0.5">{currentCandidate.predicted_role}</p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-on-surface-variant mb-1">Matched Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {currentCandidate.matched_skills && currentCandidate.matched_skills.length > 0 ? (
                        currentCandidate.matched_skills.map((s, i) => (
                          <span key={i} className="px-2 py-0.5 bg-green-50 text-green-700 rounded text-[11px] font-medium border border-green-200">
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-on-surface-variant italic">No matches</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-on-surface-variant mb-1">Missing Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {currentCandidate.missing_skills && currentCandidate.missing_skills.length > 0 ? (
                        currentCandidate.missing_skills.map((s, i) => (
                          <span key={i} className="px-2 py-0.5 bg-red-50 text-red-700 rounded text-[11px] font-medium border border-red-200">
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-on-surface-variant italic">All skills matched</span>
                      )}
                    </div>
                  </div>

                  {currentCandidate.screening_id && (
                    <button
                      onClick={() => navigate(`/recruiter/candidates/${currentCandidate.screening_id}`)}
                      className="w-full bg-primary text-white font-semibold py-2 px-3 rounded-lg text-xs hover:bg-primary/90 transition-colors shadow-sm"
                    >
                      View Full Screening Profile
                    </button>
                  )}
                </div>

                {/* Recruiter Notes Card */}
                <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm space-y-3">
                  <div className="flex items-center gap-1.5 pb-2 border-b border-outline-variant/40">
                    <span className="material-symbols-outlined text-[18px] text-primary">edit_note</span>
                    <h3 className="font-label-sm text-xs uppercase tracking-wider text-on-surface font-bold">
                      Recruiter Notes ({currentCandidate.notes?.length || 0})
                    </h3>
                  </div>

                  {/* Notes List */}
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {currentCandidate.notes && currentCandidate.notes.length > 0 ? (
                      currentCandidate.notes.map((n) => (
                        <div key={n.id} className="bg-surface-container-low p-2.5 rounded-lg border border-outline-variant/30 text-xs space-y-1">
                          <div className="flex justify-between items-center text-[10px] text-on-surface-variant">
                            <span className="font-semibold text-on-surface">{n.author_name}</span>
                            <span>{formatDate(n.created_at)}</span>
                          </div>
                          <p className="text-on-surface leading-relaxed text-xs">{n.text}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-on-surface-variant italic py-2 text-center">
                        No recruiter notes recorded for this candidate yet.
                      </p>
                    )}
                  </div>

                  {/* Add Note Form */}
                  <form onSubmit={handleAddNote} className="pt-2 border-t border-outline-variant/30">
                    <textarea
                      rows="2"
                      disabled={isReadOnlyDemo}
                      placeholder={isReadOnlyDemo ? "Adding notes disabled in read-only demo" : `Add note for ${currentCandidate.candidate_name}...`}
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="w-full p-2 text-xs bg-surface border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none disabled:opacity-60 disabled:cursor-not-allowed"
                    ></textarea>
                    <button
                      type="submit"
                      disabled={isReadOnlyDemo || noteLoading || !newNote.trim()}
                      className="mt-1 w-full py-1.5 px-3 bg-surface border border-outline-variant hover:bg-primary hover:text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {isReadOnlyDemo ? 'Add Note Disabled (Demo)' : noteLoading ? 'Saving...' : 'Add Note'}
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 text-center text-xs text-on-surface-variant">
                Select a candidate to view details and notes.
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
