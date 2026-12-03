import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../config';

export default function Recommendations() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentUser = (() => {
    try {
      return JSON.parse(sessionStorage.getItem("resumeai_user") || "null");
    } catch {
      return null;
    }
  })();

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

  const jobMatchData = (() => {
    try {
      return JSON.parse(sessionStorage.getItem("resumeai_job_match") || "null");
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    async function fetchResumes() {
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
        console.error("Error fetching data for recommendations:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchResumes();
  }, []);

  if (loading) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full flex flex-col items-center justify-center min-h-[450px]">
        <div className="relative w-12 h-12 mb-4">
          <div className="absolute inset-0 rounded-full border-4 border-surface-container-highest"></div>
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        </div>
        <p className="font-body-md text-on-surface-variant font-medium">Loading recommendations...</p>
      </div>
    );
  }

  // Source of truth: only resumes returned by GET /resumes/my for this authenticated user
  const hasResume = resumes.length > 0;
  const activeResume = hasResume
    ? (sessionAnalysis && resumes.some(r => r.id === sessionAnalysis.resumeId) ? sessionAnalysis : resumes[0])
    : null;

  // STATE 1: Empty state for user with no analyzed resume
  if (!hasResume) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full space-y-6">
        <div className="space-y-sm">
          <div className="flex items-center gap-sm mb-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-container/20 text-primary font-bold text-label-sm font-label-sm border border-primary-container/30">
              <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
              AI-Powered Insights
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">Recommendations</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
            Personalized career suggestions generated from your resume analysis.
          </p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-12 text-center flex flex-col items-center justify-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary-fixed-dim text-primary flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[32px]">auto_awesome</span>
          </div>
          <h3 className="font-headline-md text-xl font-bold text-on-surface mb-2">No Resume Analyzed Yet</h3>
          <p className="font-body-md text-on-surface-variant max-w-md mb-6 text-sm">
            Upload your resume to generate actionable recommendations tailored to your predicted role, core strengths, and career opportunities.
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

  // STATE 2: Resume exists — generate recommendations from actual analysis results
  const predictedRole = activeResume.predicted_role || activeResume.predictedRole || "Target Role";
  const filename = activeResume.filename || "Resume Document";
  const confidence = activeResume.confidence;
  const matchScore = jobMatchData?.match_score;

  // Real recommendations tailored to the actual predicted role and profile
  const effectiveJobMatch = jobMatchData || (analyses.length > 0 ? {
    match_score: analyses[0].match_score,
    overallMatch: analyses[0].match_score,
    targetRole: analyses[0].result_json?.target_role || analyses[0].target_role,
    missing_skills: analyses[0].result_json?.missing_skills || analyses[0].missing_skills || [],
    matched_skills: analyses[0].result_json?.matched_skills || analyses[0].matched_skills || [],
  } : null);

  const missingSkillsList = effectiveJobMatch?.missing_skills || [];
  const hasSkillGaps = missingSkillsList.length > 0;
  const topMissingSkills = missingSkillsList.slice(0, 3).map(s => s.charAt(0).toUpperCase() + s.slice(1));

  const priorities = [
    ...(hasSkillGaps ? [{
      id: 0,
      title: "Bridge Your Skill Gaps",
      tag: "High Priority",
      tagColor: "bg-error/10 text-error",
      borderColor: "bg-error",
      icon: "trending_up",
      description: `Your latest job analysis found ${missingSkillsList.length} skill gap${missingSkillsList.length > 1 ? 's' : ''}. Focus on acquiring: ${topMissingSkills.join(', ')}${missingSkillsList.length > 3 ? ' and more' : ''}. Consider online courses, certifications, or hands-on projects to close these gaps.`,
      actionLabel: "View Skill Gaps",
      action: () => navigate('/applicant/skill-gaps'),
    }] : []),
    {
      id: 1,
      title: `Optimize Profile for ${predictedRole}`,
      tag: "High Priority",
      tagColor: "bg-primary-container/20 text-primary",
      borderColor: "bg-primary",
      icon: "psychology",
      description: `Your resume was classified as ${predictedRole}. Align your summary and experience bullet points to highlight competencies specific to this role.`,
      actionLabel: "View Analysis Results",
      action: () => navigate('/applicant/analysis/results'),
    },
    {
      id: 2,
      title: "Evaluate Job Fit & Skill Coverage",
      tag: hasSkillGaps ? "Medium Priority" : "High Priority",
      tagColor: hasSkillGaps ? "bg-secondary-fixed text-secondary" : "bg-error/10 text-error",
      borderColor: hasSkillGaps ? "bg-secondary" : "bg-error",
      icon: "work_outline",
      description: hasSkillGaps
        ? `You matched ${Math.round(effectiveJobMatch.match_score || effectiveJobMatch.overallMatch || 0)}% with the last analyzed job. Run another job match to track your improvement as you acquire new skills.`
        : `Paste target job descriptions into Job Matching to compute your actual match percentage and uncover specific skill requirements.`,
      actionLabel: "Open Job Matching",
      action: () => navigate('/applicant/job-matching'),
    },
    {
      id: 3,
      title: "Quantify Impact with Measurable Outcomes",
      tag: "Medium Priority",
      tagColor: "bg-secondary-fixed text-secondary",
      borderColor: "bg-secondary",
      icon: "trending_up",
      description: "Strengthen your experience section with clear metrics (e.g. percentages, team sizes, project deliverables) to demonstrate concrete achievements.",
      actionLabel: "Explore Skill Gaps",
      action: () => navigate('/applicant/skill-gaps'),
    },
  ];

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full space-y-xl pb-20">
      {/* Page Header */}
      <div className="space-y-sm">
        <div className="flex items-center gap-sm mb-xs">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-container/20 text-primary font-bold text-label-sm font-label-sm border border-primary-container/30">
            <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
            AI-Powered Insights
          </span>
        </div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">Recommendations</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
          Actionable suggestions based on your resume analysis and machine learning classification.
        </p>
      </div>

      {/* Profile Summary Card */}
      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant/50 shadow-sm p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-3 flex-1">
          <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider font-semibold">Active Analysis Profile</h2>
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <div>
              <p className="font-label-sm text-xs text-on-surface-variant mb-1">Predicted Role</p>
              <p className="font-headline-md text-lg font-bold text-primary">{predictedRole}</p>
            </div>
            <div className="h-10 w-px bg-outline-variant/30 hidden md:block"></div>
            <div>
              <p className="font-label-sm text-xs text-on-surface-variant mb-1">Document</p>
              <p className="font-headline-md text-lg font-semibold text-on-surface truncate max-w-[200px]" title={filename}>
                {filename}
              </p>
            </div>
            <div className="h-10 w-px bg-outline-variant/30 hidden md:block"></div>
            <div>
              <p className="font-label-sm text-xs text-on-surface-variant mb-1">Model Confidence</p>
              <p className="font-headline-md text-lg font-semibold text-on-surface">
                {confidence ? `${confidence}%` : "Confirmed"}
              </p>
            </div>
            <div className="h-10 w-px bg-outline-variant/30 hidden md:block"></div>
            <div>
              <p className="font-label-sm text-xs text-on-surface-variant mb-1">Job Match Score</p>
              <p className="font-headline-md text-lg font-semibold text-primary">
                {matchScore !== undefined ? `${matchScore}%` : "—"}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={() => navigate('/applicant/job-matching')}
          className="whitespace-nowrap px-4 py-2.5 bg-primary text-white rounded-lg font-label-md text-sm font-semibold hover:bg-surface-tint transition-colors shadow-sm flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">handshake</span>
          Match with Job
        </button>
      </section>

      {/* Top Priorities Grid */}
      <div className="space-y-4">
        <div>
          <h2 className="font-headline-md text-xl font-bold text-on-surface">Recommended Actions</h2>
          <p className="font-body-md text-sm text-on-surface-variant">Focus on these priorities to improve your role positioning and application outcomes.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {priorities.map((item) => (
            <div
              key={item.id}
              className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between"
            >
              <div className={`absolute left-0 top-0 bottom-0 w-1 ${item.borderColor}`}></div>
              <div className="pl-2">
                <div className="flex justify-between items-start mb-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${item.tagColor}`}>
                    {item.tag}
                  </span>
                  <span className="material-symbols-outlined text-outline-variant text-[20px]">{item.icon}</span>
                </div>
                <h3 className="font-headline-md text-base font-bold text-on-surface mb-2">{item.title}</h3>
                <p className="font-body-md text-xs text-on-surface-variant leading-relaxed mb-4">
                  {item.description}
                </p>
              </div>
              <button
                onClick={item.action}
                className="w-full text-center py-2 bg-surface text-primary border border-outline-variant/50 rounded-lg font-label-md text-xs font-semibold hover:bg-surface-container-low transition-colors"
              >
                {item.actionLabel}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Next Steps Guide */}
      <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary-fixed-dim text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[24px]">explore</span>
          </div>
          <div>
            <h4 className="font-label-md text-base font-bold text-on-surface mb-1">
              Want to see target skill gaps?
            </h4>
            <p className="font-body-md text-xs text-on-surface-variant max-w-xl">
              Compare your resume against any job description in Job Matching to get an exact percentage match and view missing technical skills.
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/applicant/job-matching')}
          className="shrink-0 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-surface-tint transition-colors shadow-sm"
        >
          Open Job Matching
        </button>
      </div>
    </div>
  );
}
