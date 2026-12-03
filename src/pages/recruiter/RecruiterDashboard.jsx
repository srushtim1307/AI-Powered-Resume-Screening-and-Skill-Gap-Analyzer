import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL, getFriendlyApiError } from '../../config';

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function timeAgo(isoString) {
  if (!isoString) return '';
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} minute${mins !== 1 ? 's' : ''} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs !== 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days !== 1 ? 's' : ''} ago`;
  return new Date(isoString).toLocaleDateString();
}

function getInitials(name) {
  if (!name) return '??';
  return name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

const AVATAR_COLORS = [
  'bg-primary-fixed text-on-primary-fixed',
  'bg-secondary-fixed text-on-secondary-fixed',
  'bg-tertiary-fixed text-on-tertiary-fixed',
  'bg-primary/10 text-primary',
  'bg-secondary/10 text-secondary',
];

function avatarColor(idx) {
  return AVATAR_COLORS[idx % AVATAR_COLORS.length];
}

// ──────────────────────────────────────────────
// Sub-components
// ──────────────────────────────────────────────

function MetricCard({ label, value, icon, iconBg, iconColor, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm hover:-translate-y-1 transition-transform duration-300 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex justify-between items-start mb-4">
        <p className="font-label-md text-label-md text-on-surface-variant">{label}</p>
        <span className={`material-symbols-outlined ${iconColor} ${iconBg} p-2 rounded-lg text-lg`}>
          {icon}
        </span>
      </div>
      <h3 className="font-display text-display text-on-surface">{value}</h3>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    'Interview Ready': 'bg-green-100 text-green-800',
    'Shortlisted': 'bg-primary-fixed text-on-primary-fixed',
    'Under Review': 'bg-amber-100 text-amber-800',
    'Rejected': 'bg-red-100 text-red-800',
  };
  const cls = map[status] || 'bg-surface-container-highest text-on-surface';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium ${cls}`}>
      {status}
    </span>
  );
}

// ──────────────────────────────────────────────
// Main Component
// ──────────────────────────────────────────────

