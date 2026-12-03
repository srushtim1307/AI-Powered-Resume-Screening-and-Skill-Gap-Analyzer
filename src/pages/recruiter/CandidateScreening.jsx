import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL, getFriendlyApiError, isReadOnlyDemoUser } from '../../config';

export default function CandidateScreening() {
  const navigate = useNavigate();
  const isReadOnlyDemo = isReadOnlyDemoUser();
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [screeningLoading, setScreeningLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchRecruiterJobs();
  }, []);

  useEffect(() => {
    if (selectedJobId) {
      fetchJobCandidates(selectedJobId);
    }
  }, [selectedJobId]);

  const fetchRecruiterJobs = async () => {
    const token = sessionStorage.getItem("access_token");
    if (!token) {
      setErrorMsg("Your session has expired. Please log in again.");
      setInitialLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/jobs/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error("Failed to load recruiter jobs.");
      }

      const data = await response.json();
      const list = Array.isArray(data) ? data : [];
      setJobs(list);

      if (list.length > 0) {
        // Prefer the first active job, or the first job
        const firstActive = list.find((j) => j.status === 'active') || list[0];
        setSelectedJobId(firstActive.id);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(getFriendlyApiError(err, "Failed to load jobs."));
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchJobCandidates = async (jobId) => {
    const token = sessionStorage.getItem("access_token");
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/jobs/${jobId}/candidates`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setCandidates(data.candidates || []);
      }
    } catch (err) {
      console.error("Fetch candidates error:", err);
    }
  };

  const handleStartScreening = async () => {
    if (!selectedJobId) return;

    const token = sessionStorage.getItem("access_token");
    if (!token) {
      setErrorMsg("Your session has expired. Please log in again.");
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    setScreeningLoading(true);

    try {
      const response = await fetch(`${API_URL}/jobs/${selectedJobId}/screen`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || `Screening failed (HTTP ${response.status})`);
      }

      const data = await response.json();
      setCandidates(data.results || []);
      setSuccessMsg(data.message || "Screening completed successfully!");
    } catch (err) {
      console.error(err);
      setErrorMsg(getFriendlyApiError(err, "Failed to run candidate screening."));
    } finally {
      setScreeningLoading(false);
    }
  };

  const selectedJob = jobs.find((j) => j.id === Number(selectedJobId)) || null;

  if (initialLoading) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-on-surface-variant font-medium text-sm">Loading screening context...</p>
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
            Before screening candidate resumes, you must create at least one job posting to define role requirements and criteria.
          </p>
          <button
            onClick={() => navigate('/recruiter/jobs/new')}
            className="bg-primary text-white font-label-md text-label-md font-semibold py-2.5 px-6 rounded-lg hover:bg-primary/90 transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Create a Job Posting
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto flex flex-col gap-lg pb-20">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-sm">
        <div>
          <h1 className="font-display text-headline-lg font-bold text-on-surface mb-1">AI Candidate Screening</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Analyze, compare, and rank actual applicant resumes against your job requirements using NLP.
          </p>
        </div>

        {/* Job Selection Dropdown */}
        <div className="w-full md:w-auto">
          <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1">
            Target Job Posting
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

      {errorMsg && (
        <div className="p-4 bg-error-container/40 border border-error text-error rounded-xl text-sm font-medium flex items-center gap-2">
          <span className="material-symbols-outlined text-[20px]">error</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-green-500/10 border border-green-500 text-green-700 rounded-xl text-sm font-medium flex items-center gap-2">
          <span className="material-symbols-outlined text-[20px]">check_circle</span>
          <span>{successMsg}</span>
        </div>
      )}

      {/* Selected Job Context Card */}
      {selectedJob && (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="material-symbols-outlined text-primary">work</span>
              <h2 className="font-headline-md text-lg font-bold text-on-surface">{selectedJob.title}</h2>
              <span
                className={`text-xs px-2 py-0.5 rounded-full capitalize font-semibold ${
                  selectedJob.status === 'active'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {selectedJob.status}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-on-surface-variant flex-wrap">
              {selectedJob.department && <span>Department: {selectedJob.department}</span>}
              {selectedJob.location && <span>• {selectedJob.location}</span>}
              {selectedJob.experience_level && <span>• Exp: {selectedJob.experience_level}</span>}
              <span>• Threshold: {selectedJob.min_match_score || 0}%</span>
            </div>
            {selectedJob.required_skills && selectedJob.required_skills.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {selectedJob.required_skills.map((skill, idx) => (
                  <span key={idx} className="bg-primary/10 text-primary text-[11px] font-medium px-2 py-0.5 rounded">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleStartScreening}
            disabled={screeningLoading}
            className="bg-primary text-white font-label-md text-sm font-semibold py-2.5 px-6 rounded-lg hover:bg-primary/90 transition-all flex items-center gap-2 shadow-sm whitespace-nowrap disabled:opacity-50 self-stretch md:self-auto justify-center"
          >
            {screeningLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Screening Talent Pool...</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]">psychology</span>
                <span>
                  {isReadOnlyDemo
                    ? 'Preview AI Screening (Read-Only)'
                    : candidates.length > 0
                    ? 'Re-run AI Screening'
                    : 'Run AI Screening'}
                </span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Main Content Area */}
      {screeningLoading ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-12 flex flex-col items-center justify-center min-h-[350px] text-center shadow-sm">
          <div className="relative w-24 h-24 mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-surface-container-highest"></div>
            <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-3xl">psychology</span>
            </div>
          </div>
          <h2 className="font-headline-lg text-xl font-bold text-on-surface mb-2">Analyzing Applicant Resumes...</h2>
          <p className="font-body-md text-sm text-on-surface-variant max-w-md">
            Computing TF-IDF cosine similarity, extracting candidate competencies, and evaluating alignment with "{selectedJob?.title}".
          </p>
        </div>
      ) : candidates.length === 0 ? (
        /* Empty State: Job has not been screened yet */
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-12 text-center flex flex-col items-center justify-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[32px]">fact_check</span>
          </div>
          <h3 className="font-headline-md text-lg font-bold text-on-surface mb-2">
            No Candidates Screened Yet
          </h3>
          <p className="font-body-md text-on-surface-variant max-w-md mb-6 text-sm">
            Click "Run AI Screening" above to evaluate all applicant resumes in the database against this job description.
          </p>
          <button
            onClick={handleStartScreening}
            className="bg-primary text-white font-label-md text-sm font-semibold py-2.5 px-6 rounded-lg hover:bg-primary/90 transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">psychology</span>
            <span>Run AI Screening Now</span>
          </button>
        </div>
      ) : (
        /* Ranked Candidates Table */
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-surface-container-lowest p-4 px-6 rounded-xl border border-outline-variant shadow-sm">
            <div>
              <h3 className="font-headline-md text-base font-bold text-on-surface">Screening Results</h3>
              <p className="font-label-sm text-xs text-on-surface-variant">
                {candidates.length} Candidate{candidates.length > 1 ? 's' : ''} evaluated and ranked for {selectedJob?.title}
              </p>
            </div>
            <div className="text-xs text-on-surface-variant font-medium">
              Sorted by Match Score (Highest first)
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant text-on-surface-variant font-label-sm text-xs uppercase tracking-wider bg-surface/50">
                    <th className="py-3 px-6 font-semibold w-16">Rank</th>
                    <th className="py-3 px-6 font-semibold">Candidate</th>
                    <th className="py-3 px-6 font-semibold">Match Score</th>
                    <th className="py-3 px-6 font-semibold">Matched Skills</th>
                    <th className="py-3 px-6 font-semibold">Missing Skills</th>
                    <th className="py-3 px-6 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30 text-sm">
                  {candidates.map((cand, index) => {
                    const initials = (cand.candidate_name || 'Candidate')
                      .split(' ')
                      .filter(Boolean)
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase();

                    const isStrong = cand.match_score >= (selectedJob?.min_match_score || 70);

                    return (
                      <tr key={cand.id} className="hover:bg-surface-container-low transition-colors">
                        <td className="py-4 px-6 font-bold text-primary font-display">
                          #{index + 1}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                              {initials}
                            </div>
                            <div className="overflow-hidden">
                              <div className="flex items-center gap-1.5">
                                <p className="font-semibold text-on-surface text-sm truncate">{cand.candidate_name}</p>
                                {cand.total_resumes_count > 1 && (
                                  <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-medium shrink-0" title="Candidate has multiple uploaded resumes; showing best result">
                                    {cand.total_resumes_count} resumes
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-on-surface-variant truncate">{cand.filename}</p>
                              {cand.predicted_role && (
                                <p className="text-[11px] text-primary font-medium mt-0.5">{cand.predicted_role}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-base font-display text-on-surface">{Math.round(cand.match_score)}%</span>
                              <span
                                className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                                  cand.match_score >= 75
                                    ? 'bg-green-100 text-green-800'
                                    : cand.match_score >= 50
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {cand.match_label || (cand.match_score >= 75 ? 'Strong Match' : cand.match_score >= 50 ? 'Moderate' : 'Low Match')}
                              </span>
                            </div>
                            <div className="text-[10px] text-on-surface-variant/80 flex items-center gap-2">
                              <span>Req: <strong>{Math.round(cand.required_coverage || 0)}%</strong></span>
                              <span>•</span>
                              <span>TF-IDF: <strong>{Math.round(cand.tfidf_score || 0)}%</strong></span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 max-w-xs">
                          {cand.matched_skills && cand.matched_skills.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {cand.matched_skills.slice(0, 4).map((s, idx) => (
                                <span key={idx} className="bg-green-50 text-green-700 text-[11px] font-medium px-2 py-0.5 rounded border border-green-200">
                                  {s}
                                </span>
                              ))}
                              {cand.matched_skills.length > 4 && (
                                <span className="text-[11px] text-on-surface-variant self-center">
                                  +{cand.matched_skills.length - 4} more
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-on-surface-variant italic">None detected</span>
                          )}
                        </td>
                        <td className="py-4 px-6 max-w-xs">
                          {cand.missing_skills && cand.missing_skills.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {cand.missing_skills.slice(0, 3).map((s, idx) => (
                                <span key={idx} className="bg-red-50 text-red-700 text-[11px] font-medium px-2 py-0.5 rounded border border-red-200">
                                  {s}
                                </span>
                              ))}
                              {cand.missing_skills.length > 3 && (
                                <span className="text-[11px] text-on-surface-variant self-center">
                                  +{cand.missing_skills.length - 3} more
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-on-surface-variant italic">All matched</span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            onClick={() => navigate(`/recruiter/candidates/${cand.id}`)}
                            className="px-3.5 py-1.5 bg-primary text-white rounded-lg text-xs font-semibold hover:bg-primary/90 transition-colors shadow-sm"
                          >
                            View Profile
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
