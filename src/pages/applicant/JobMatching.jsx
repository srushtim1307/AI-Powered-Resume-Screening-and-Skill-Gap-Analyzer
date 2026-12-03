import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL, getFriendlyApiError, isReadOnlyDemoUser } from '../../config';

export default function JobMatching() {
  const navigate = useNavigate();
  const isReadOnlyDemo = isReadOnlyDemoUser();

  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [matchScore, setMatchScore] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [currentState, setCurrentState] = useState('state-1');
  const [jobDescription, setJobDescription] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [matchedSkills, setMatchedSkills] = useState([]);
  const [missingSkills, setMissingSkills] = useState([]);
  const [skillsData, setSkillsData] = useState([]);
  const [tfidfScore, setTfidfScore] = useState(null);
  const [requiredCoverage, setRequiredCoverage] = useState(null);
  const [matchLabel, setMatchLabel] = useState('');

  const currentUser = (() => {
    try {
      return JSON.parse(sessionStorage.getItem("resumeai_user") || "null");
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
        const response = await fetch(`${API_URL}/resumes/my`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          const items = Array.isArray(data) ? data : [];
          setResumes(items);
          if (items.length > 0) {
            setSelectedResumeId(items[0].id);
          }
        }
      } catch (err) {
        console.error("Error fetching resumes for job matching:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchResumes();
  }, []);

  const selectedResume = resumes.find((r) => r.id === selectedResumeId) || (resumes.length > 0 ? resumes[0] : null);

  const handleStartAnalysis = async () => {
    if (!selectedResume || !selectedResume.resume_text) {
      setErrorMsg('No resume selected or resume text is missing. Please select or upload a resume.');
      return;
    }
    if (!jobDescription.trim()) {
      setErrorMsg('Please enter or paste a job description.');
      return;
    }

    const token = sessionStorage.getItem("access_token");
    if (!token) {
      setErrorMsg('Your session has expired. Please log in again.');
      return;
    }

    setErrorMsg('');
    setCurrentState('state-2');

    try {
      const payload = {
        resume_id: selectedResume.id,
        resume_text: selectedResume.resume_text,
        job_description: jobDescription,
        target_role: targetRole || selectedResume.predicted_role,
      };

      const response = await fetch(`${API_URL}/match-resume`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `Server responded with HTTP ${response.status}`);
      }

      const data = await response.json();
      const score = data.match_score;

      if (typeof score !== 'number' || !isFinite(score) || score < 0 || score > 100) {
        throw new Error('Invalid match score returned from server');
      }

      setMatchScore(score);
      setTfidfScore(data.tfidf_score);
      setRequiredCoverage(data.required_coverage);
      setMatchLabel(data.match_label);
      const mSkills = data.matched_skills || [];
      const misSkills = data.missing_skills || [];
      const sData = data.skills_data || [];
      setMatchedSkills(mSkills);
      setMissingSkills(misSkills);
      setSkillsData(sData);

      // Save match result for this user session
      sessionStorage.setItem("resumeai_job_match", JSON.stringify({
        userId: currentUser?.id,
        analysisId: data.analysis_id,
        resumeId: selectedResume.id,
        filename: selectedResume.filename,
        targetRole: data.target_role || targetRole || selectedResume.predicted_role,
        match_score: score,
        overallMatch: score,
        tfidf_score: data.tfidf_score,
        required_coverage: data.required_coverage,
        match_label: data.match_label,
        skillsData: sData,
        matched_skills: mSkills,
        missing_skills: misSkills,
        skill_coverage: data.skill_coverage || 0,
        job_description: jobDescription,
      }));

      setCurrentState('state-3');
    } catch (err) {
      console.error(err);
      setErrorMsg(getFriendlyApiError(err, 'Failed to compute job match. Please try again.'));
      setCurrentState('state-1');
    }
  };

  if (loading) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full flex flex-col items-center justify-center min-h-[450px]">
        <div className="relative w-12 h-12 mb-4">
          <div className="absolute inset-0 rounded-full border-4 border-surface-container-highest"></div>
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        </div>
        <p className="font-body-md text-on-surface-variant font-medium">Loading your resumes...</p>
      </div>
    );
  }

  // EMPTY STATE: User has zero resumes uploaded
  if (resumes.length === 0) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full space-y-6">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-background">Job Matching</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2">
            See how well your resume matches a specific job opportunity.
          </p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-12 text-center flex flex-col items-center justify-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary-fixed-dim text-primary flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[32px]">handshake</span>
          </div>
          <h3 className="font-headline-md text-xl font-bold text-on-surface mb-2">No Resumes Uploaded Yet</h3>
          <p className="font-body-md text-on-surface-variant max-w-md mb-6 text-sm">
            Upload your resume first before matching against job postings. Our AI will compute your match percentage and analyze requirement alignment.
          </p>
          <button
            onClick={() => navigate('/applicant/analysis')}
            className="bg-primary text-white font-label-md text-label-md font-semibold py-3 px-6 rounded-lg hover:bg-surface-tint transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">upload_file</span>
            Upload Your Resume
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full pb-20">
      {/* ========================================== */}
      {/* STATE 1: INPUT                             */}
      {/* ========================================== */}
      {currentState === 'state-1' && (
        <div className="space-y-xl">
          <div>
            <h1 className="font-headline-lg text-headline-lg text-on-background">Job Matching</h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-2">
              See how well your resume matches a specific job opportunity.
            </p>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center flex-wrap gap-y-2">
            <div className="flex items-center text-primary">
              <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-md font-bold mr-sm text-sm">
                <span className="material-symbols-outlined text-[16px]">check</span>
              </div>
              <span className="font-label-md text-label-md font-semibold">01 Resume</span>
            </div>
            <div className="w-12 md:w-16 h-px bg-primary mx-sm"></div>
            <div className="flex items-center text-primary">
              <div className="w-8 h-8 rounded-full border-2 border-primary text-primary flex items-center justify-center font-label-md font-bold mr-sm text-sm">02</div>
              <span className="font-label-md text-label-md font-semibold">Job Description</span>
            </div>
            <div className="w-12 md:w-16 h-px bg-outline-variant mx-sm"></div>
            <div className="flex items-center text-outline">
              <div className="w-8 h-8 rounded-full border-2 border-outline-variant text-outline flex items-center justify-center font-label-md font-bold mr-sm text-sm">03</div>
              <span className="font-label-md text-label-md">Match Results</span>
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 bg-error-container/40 border border-error text-error rounded-xl text-sm font-medium flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            {/* Left Column: Job Description */}
            <div className="lg:col-span-8 space-y-gutter">
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
                <div className="flex justify-between items-center mb-md pb-md border-b border-outline-variant/50">
                  <h3 className="font-headline-md text-headline-md text-on-background text-[20px]">Job Description</h3>
                </div>
                <div className="mb-md">
                  <label className="block font-label-md text-label-md text-on-surface-variant mb-sm">Paste Job Description</label>
                  <textarea
                    className="w-full h-64 p-md rounded-lg border border-outline-variant bg-surface focus:ring-2 focus:ring-primary focus:border-primary resize-none font-body-md text-on-surface text-sm"
                    placeholder="Paste the job description here... Example requirements: Python, SQL, REST APIs, 3+ years experience."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  ></textarea>
                </div>
                <div>
                  <label className="block font-label-md text-label-md text-on-surface-variant mb-sm">Target Role Type (Optional)</label>
                  <select
                    className="w-full p-sm rounded-lg border border-outline-variant bg-surface focus:ring-2 focus:ring-primary focus:border-primary font-body-md text-on-surface text-sm"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                  >
                    <option value="">Select or use predicted role...</option>
                    <option value="Software Engineer">Software Engineer</option>
                    <option value="Data Scientist">Data Scientist</option>
                    <option value="Project Manager">Project Manager</option>
                    <option value="Full Stack Developer">Full Stack Developer</option>
                    <option value="DevOps Engineer">DevOps Engineer</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right Column: User's Selected Resume */}
            <div className="lg:col-span-4 space-y-gutter">
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
                <h3 className="font-headline-md text-headline-md text-on-background text-[20px] mb-md pb-md border-b border-outline-variant/50">Selected Resume</h3>

                {/* Multiple Resumes Selector if user has > 1 */}
                {resumes.length > 1 && (
                  <div className="mb-4">
                    <label className="block font-label-sm text-xs text-on-surface-variant mb-1 font-semibold uppercase">Choose from your resumes</label>
                    <select
                      className="w-full p-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-on-surface focus:ring-2 focus:ring-primary"
                      value={selectedResume?.id}
                      onChange={(e) => setSelectedResumeId(Number(e.target.value))}
                    >
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.filename} ({r.predicted_role || 'Resume'})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex items-start space-x-md bg-surface-container-low p-md rounded-lg border border-outline-variant/50 mb-lg">
                  <div className="bg-primary-container/10 p-sm rounded text-primary shrink-0">
                    <span className="material-symbols-outlined">description</span>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="font-label-md text-label-md text-on-background font-semibold truncate" title={selectedResume?.filename}>
                      {selectedResume?.filename}
                    </p>
                    <p className="text-xs text-primary font-medium mt-0.5 truncate">
                      {selectedResume?.predicted_role || "Predicted Role"}
                    </p>
                    <div className="flex items-center mt-1">
                      <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">Ready for matching</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/applicant/analysis')}
                  className="w-full py-sm px-md border border-outline text-on-surface font-label-md text-label-md rounded-lg hover:bg-surface-container-low transition-colors font-medium text-sm"
                >
                  Upload New Resume
                </button>
              </div>

              {/* Action Card */}
              <div className="bg-primary-container/5 rounded-xl border border-primary-container/20 p-lg text-center">
                <span className="material-symbols-outlined text-primary text-[48px] mb-md">auto_awesome</span>
                <h4 className="font-headline-md text-headline-md text-[18px] mb-sm text-on-background font-semibold">Ready to Analyze</h4>
                <p className="font-body-md text-body-md text-on-surface-variant mb-lg text-sm">
                  Our model compares your selected resume against the provided job description to compute a real match percentage.
                </p>
                <button
                  onClick={handleStartAnalysis}
                  disabled={isReadOnlyDemo}
                  className="w-full bg-primary text-white font-label-md text-label-md rounded-lg py-md px-md flex items-center justify-center space-x-sm hover:opacity-90 transition-opacity shadow-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined">analytics</span>
                  <span>{isReadOnlyDemo ? 'Disabled (Read-Only Demo)' : 'Analyze Job Match'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* STATE 2: PROCESSING                        */}
      {/* ========================================== */}
      {currentState === 'state-2' && (
        <div className="flex flex-col items-center justify-center min-h-[500px] max-w-2xl mx-auto text-center py-12">
          <div className="relative w-32 h-32 mb-xl">
            <div className="absolute inset-0 rounded-full border-4 border-surface-container-highest"></div>
            <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-[40px]">auto_awesome</span>
            </div>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-background mb-md">Analyzing Job Match...</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mb-xl">
            Computing TF-IDF cosine similarity between {selectedResume?.filename} and the job requirements.
          </p>
        </div>
      )}

      {/* ========================================== */}
      {/* STATE 3: RESULTS                           */}
      {/* ========================================== */}
      {currentState === 'state-3' && (
        <div className="space-y-xl">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-xl">
            <div>
              <h1 className="font-headline-lg text-headline-lg text-on-background">Your Job Match</h1>
              <p className="font-body-md text-body-md text-on-surface-variant mt-2">
                Alignment between {selectedResume?.filename} and this job opportunity.
              </p>
            </div>
            <div className="flex space-x-sm">
              <button
                onClick={() => {
                  setMatchScore(null);
                  setMatchedSkills([]);
                  setMissingSkills([]);
                  setSkillsData([]);
                  setCurrentState('state-1');
                }}
                className="px-md py-sm border border-outline text-on-surface font-label-md text-label-md rounded-lg hover:bg-surface-container-low transition-colors"
              >
                Analyze Another Job
              </button>
              <button
                onClick={() => navigate('/applicant/skill-gaps', {
                  state: {
                    skillsData: skillsData.length > 0 ? skillsData : [
                      ...matchedSkills.map(s => ({ name: s.charAt(0).toUpperCase() + s.slice(1), status: 'Matched' })),
                      ...missingSkills.map(s => ({ name: s.charAt(0).toUpperCase() + s.slice(1), status: 'Missing' })),
                    ],
                    targetRole: targetRole || selectedResume?.predicted_role,
                    overallMatch: matchScore,
                    filename: selectedResume?.filename,
                  },
                })}
                className="px-md py-sm bg-primary text-white font-label-md text-label-md rounded-lg hover:bg-surface-tint transition-colors font-semibold"
              >
                View Skill Gaps
              </button>
            </div>
          </div>

          {/* Main Match Card */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter mb-xl">
            <div className="col-span-12 md:col-span-6 bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm flex flex-col items-center justify-center text-center">
              <h3 className="font-headline-md text-headline-md text-[18px] text-on-background mb-lg self-start w-full border-b border-outline-variant/50 pb-sm text-left font-bold">
                Overall Match Score
              </h3>
              <div className="relative w-40 h-40 flex items-center justify-center my-4">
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
                    strokeDashoffset={276 - (276 * (matchScore || 0)) / 100}
                    strokeLinecap="round"
                  ></circle>
                </svg>
                <div className="absolute text-center">
                  <span className="text-4xl font-bold text-primary font-display">{Math.round(matchScore)}%</span>
                </div>
              </div>
              <div className="mt-md w-full">
                <span
                  className={`inline-block px-3 py-1 rounded-full font-label-sm text-xs font-semibold mb-2 ${
                    matchScore >= 75
                      ? 'bg-green-100 text-green-800'
                      : matchScore >= 50
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {matchLabel || (matchScore >= 75 ? 'Strong Match' : matchScore >= 50 ? 'Moderate Match' : 'Low Match')}
                </span>
                <p className="font-body-md text-on-surface-variant text-sm mb-3">
                  {matchScore >= 75
                    ? 'Your resume shows strong alignment with the required skills and competencies.'
                    : matchScore >= 50
                    ? 'Your profile shares several key qualifications with opportunities to tailor your resume.'
                    : 'Consider tailoring your resume to emphasize the specific skills requested in this role.'}
                </p>

                {/* Score breakdown */}
                {tfidfScore !== null && (
                  <div className="pt-3 border-t border-outline-variant/30 text-left space-y-1.5 text-xs">
                    <div className="flex justify-between text-on-surface-variant">
                      <span>Required Skills Coverage</span>
                      <strong className="text-on-surface">{Math.round(requiredCoverage || 0)}%</strong>
                    </div>
                    <div className="flex justify-between text-on-surface-variant">
                      <span>Text Similarity (TF-IDF)</span>
                      <strong className="text-on-surface">{Math.round(tfidfScore || 0)}%</strong>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="col-span-12 md:col-span-6 flex flex-col gap-gutter">
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-headline-md text-[18px] text-on-background font-bold mb-3">Analysis Metadata</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between py-2 border-b border-outline-variant/30">
                      <span className="text-on-surface-variant">Matched Resume</span>
                      <span className="font-semibold text-on-surface">{selectedResume?.filename}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-outline-variant/30">
                      <span className="text-on-surface-variant">Target Role</span>
                      <span className="font-semibold text-on-surface">{targetRole || selectedResume?.predicted_role || 'General Match'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-outline-variant/30">
                      <span className="text-on-surface-variant">Scoring Model</span>
                      <span className="font-semibold text-on-surface">Hybrid v2 (Skills + TF-IDF)</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-outline-variant/30 flex gap-3">
                  <button
                    onClick={() => navigate('/applicant/skill-gaps', {
                      state: {
                        skillsData: skillsData.length > 0 ? skillsData : [
                          ...matchedSkills.map(s => ({ name: s.charAt(0).toUpperCase() + s.slice(1), status: 'Matched' })),
                          ...missingSkills.map(s => ({ name: s.charAt(0).toUpperCase() + s.slice(1), status: 'Missing' })),
                        ],
                        targetRole: targetRole || selectedResume?.predicted_role,
                        overallMatch: matchScore,
                        filename: selectedResume?.filename,
                      },
                    })}
                    className="flex-1 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-surface-tint transition-colors text-center"
                  >
                    View Skill Gaps
                  </button>
                  <button
                    onClick={() => navigate('/applicant/recommendations')}
                    className="flex-1 py-2.5 bg-surface-container-low text-primary text-sm font-semibold rounded-lg border border-outline-variant hover:bg-surface-container transition-colors text-center"
                  >
                    AI Recommendations
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Skill Chips — Matched & Missing */}
          {(matchedSkills.length > 0 || missingSkills.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
              {matchedSkills.length > 0 && (
                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
                  <h4 className="font-headline-md text-[16px] font-bold text-on-surface mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[20px] text-green-600">check_circle</span>
                    Matched Skills
                    <span className="ml-auto bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded-full">{matchedSkills.length}</span>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {matchedSkills.map((s, i) => (
                      <span key={i} className="bg-green-50 border border-green-200 text-green-800 text-xs font-medium px-2.5 py-1 rounded-full">
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {missingSkills.length > 0 && (
                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
                  <h4 className="font-headline-md text-[16px] font-bold text-on-surface mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[20px] text-red-500">warning</span>
                    Missing Skills
                    <span className="ml-auto bg-red-100 text-red-800 text-xs font-semibold px-2 py-0.5 rounded-full">{missingSkills.length}</span>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {missingSkills.map((s, i) => (
                      <span key={i} className="bg-red-50 border border-red-200 text-red-800 text-xs font-medium px-2.5 py-1 rounded-full">
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
