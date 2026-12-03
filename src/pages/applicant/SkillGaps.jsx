import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { API_URL } from '../../config';

export default function SkillGaps() {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState('all');
  const [resumes, setResumes] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const currentUser = (() => {
    try {
      return JSON.parse(sessionStorage.getItem("resumeai_user") || "null");
    } catch {
      return null;
    }
  })();

  // Check sessionStorage for current session resume only if it belongs to current user
  const sessionAnalysis = (() => {
    try {
      const a = JSON.parse(sessionStorage.getItem("resumeai_analysis") || "null");
      const u = JSON.parse(sessionStorage.getItem("resumeai_user") || "null");
      if (a && u && a.userId === u.id) {
        return a;
      }
      return null;
    } catch {
      return null;
    }
  })();

  // Check if job match / skill gap analysis was passed via location or session
  const jobMatchData = location.state || (() => {
    try {
      return JSON.parse(sessionStorage.getItem("resumeai_job_match") || "null");
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    async function fetchData() {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [resumesRes, analysesRes] = await Promise.all([
          fetch(`${API_URL}/resumes/my`, { method: "GET", headers }),
          fetch(`${API_URL}/analyses/my`, { method: "GET", headers }),
        ]);

        if (resumesRes.ok) {
          const data = await resumesRes.json();
          setResumes(Array.isArray(data) ? data : []);
        }
        if (analysesRes.ok) {
          const data = await analysesRes.json();
          setAnalyses(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Error fetching data for skill gap:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full flex flex-col items-center justify-center min-h-[450px]">
        <div className="relative w-12 h-12 mb-4">
          <div className="absolute inset-0 rounded-full border-4 border-surface-container-highest"></div>
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        </div>
        <p className="font-body-md text-on-surface-variant font-medium">Loading skill analysis...</p>
      </div>
    );
  }

  // Source of truth: only resumes returned by GET /resumes/my for this authenticated user
  const hasResume = resumes.length > 0;
  const activeResume = hasResume
    ? (sessionAnalysis && resumes.some(r => r.id === sessionAnalysis.resumeId) ? sessionAnalysis : resumes[0])
    : null;

  // STATE 1: User has no uploaded resume at all
  if (!hasResume) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full space-y-6">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-background">Skill Gap Analysis</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-2 max-w-3xl">
            Understand which skills you already have and what you need to improve for your target role.
          </p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-12 text-center flex flex-col items-center justify-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary-fixed-dim text-primary flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[32px]">query_stats</span>
          </div>
          <h3 className="font-headline-md text-xl font-bold text-on-surface mb-2">No Resume Uploaded</h3>
          <p className="font-body-md text-on-surface-variant max-w-md mb-6 text-sm">
            Upload your resume first. Our system will extract your skills and enable you to compare them against any target job opening.
          </p>
          <button
            onClick={() => navigate('/applicant/analysis')}
            className="bg-primary text-white font-label-md text-label-md font-semibold py-3 px-6 rounded-lg hover:bg-surface-tint transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">upload_file</span>
            Upload Resume
          </button>
        </div>
      </div>
    );
  }

  // Build skillsData from latest analysis if jobMatchData doesn't have it
  let resolvedJobMatchData = jobMatchData;
  if (!resolvedJobMatchData?.skillsData || resolvedJobMatchData.skillsData.length === 0) {
    // Try to load from latest analysis record that has skills_data or result_json.skills_data
    const latestWithSkills = analyses.find(a => {
      const s = a.result_json?.skills_data || a.skills_data;
      return Array.isArray(s) && s.length > 0;
    });
    if (latestWithSkills) {
      const sData = latestWithSkills.result_json?.skills_data || latestWithSkills.skills_data || [];
      const mSkills = latestWithSkills.result_json?.matched_skills || latestWithSkills.matched_skills || [];
      const misSkills = latestWithSkills.result_json?.missing_skills || latestWithSkills.missing_skills || [];
      resolvedJobMatchData = {
        ...resolvedJobMatchData,
        skillsData: sData,
        targetRole: latestWithSkills.result_json?.target_role || latestWithSkills.target_role,
        overallMatch: latestWithSkills.match_score,
        filename: latestWithSkills.filename,
        matched_skills: mSkills,
        missing_skills: misSkills,
      };
    }
  }

  // STATE 2: Resume exists, but no job description has been analyzed yet
  const hasJobComparison = !!resolvedJobMatchData?.skillsData && resolvedJobMatchData.skillsData.length > 0;

  if (!hasJobComparison) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full space-y-8 pb-20">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-background">Skill Gap Analysis</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-2 max-w-3xl">
            Understand which skills you already have and identify missing qualifications for your target role.
          </p>
        </div>

        {/* Active Resume Card */}
        <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between shadow-sm gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-primary-fixed-dim text-primary rounded-lg flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">psychology</span>
            </div>
            <div>
              <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Active Resume</div>
              <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
                {activeResume.predicted_role || activeResume.predictedRole || "Analyzed Resume"}
              </h2>
              <div className="font-body-md text-sm text-on-surface-variant flex items-center space-x-2 mt-1">
                <span className="material-symbols-outlined text-[16px]">description</span>
                <span>{activeResume.filename}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/applicant/job-matching')}
              className="px-5 py-2.5 bg-primary text-white rounded-lg font-label-md text-label-md font-semibold hover:bg-surface-tint transition-colors shadow-sm flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">handshake</span>
              Compare with Job Description
            </button>
          </div>
        </div>

        {/* Job Comparison Notice */}
        <div className="bg-surface-container-low border border-primary/20 rounded-2xl p-8 flex flex-col md:flex-row items-center gap-6">
          <div className="w-14 h-14 rounded-full bg-primary-fixed-dim text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[28px]">work_outline</span>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="font-headline-md text-lg font-bold text-on-surface mb-1">
              Job Description Comparison Required
            </h3>
            <p className="font-body-md text-sm text-on-surface-variant max-w-2xl">
              Skill gaps are calculated dynamically by comparing your resume qualifications against a specific job posting.
              Paste the requirements of the job you are targeting in Job Matching to evaluate required skills, matched skills, and critical gaps.
            </p>
          </div>
          <button
            onClick={() => navigate('/applicant/job-matching')}
            className="shrink-0 px-6 py-3 bg-primary text-white rounded-lg font-label-md text-label-md font-semibold hover:bg-surface-tint transition-colors shadow-sm"
          >
            Start Job Match
          </button>
        </div>

        {/* Real Status Metrics (Empty/Pending State) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Skills Required</span>
              <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
                <span className="material-symbols-outlined text-[20px]">list_alt</span>
              </div>
            </div>
            <div className="font-display text-3xl font-bold text-on-surface mb-1">—</div>
            <div className="font-label-sm text-xs text-on-surface-variant">Requires job posting</div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Skills Matched</span>
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                <span className="material-symbols-outlined text-[20px]">check_circle</span>
              </div>
            </div>
            <div className="font-display text-3xl font-bold text-on-surface mb-1">—</div>
            <div className="font-label-sm text-xs text-on-surface-variant">Requires job posting</div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Skills Missing</span>
              <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-700">
                <span className="material-symbols-outlined text-[20px]">warning</span>
              </div>
            </div>
            <div className="font-display text-3xl font-bold text-on-surface mb-1">—</div>
            <div className="font-label-sm text-xs text-on-surface-variant">Requires job posting</div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Skill Match Rate</span>
              <div className="w-10 h-10 rounded-full bg-primary-fixed-dim flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[20px]">analytics</span>
              </div>
            </div>
            <div className="font-display text-3xl font-bold text-primary mb-1">—</div>
            <div className="font-label-sm text-xs text-on-surface-variant">Computed during match</div>
          </div>
        </div>
      </div>
    );
  }

  // STATE 3: Real job comparison data is present
  const skillsData = resolvedJobMatchData.skillsData || [];
  const filteredSkills = skillsData.filter((s) => {
    if (activeTab === 'matched') return s.status === 'Matched';
    if (activeTab === 'missing') return s.status === 'Missing';
    return true;
  });

  const matchedCount = skillsData.filter((s) => s.status === 'Matched').length;
  const missingCount = skillsData.filter((s) => s.status === 'Missing').length;
  const matchRate = skillsData.length > 0 ? Math.round((matchedCount / skillsData.length) * 100) : 0;

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full space-y-8 pb-20">
      <div>
        <h1 className="font-headline-lg text-headline-lg text-on-background">Skill Gap Analysis</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-2 max-w-3xl">
          Detailed skill comparison between your resume and the target job description.
        </p>
      </div>

      {/* Target Job Card */}
      <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between shadow-sm gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-surface-container-high rounded-lg flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[24px]">work</span>
          </div>
          <div>
            <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Target Position</div>
            <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
              {resolvedJobMatchData?.targetRole || activeResume?.predicted_role || "Target Role"}
            </h2>
            <div className="font-body-md text-sm text-on-surface-variant flex items-center space-x-2 mt-1">
              <span className="material-symbols-outlined text-[16px]">description</span>
              <span>{activeResume?.filename}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-6">
          {resolvedJobMatchData?.overallMatch !== undefined && (
            <div className="text-right">
              <div className="font-display text-3xl font-bold text-primary">{resolvedJobMatchData.overallMatch}%</div>
              <div className="font-label-sm text-label-sm text-on-surface-variant">Overall Match</div>
            </div>
          )}
          <button
            onClick={() => navigate('/applicant/job-matching')}
            className="px-4 py-2 bg-surface border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-container-low transition-colors"
          >
            Change Job
          </button>
        </div>
      </div>

      {/* Real Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 shadow-sm border-l-4 border-l-surface-container-high">
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Skills Required</span>
            <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant">
              <span className="material-symbols-outlined text-[20px]">list_alt</span>
            </div>
          </div>
          <div className="font-display text-3xl font-bold text-on-surface mb-1">{skillsData.length}</div>
          <div className="font-label-md text-label-md text-on-surface-variant">From job posting</div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 shadow-sm border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Skills Matched</span>
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
            </div>
          </div>
          <div className="font-display text-3xl font-bold text-on-surface mb-1">{matchedCount}</div>
          <div className="font-label-md text-label-md text-on-surface-variant">Present in resume</div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 shadow-sm border-l-4 border-l-rose-500">
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Skills Missing</span>
            <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-700">
              <span className="material-symbols-outlined text-[20px]">warning</span>
            </div>
          </div>
          <div className="font-display text-3xl font-bold text-on-surface mb-1">{missingCount}</div>
          <div className="font-label-md text-label-md text-on-surface-variant">Gaps to address</div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 shadow-sm border-l-4 border-l-primary">
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Skill Match Rate</span>
            <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[20px]">analytics</span>
            </div>
          </div>
          <div className="font-display text-3xl font-bold text-primary mb-1">{matchRate}%</div>
          <div className="font-label-md text-label-md text-on-surface-variant">Skill coverage</div>
        </div>
      </div>

      {/* Detailed Skill Breakdown Table */}
      <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-headline-md text-[18px] font-bold text-on-surface">Skill Breakdown</h3>
            <p className="font-label-sm text-label-sm text-on-surface-variant">Calculated mapping against job requirements</p>
          </div>
          <div className="flex items-center gap-2">
            {['all', 'matched', 'missing'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
                  activeTab === tab
                    ? 'bg-primary text-white'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container/50 border-b border-outline-variant/30 text-xs uppercase font-semibold text-on-surface-variant">
                <th className="px-6 py-3.5">Skill Name</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20 text-sm">
              {filteredSkills.map((s, idx) => (
                <tr key={idx} className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-on-surface">{s.name}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        s.status === 'Matched'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {s.status === 'Matched' ? 'check_circle' : 'cancel'}
                      </span>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-xs text-on-surface-variant">
                    {s.status === 'Matched' ? 'Found in resume text' : 'Missing from resume text'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