export default function RecruiterDashboard() {
  const navigate = useNavigate();

  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Derive greeting name from sessionStorage as a fallback while fetch is in-flight
  const storedUser = (() => {
    try {
      return JSON.parse(sessionStorage.getItem('resumeai_user') || 'null');
    } catch {
      return null;
    }
  })();
  const fallbackName = storedUser?.full_name || 'Recruiter';

  useEffect(() => {
    const token = sessionStorage.getItem('access_token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchDashboard(token);
  }, []);

  async function fetchDashboard(token) {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/recruiter/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || `Server error ${res.status}`);
      }
      const data = await res.json();
      setDashData(data);
    } catch (err) {
      setError(getFriendlyApiError(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }

  // ── Loading state ──
  if (loading) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-on-surface-variant font-medium text-sm">Loading dashboard…</p>
      </div>
    );
  }

  // ── Error state ──
  if (error) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto flex flex-col items-center justify-center min-h-[400px]">
        <span className="material-symbols-outlined text-error text-5xl mb-4">error</span>
        <p className="text-error font-medium mb-4">{error}</p>
        <button
          onClick={() => fetchDashboard(sessionStorage.getItem('access_token'))}
          className="px-5 py-2 bg-primary text-on-primary rounded-lg font-label-md font-semibold hover:bg-primary/90 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const { recruiter_name, metrics, score_distribution, active_jobs_list, top_candidates, recent_activity } = dashData;

  const totalForBuckets =
    score_distribution['90_100'] +
    score_distribution['80_89'] +
    score_distribution['70_79'] +
    score_distribution['below_70'];

  function bucketPct(count) {
    if (totalForBuckets === 0) return 0;
    return Math.round((count / totalForBuckets) * 100);
  }

  // Greeting time-of-day
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto flex flex-col gap-8 pb-20">
      {/* Page Header */}
      <div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">
          {greeting}, {recruiter_name} 👍
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Here's an overview of your recruitment activity.
        </p>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
        <MetricCard
          label="Active Job Postings"
          value={metrics.active_jobs}
          icon="work"
          iconBg="bg-primary-fixed"
          iconColor="text-primary"
          onClick={() => navigate('/recruiter/jobs')}
        />
        <MetricCard
          label="Candidates Screened"
          value={metrics.total_screened}
          icon="fact_check"
          iconBg="bg-tertiary-fixed"
          iconColor="text-tertiary"
          onClick={() => navigate('/recruiter/screening')}
        />
        <MetricCard
          label="Shortlisted"
          value={metrics.total_shortlisted}
          icon="star"
          iconBg="bg-secondary-fixed"
          iconColor="text-secondary"
          onClick={() => navigate('/recruiter/shortlisted')}
        />
        <MetricCard
          label="Interview Ready"
          value={metrics.interview_ready}
          icon="how_to_reg"
          iconBg="bg-primary-fixed"
          iconColor="text-primary"
          onClick={() => navigate('/recruiter/shortlisted')}
        />
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
        {/* Left Column */}
        <div className="lg:col-span-2 flex flex-col gap-gutter">

          {/* Active Job Postings */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Active Job Postings</h3>
              <Link
                to="/recruiter/jobs"
                className="text-primary font-label-md text-label-md hover:underline flex items-center gap-1 font-semibold"
              >
                View All <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>

            {active_jobs_list.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <span className="material-symbols-outlined text-on-surface-variant text-4xl mb-3">work_outline</span>
                <p className="text-on-surface-variant font-body-md text-sm mb-4">
                  No active job postings yet.
                </p>
                <button
                  onClick={() => navigate('/recruiter/jobs/new')}
                  className="px-5 py-2 bg-primary text-on-primary rounded-lg font-label-md font-semibold text-sm hover:bg-primary/90 transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  Create a Job
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {active_jobs_list.map((job) => (
                  <div
                    key={job.id}
                    className="border border-outline-variant rounded-lg p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-surface-container-low transition-colors"
                  >
                    <div>
                      <h4 className="font-label-lg text-body-lg font-bold text-on-surface mb-1">{job.title}</h4>
                      <div className="flex items-center gap-3 text-on-surface-variant font-label-sm text-label-sm flex-wrap">
                        {job.department && (
                          <>
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-[14px]">corporate_fare</span>
                              {job.department}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-outline"></span>
                          </>
                        )}
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">groups</span>
                          {job.screened_count} screened
                        </span>
                        {job.shortlisted_count > 0 && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-outline"></span>
                            <span className="text-primary font-bold flex items-center gap-1">
                              <span className="material-symbols-outlined text-[14px]">star</span>
                              {job.shortlisted_count} shortlisted
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                      <button
                        onClick={() => navigate('/recruiter/jobs')}
                        className="flex-1 md:flex-none px-4 py-2 border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-container-high transition-colors font-medium"
                      >
                        Manage
                      </button>
                      <button
                        onClick={() => navigate('/recruiter/screening')}
                        className="flex-1 md:flex-none px-4 py-2 bg-primary-container text-on-primary-container rounded-lg font-label-md text-label-md font-bold hover:bg-primary-container/90 transition-colors"
                      >
                        Screen Candidates
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Top Shortlisted Candidates */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Top Shortlisted Candidates</h3>
              <Link
                to="/recruiter/shortlisted"
                className="p-2 border border-outline-variant rounded-lg hover:bg-surface-container-low transition-colors flex items-center"
              >
                <span className="material-symbols-outlined text-on-surface-variant text-sm">filter_list</span>
              </Link>
            </div>

            {top_candidates.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <span className="material-symbols-outlined text-on-surface-variant text-4xl mb-3">person_search</span>
                <p className="text-on-surface-variant font-body-md text-sm mb-4">
                  No shortlisted candidates yet. Screen candidates and shortlist the best matches.
                </p>
                <button
                  onClick={() => navigate('/recruiter/screening')}
                  className="px-5 py-2 bg-primary text-on-primary rounded-lg font-label-md font-semibold text-sm hover:bg-primary/90 transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">fact_check</span>
                  Start Screening
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                      <th className="py-3 px-4 font-semibold">Candidate</th>
                      <th className="py-3 px-4 font-semibold">Predicted Role</th>
                      <th className="py-3 px-4 font-semibold">Match Score</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="font-body-md text-body-md text-on-surface">
                    {top_candidates.map((cand, idx) => (
                      <tr
                        key={cand.shortlist_id}
                        className="border-b border-outline-variant/50 hover:bg-surface-container-low/50 transition-colors"
                      >
                        <td className="py-4 px-4 font-medium">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center font-label-sm font-bold text-xs ${avatarColor(idx)}`}
                            >
                              {getInitials(cand.candidate_name)}
                            </div>
                            <div>
                              <div>{cand.candidate_name}</div>
                              <div className="text-[11px] text-on-surface-variant">{cand.job_title}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-on-surface-variant text-sm">{cand.predicted_role}</td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-full bg-surface-container-highest rounded-full h-2 max-w-[60px]">
                              <div
                                className="bg-primary h-2 rounded-full"
                                style={{ width: `${Math.min(cand.match_score, 100)}%` }}
                              ></div>
                            </div>
                            <span className="font-label-md text-label-md font-bold text-primary">
                              {cand.match_score.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <StatusBadge status={cand.status} />
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            onClick={() => navigate(`/recruiter/candidates/${cand.screening_id}`)}
                            className="text-primary hover:underline font-label-md text-label-md font-semibold"
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-gutter">
          {/* AI Screening CTA */}
          <section className="bg-primary-fixed/30 border border-primary-fixed rounded-xl p-6 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-primary-container rounded-full blur-3xl opacity-20"></div>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-4 relative z-10 flex items-center gap-2 font-bold">
              <span className="material-symbols-outlined text-primary">auto_awesome</span>
              AI Screening
            </h3>
            <div className="flex flex-col gap-3 mb-6 relative z-10">
              <div className="flex items-center gap-3 p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/50">
                <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[18px]">upload_file</span>
                </div>
                <span className="font-label-md text-label-md text-on-surface font-medium">Select a Job</span>
              </div>
              <div className="w-0.5 h-4 bg-outline-variant ml-7"></div>
              <div className="flex items-center gap-3 p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/50">
                <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[18px]">psychology</span>
                </div>
                <span className="font-label-md text-label-md text-on-surface font-medium">AI Analysis</span>
              </div>
              <div className="w-0.5 h-4 bg-outline-variant ml-7"></div>
              <div className="flex items-center gap-3 p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/50">
                <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[18px]">sort</span>
                </div>
                <span className="font-label-md text-label-md text-on-surface font-medium">Candidate Ranking</span>
              </div>
            </div>
            <button
              onClick={() => navigate('/recruiter/screening')}
              className="w-full py-3 bg-primary text-on-primary rounded-lg font-label-md text-label-md font-bold hover:bg-primary/90 transition-colors shadow-md relative z-10 flex items-center justify-center gap-2"
            >
              Start Screening <span className="material-symbols-outlined text-[18px]">play_arrow</span>
            </button>
          </section>

          {/* Score Distribution */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <h3 className="font-headline-md text-headline-md text-on-surface mb-6 font-bold">Score Distribution</h3>
            {totalForBuckets === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <span className="material-symbols-outlined text-on-surface-variant text-3xl mb-2">bar_chart</span>
                <p className="text-on-surface-variant font-label-sm text-sm">
                  No screening data yet. Run AI screening to see candidate score distribution.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {[
                  { label: '90–100% Match', key: '90_100', color: 'bg-primary' },
                  { label: '80–89% Match', key: '80_89', color: 'bg-primary/80' },
                  { label: '70–79% Match', key: '70_79', color: 'bg-primary/60' },
                  { label: 'Below 70%', key: 'below_70', color: 'bg-outline-variant' },
                ].map(({ label, key, color }) => {
                  const count = score_distribution[key];
                  const pct = bucketPct(count);
                  return (
                    <div key={key}>
                      <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant mb-1">
                        <span>{label}</span>
                        <span className="font-bold text-on-surface">{count}</span>
                      </div>
                      <div className="w-full bg-surface-container-highest rounded-full h-2">
                        <div
                          className={`${color} h-2 rounded-full transition-all duration-500`}
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent Activity */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <h3 className="font-headline-md text-headline-md text-on-surface mb-6 font-bold">Recent Activity</h3>
            {recent_activity.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <span className="material-symbols-outlined text-on-surface-variant text-3xl mb-2">history</span>
                <p className="text-on-surface-variant font-label-sm text-sm">
                  No activity yet. Create jobs, run screening, and shortlist candidates to see activity here.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {recent_activity.map((act, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div
                      className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${act.type === 'shortlist' ? 'bg-primary' : 'bg-secondary'}`}
                    ></div>
                    <div>
                      <p className="font-body-md text-body-md text-on-surface">{act.description}</p>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        {timeAgo(act.timestamp)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Quick Stats */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <h3 className="font-headline-md text-headline-md text-on-surface mb-4 font-bold">Job Overview</h3>
            <div className="flex flex-col gap-3">
              {[
                { label: 'Total Jobs', value: metrics.total_jobs, icon: 'work_history', color: 'text-primary' },
                { label: 'Active', value: metrics.active_jobs, icon: 'check_circle', color: 'text-green-600' },
                { label: 'Draft', value: metrics.draft_jobs, icon: 'draft', color: 'text-amber-600' },
                { label: 'Closed', value: metrics.closed_jobs, icon: 'cancel', color: 'text-on-surface-variant' },
                { label: 'Under Review', value: metrics.under_review, icon: 'pending', color: 'text-secondary' },
              ].map(({ label, value, icon, color }) => (
                <div key={label} className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-2">
                    <span className={`material-symbols-outlined text-[18px] ${color}`}>{icon}</span>
                    <span className="font-label-md text-label-md text-on-surface-variant">{label}</span>
                  </div>
                  <span className="font-label-md text-label-md font-bold text-on-surface">{value}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
