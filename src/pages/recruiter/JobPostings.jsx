import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL, getFriendlyApiError, isReadOnlyDemoUser } from '../../config';

export default function JobPostings() {
  const navigate = useNavigate();
  const isReadOnlyDemo = isReadOnlyDemoUser();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    const token = sessionStorage.getItem("access_token");
    if (!token) {
      setErrorMsg("Your session has expired. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/jobs/my`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || `Server error (HTTP ${response.status})`);
      }

      const data = await response.json();
      const list = Array.isArray(data) ? data : [];
      setJobs(list);
      if (list.length > 0) {
        setSelectedJobId(list[0].id);
      }
    } catch (err) {
      console.error("Fetch jobs error:", err);
      setErrorMsg(getFriendlyApiError(err, "Failed to load job postings."));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (jobId, title) => {
    if (!window.confirm(`Are you sure you want to delete the job posting "${title}"?`)) {
      return;
    }

    const token = sessionStorage.getItem("access_token");
    if (!token) return;

    setActionLoading(true);
    try {
      const response = await fetch(`${API_URL}/jobs/${jobId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || `Delete failed (HTTP ${response.status})`);
      }

      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      if (selectedJobId === jobId) {
        const remaining = jobs.filter((j) => j.id !== jobId);
        setSelectedJobId(remaining.length > 0 ? remaining[0].id : null);
      }
    } catch (err) {
      alert(err.message || "Failed to delete job.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'active' ? 'closed' : 'active';
    const token = sessionStorage.getItem("access_token");
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/jobs/${job.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (response.ok) {
        const updated = await response.json();
        setJobs((prev) => prev.map((j) => (j.id === job.id ? updated : j)));
      }
    } catch (err) {
      console.error("Status update error:", err);
    }
  };

  const activeCount = jobs.filter((j) => j.status?.toLowerCase() === 'active').length;
  const draftCount = jobs.filter((j) => j.status?.toLowerCase() === 'draft').length;
  const closedCount = jobs.filter((j) => j.status?.toLowerCase() === 'closed').length;

  const filteredJobs = jobs.filter((job) => {
    const jobStatus = job.status?.toLowerCase();
    if (filter === 'Active' && jobStatus !== 'active') return false;
    if (filter === 'Draft' && jobStatus !== 'draft') return false;
    if (filter === 'Closed' && jobStatus !== 'closed') return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = job.title?.toLowerCase().includes(q);
      const matchDept = job.department?.toLowerCase().includes(q);
      const matchLoc = job.location?.toLowerCase().includes(q);
      if (!matchTitle && !matchDept && !matchLoc) return false;
    }
    return true;
  });

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || (jobs.length > 0 ? jobs[0] : null);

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
      <div className="p-margin-mobile md:p-gutter xl:p-margin-desktop flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-on-surface-variant font-medium text-sm">Loading your job postings...</p>
      </div>
    );
  }

  return (
    <div className="p-margin-mobile md:p-gutter xl:p-margin-desktop space-y-xl pb-20">
      {/* Page Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-md mb-lg">
        <div>
          <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface tracking-tight font-bold">
            Job Postings
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Create, manage, and monitor your job openings.
          </p>
        </div>
        <button
          onClick={() => navigate('/recruiter/jobs/new')}
          disabled={isReadOnlyDemo}
          title={isReadOnlyDemo ? "Disabled in read-only demo" : "Create New Job"}
          className="bg-primary text-white font-label-md text-label-md py-2.5 px-6 rounded-lg shadow-sm hover:bg-primary/90 transition-all flex items-center justify-center gap-2 group whitespace-nowrap self-start md:self-auto font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          {isReadOnlyDemo ? 'Create Disabled (Demo)' : 'Create New Job'}
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 bg-error-container/40 border border-error text-error rounded-xl text-sm font-medium flex items-center gap-2">
          <span className="material-symbols-outlined text-[20px]">error</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-sm md:gap-md">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex items-center justify-between mb-sm">
            <span className="font-label-md text-label-md text-on-surface-variant font-medium">Total Jobs</span>
            <span className="material-symbols-outlined text-primary text-[20px]">work</span>
          </div>
          <div className="font-display text-headline-lg text-on-surface font-bold">{jobs.length}</div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex items-center justify-between mb-sm">
            <span className="font-label-md text-label-md text-on-surface-variant font-medium">Active Jobs</span>
            <span className="material-symbols-outlined text-green-600 text-[20px]">check_circle</span>
          </div>
          <div className="font-display text-headline-lg text-on-surface font-bold text-green-600">{activeCount}</div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex items-center justify-between mb-sm">
            <span className="font-label-md text-label-md text-on-surface-variant font-medium">Drafts</span>
            <span className="material-symbols-outlined text-outline text-[20px]">draft</span>
          </div>
          <div className="font-display text-headline-lg text-on-surface font-bold text-on-surface-variant">{draftCount}</div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex items-center justify-between mb-sm">
            <span className="font-label-md text-label-md text-on-surface-variant font-medium">Closed</span>
            <span className="material-symbols-outlined text-error text-[20px]">lock</span>
          </div>
          <div className="font-display text-headline-lg text-on-surface font-bold text-outline">{closedCount}</div>
        </div>
      </div>

      {/* Main Content Grid */}
      {jobs.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-2xl p-12 text-center flex flex-col items-center justify-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[32px]">work_outline</span>
          </div>
          <h3 className="font-headline-md text-xl font-bold text-on-surface mb-2">No Job Postings Yet</h3>
          <p className="font-body-md text-on-surface-variant max-w-md mb-6 text-sm">
            You haven't posted any jobs yet. Create your first job posting to start screening applicant resumes using our AI matching system.
          </p>
          <button
            onClick={() => navigate('/recruiter/jobs/new')}
            className="bg-primary text-white font-label-md text-label-md font-semibold py-3 px-6 rounded-lg hover:bg-primary/90 transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            Create Your First Job
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* Main Data Table Area */}
          <div className="lg:col-span-8 space-y-md">
            {/* Toolbar */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-sm shadow-sm flex flex-col md:flex-row items-center gap-sm justify-between">
              <div className="relative w-full md:w-64">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
                  search
                </span>
                <input
                  className="w-full bg-surface border border-outline-variant rounded-lg py-1.5 pl-9 pr-3 font-body-md text-[14px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="Search jobs..."
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
                <div className="flex gap-1 bg-surface-container-low p-1 rounded-lg border border-outline-variant shrink-0">
                  {['All', 'Active', 'Draft', 'Closed'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setFilter(tab)}
                      className={`px-3 py-1 rounded-md font-label-sm text-label-sm transition-colors ${
                        filter === tab
                          ? 'bg-surface shadow-sm text-on-surface font-semibold border border-outline-variant/50'
                          : 'hover:bg-surface-variant/50 text-on-surface-variant'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden flex flex-col">
              {filteredJobs.length === 0 ? (
                <div className="p-8 text-center text-on-surface-variant text-sm">
                  No jobs match your filter criteria.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant bg-surface/50 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                        <th className="p-md font-semibold">Job Title &amp; Details</th>
                        <th className="p-md font-semibold">Status</th>
                        <th className="p-md font-semibold hidden md:table-cell">Created</th>
                        <th className="p-md font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/60 font-body-md text-[14px]">
                      {filteredJobs.map((job) => {
                        const isSelected = selectedJob?.id === job.id;
                        return (
                          <tr
                            key={job.id}
                            onClick={() => setSelectedJobId(job.id)}
                            className={`hover:bg-surface-container-low transition-colors cursor-pointer group relative ${
                              isSelected ? 'bg-primary/5' : ''
                            }`}
                          >
                            <td className="p-md relative">
                              <div className="font-label-md text-[15px] font-semibold text-on-surface group-hover:text-primary transition-colors">
                                {job.title}
                              </div>
                              <div className="flex items-center gap-1 mt-1 text-on-surface-variant text-[12px] flex-wrap">
                                {job.location && (
                                  <>
                                    <span className="material-symbols-outlined text-[14px]">location_on</span>
                                    <span>{job.location}</span>
                                    <span className="mx-1 text-outline-variant">•</span>
                                  </>
                                )}
                                {job.employment_type && (
                                  <>
                                    <span className="material-symbols-outlined text-[14px]">work</span>
                                    <span>{job.employment_type}</span>
                                  </>
                                )}
                                {job.department && (
                                  <>
                                    <span className="mx-1 text-outline-variant">•</span>
                                    <span>{job.department}</span>
                                  </>
                                )}
                              </div>
                            </td>
                            <td className="p-md align-middle">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label-sm text-[11px] capitalize font-medium ${
                                  job.status === 'active'
                                    ? 'bg-green-100 text-green-800'
                                    : job.status === 'closed'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-gray-100 text-gray-700'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    job.status === 'active'
                                      ? 'bg-green-600'
                                      : job.status === 'closed'
                                      ? 'bg-red-600'
                                      : 'bg-gray-500'
                                  }`}
                                ></span>
                                {job.status}
                              </span>
                            </td>
                            <td className="p-md align-middle hidden md:table-cell text-on-surface-variant text-xs">
                              {formatDate(job.created_at)}
                            </td>
                            <td className="p-md align-middle text-right">
                              <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => handleToggleStatus(job)}
                                  disabled={isReadOnlyDemo}
                                  title={isReadOnlyDemo ? 'Disabled in read-only demo' : (job.status === 'active' ? 'Close Job' : 'Activate Job')}
                                  className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-primary/5 rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  <span className="material-symbols-outlined text-[18px]">
                                    {job.status === 'active' ? 'toggle_on' : 'toggle_off'}
                                  </span>
                                </button>
                                <button
                                  onClick={() => handleDeleteJob(job.id, job.title)}
                                  disabled={actionLoading || isReadOnlyDemo}
                                  title={isReadOnlyDemo ? 'Disabled in read-only demo' : 'Delete Job'}
                                  className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error/5 rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  <span className="material-symbols-outlined text-[18px]">delete</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar: Selected Job Details */}
          <div className="lg:col-span-4 space-y-md">
            {selectedJob ? (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-md flex flex-col h-full relative overflow-hidden">
                <div className="mb-4 border-b border-outline-variant/50 pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-headline-md text-[18px] font-bold text-on-surface">
                        {selectedJob.title}
                      </h3>
                      <p className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
                        {selectedJob.department || 'General'}
                        {selectedJob.location && ` • ${selectedJob.location}`}
                      </p>
                    </div>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                        selectedJob.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : selectedJob.status === 'closed'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {selectedJob.status}
                    </span>
                  </div>
                </div>

                <div className="space-y-4 text-sm flex-1">
                  <div>
                    <label className="font-semibold text-xs text-on-surface-variant uppercase tracking-wider block mb-1">
                      Role Description
                    </label>
                    <p className="text-on-surface line-clamp-4 text-xs whitespace-pre-wrap leading-relaxed">
                      {selectedJob.description}
                    </p>
                  </div>

                  {selectedJob.required_skills && selectedJob.required_skills.length > 0 && (
                    <div>
                      <label className="font-semibold text-xs text-on-surface-variant uppercase tracking-wider block mb-1.5">
                        Required Skills ({selectedJob.required_skills.length})
                      </label>
                      <div className="flex flex-wrap gap-1">
                        {selectedJob.required_skills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-primary/10 text-primary text-[11px] font-medium rounded-md"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedJob.preferred_skills && selectedJob.preferred_skills.length > 0 && (
                    <div>
                      <label className="font-semibold text-xs text-on-surface-variant uppercase tracking-wider block mb-1.5">
                        Preferred Skills
                      </label>
                      <div className="flex flex-wrap gap-1">
                        {selectedJob.preferred_skills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-surface-container-high text-on-surface-variant text-[11px] font-medium rounded-md"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-outline-variant/50">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-on-surface-variant">Min Match Threshold:</span>
                      <span className="font-bold text-primary">{selectedJob.min_match_score || 0}%</span>
                    </div>
                    <div className="flex justify-between items-center text-xs mt-1">
                      <span className="text-on-surface-variant">Experience Level:</span>
                      <span className="font-medium text-on-surface">{selectedJob.experience_level || 'Any'}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-outline-variant/50">
                  <button
                    onClick={() => navigate('/recruiter/screening')}
                    className="w-full bg-primary text-white font-label-md text-sm py-2.5 px-4 rounded-lg font-semibold hover:bg-primary/90 transition-colors shadow-sm flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[18px]">fact_check</span>
                    <span>Screen Candidates for this Job</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 text-center text-on-surface-variant text-sm">
                Select a job to view details.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
