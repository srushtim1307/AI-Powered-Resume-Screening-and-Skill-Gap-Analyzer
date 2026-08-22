import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function JobMatching() {
  const navigate = useNavigate();
  const [currentState, setCurrentState] = useState('state-1');
  const [jobDescription, setJobDescription] = useState('');
  const [targetRole, setTargetRole] = useState('');

  const handleStartAnalysis = () => {
    setCurrentState('state-2');
    setTimeout(() => {
      setCurrentState('state-3');
    }, 1200);
  };

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full pb-20">
      {/* State Toggles (Quick Access for testing/demo) */}
      <div className="fixed bottom-4 right-4 bg-surface p-sm rounded-lg shadow-lg border border-outline-variant z-50 flex items-center space-x-sm">
        <span className="text-xs font-semibold text-on-surface-variant mr-1">Demo States:</span>
        <button
          className={`px-sm py-xs text-label-sm rounded transition-colors ${
            currentState === 'state-1' ? 'bg-primary text-white font-bold' : 'bg-surface-container-low hover:bg-surface-container-highest'
          }`}
          onClick={() => setCurrentState('state-1')}
        >
          1. Input
        </button>
        <button
          className={`px-sm py-xs text-label-sm rounded transition-colors ${
            currentState === 'state-2' ? 'bg-primary text-white font-bold' : 'bg-surface-container-low hover:bg-surface-container-highest'
          }`}
          onClick={() => setCurrentState('state-2')}
        >
          2. Analyzing
        </button>
        <button
          className={`px-sm py-xs text-label-sm rounded transition-colors ${
            currentState === 'state-3' ? 'bg-primary text-white font-bold' : 'bg-surface-container-low hover:bg-surface-container-highest'
          }`}
          onClick={() => setCurrentState('state-3')}
        >
          3. Results
        </button>
      </div>

      {/* ========================================== */}
      {/* STATE 1: EMPTY / INPUT                     */}
      {/* ========================================== */}
      {currentState === 'state-1' && (
        <div className="space-y-xl">
          <div>
            <h1 className="font-headline-lg text-headline-lg text-on-background">Job Matching</h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-2">See how well your resume matches a specific job opportunity.</p>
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            {/* Left Column */}
            <div className="lg:col-span-8 space-y-gutter">
              {/* Job Description Card */}
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
                <div className="flex justify-between items-center mb-md pb-md border-b border-outline-variant/50">
                  <h3 className="font-headline-md text-headline-md text-on-background text-[20px]">Job Description</h3>
                  <button className="flex items-center space-x-xs text-primary font-label-sm hover:opacity-80">
                    <span className="material-symbols-outlined text-[18px]">upload_file</span>
                    <span>Upload Job Description</span>
                  </button>
                </div>
                <div className="mb-md">
                  <label className="block font-label-md text-label-md text-on-surface-variant mb-sm">Paste Job Description</label>
                  <textarea
                    className="w-full h-64 p-md rounded-lg border border-outline-variant bg-surface focus:ring-2 focus:ring-primary focus:border-primary resize-none font-body-md text-on-surface"
                    placeholder="Paste the job description here... Example requirements: Python, SQL, REST APIs, 3+ years experience."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  ></textarea>
                </div>
                <div>
                  <label className="block font-label-md text-label-md text-on-surface-variant mb-sm">Target Role Type</label>
                  <select
                    className="w-full p-sm rounded-lg border border-outline-variant bg-surface focus:ring-2 focus:ring-primary focus:border-primary font-body-md text-on-surface"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                  >
                    <option value="">Select a role...</option>
                    <option value="se">Software Engineer</option>
                    <option value="ds">Data Scientist</option>
                    <option value="pm">Product Manager</option>
                    <option value="ux">UX Designer</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-4 space-y-gutter">
              {/* Resume Card */}
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
                <h3 className="font-headline-md text-headline-md text-on-background text-[20px] mb-md pb-md border-b border-outline-variant/50">Selected Resume</h3>
                <div className="flex items-start space-x-md bg-surface-container-low p-md rounded-lg border border-outline-variant/50 mb-lg">
                  <div className="bg-primary-container/10 p-sm rounded text-primary">
                    <span className="material-symbols-outlined">description</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-label-md text-label-md text-on-background font-semibold">Alex_Johnson_Resume.pdf</p>
                    <div className="flex items-center mt-1">
                      <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">Ready for analysis</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/applicant/analysis')}
                  className="w-full py-sm px-md border border-outline text-on-surface font-label-md text-label-md rounded-lg hover:bg-surface-container-low transition-colors font-medium"
                >
                  Change Resume
                </button>
              </div>

              {/* Action Card */}
              <div className="bg-primary-container/5 rounded-xl border border-primary-container/20 p-lg text-center">
                <span className="material-symbols-outlined text-primary text-[48px] mb-md">auto_awesome</span>
                <h4 className="font-headline-md text-headline-md text-[18px] mb-sm text-on-background font-semibold">Ready to Analyze</h4>
                <p className="font-body-md text-body-md text-on-surface-variant mb-lg text-sm">
                  Our AI will compare your resume against the provided job description to highlight matches and gaps.
                </p>
                <button
                  onClick={handleStartAnalysis}
                  className="w-full bg-primary text-white font-label-md text-label-md rounded-lg py-md px-md flex items-center justify-center space-x-sm hover:opacity-90 transition-opacity shadow-sm font-semibold"
                >
                  <span className="material-symbols-outlined">analytics</span>
                  <span>Analyze Job Match</span>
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
          <h2 className="font-headline-lg text-headline-lg text-on-background mb-md">Analyzing Your Match...</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mb-xl">Our AI is currently reviewing your resume against the job requirements.</p>
          <div className="w-full max-w-md bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm text-left">
            <ul className="space-y-md">
              <li className="flex items-center space-x-md text-on-background">
                <span className="material-symbols-outlined text-green-600">check_circle</span>
                <span className="font-label-md text-label-md">Reading resume</span>
              </li>
              <li className="flex items-center space-x-md text-on-background">
                <span className="material-symbols-outlined text-green-600">check_circle</span>
                <span className="font-label-md text-label-md">Analyzing job description</span>
              </li>
              <li className="flex items-center space-x-md text-primary font-semibold">
                <span className="material-symbols-outlined animate-pulse">arrow_forward</span>
                <span className="font-label-md text-label-md">Comparing skills & experience</span>
              </li>
              <li className="flex items-center space-x-md text-outline">
                <span className="material-symbols-outlined">radio_button_unchecked</span>
                <span className="font-label-md text-label-md">Calculating match score</span>
              </li>
            </ul>
          </div>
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
              <p className="font-body-md text-body-md text-on-surface-variant mt-2">Here's how closely your resume aligns with this position.</p>
            </div>
            <div className="flex space-x-sm">
              <button
                onClick={() => setCurrentState('state-1')}
                className="px-md py-sm border border-outline text-on-surface font-label-md text-label-md rounded-lg hover:bg-surface-container-low transition-colors"
              >
                Analyze Another Job
              </button>
              <button
                onClick={() => window.print()}
                className="px-md py-sm bg-primary-container text-on-primary font-label-md text-label-md rounded-lg hover:opacity-90 transition-opacity font-semibold"
              >
                Download Report
              </button>
            </div>
          </div>

          {/* Bento Grid Layout */}
          <div className="grid grid-cols-12 gap-gutter mb-xl">
            {/* Main Score (Col 4) */}
            <div className="col-span-12 md:col-span-4 bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm flex flex-col items-center justify-center text-center">
              <h3 className="font-headline-md text-headline-md text-[18px] text-on-background mb-lg self-start w-full border-b border-outline-variant/50 pb-sm text-left">
                Overall Match
              </h3>
              <div className="relative w-36 h-36 flex items-center justify-center my-4">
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
                    strokeDashoffset="35"
                    strokeLinecap="round"
                  ></circle>
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-bold text-primary font-display">87%</span>
                </div>
              </div>
              <div className="mt-md">
                <span className="inline-block px-sm py-xs bg-green-100 text-green-800 rounded-full font-label-sm text-label-sm font-semibold mb-2">
                  Strong Match
                </span>
                <p className="font-body-md text-body-md text-on-surface-variant text-sm">Your profile aligns well with the requirements of this role.</p>
              </div>
            </div>

            {/* Breakdown & Insights (Col 8) */}
            <div className="col-span-12 md:col-span-8 flex flex-col gap-gutter">
              {/* 4 Mini Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter">
                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-md shadow-sm">
                  <div className="text-on-surface-variant text-sm font-label-sm mb-1">Skills</div>
                  <div className="text-headline-md font-bold text-on-background">92%</div>
                </div>
                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-md shadow-sm">
                  <div className="text-on-surface-variant text-sm font-label-sm mb-1">Experience</div>
                  <div className="text-headline-md font-bold text-on-background">81%</div>
                </div>
                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-md shadow-sm">
                  <div className="text-on-surface-variant text-sm font-label-sm mb-1">Education</div>
                  <div className="text-headline-md font-bold text-on-background">95%</div>
                </div>
                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-md shadow-sm">
                  <div className="text-on-surface-variant text-sm font-label-sm mb-1">Projects</div>
                  <div className="text-headline-md font-bold text-on-background">84%</div>
                </div>
              </div>

              {/* AI Insights */}
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm flex-1">
                <div className="flex items-center space-x-sm mb-md pb-sm border-b border-outline-variant/50">
                  <span className="material-symbols-outlined text-primary">auto_awesome</span>
                  <h3 className="font-headline-md text-[18px] text-on-background">AI Insights</h3>
                </div>
                <ul className="space-y-sm">
                  <li className="flex items-start space-x-md bg-surface-container-low p-sm rounded">
                    <span className="material-symbols-outlined text-green-600 mt-0.5 text-[20px]">check_circle</span>
                    <div>
                      <strong className="font-label-md text-on-background block font-semibold">Strong technical alignment</strong>
                      <span className="font-body-md text-sm text-on-surface-variant">You have 5 out of 6 required core technologies.</span>
                    </div>
                  </li>
                  <li className="flex items-start space-x-md bg-surface-container-low p-sm rounded">
                    <span className="material-symbols-outlined text-yellow-600 mt-0.5 text-[20px]">warning</span>
                    <div>
                      <strong className="font-label-md text-on-background block font-semibold">Experience gap identified</strong>
                      <span className="font-body-md text-sm text-on-surface-variant">Role asks for 5+ years, your resume shows ~3.5 years.</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Detail Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            {/* Skills Comparison */}
            <div className="col-span-12 lg:col-span-6 bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
              <h3 className="font-headline-md text-headline-md text-[20px] text-on-background mb-lg pb-sm border-b border-outline-variant/50">
                Skills Comparison
              </h3>
              <div className="mb-md">
                <h4 className="font-label-md text-on-surface-variant mb-sm">Skills You Match</h4>
                <div className="flex flex-wrap gap-2">
                  {['Python', 'SQL', 'Git', 'REST APIs', 'Agile'].map((s) => (
                    <span key={s} className="px-sm py-xs bg-primary-container/10 text-primary border border-primary-container/20 rounded-full font-label-sm font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-label-md text-on-surface-variant mb-sm">Skills You May Be Missing</h4>
                <div className="flex flex-wrap gap-2">
                  {['Docker', 'AWS', 'Kubernetes'].map((s) => (
                    <span key={s} className="px-sm py-xs bg-error-container/50 text-on-error-container border border-error-container rounded-full font-label-sm font-medium">
                      {s}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => navigate('/applicant/skill-gaps')}
                  className="mt-md text-primary font-label-sm hover:underline font-semibold block"
                >
                  View Skill Gaps Detail →
                </button>
              </div>
            </div>

            {/* Requirements Table */}
            <div className="col-span-12 lg:col-span-6 bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
              <h3 className="font-headline-md text-headline-md text-[20px] text-on-background mb-lg pb-sm border-b border-outline-variant/50">
                Requirements Breakdown
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-body-md text-sm">
                  <thead>
                    <tr className="text-on-surface-variant border-b border-outline-variant/50">
                      <th className="pb-sm font-label-md">Requirement</th>
                      <th className="pb-sm font-label-md">Your Resume</th>
                      <th className="pb-sm font-label-md text-center">Match</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-outline-variant/30">
                      <td className="py-sm">Bachelor's in CS or related</td>
                      <td className="py-sm text-on-surface-variant">B.S. Computer Science</td>
                      <td className="py-sm text-center text-green-600">
                        <span className="material-symbols-outlined text-[18px]">check</span>
                      </td>
                    </tr>
                    <tr className="border-b border-outline-variant/30">
                      <td className="py-sm">3+ years backend dev</td>
                      <td className="py-sm text-on-surface-variant">3.5 years (Backend Engineer)</td>
                      <td className="py-sm text-center text-green-600">
                        <span className="material-symbols-outlined text-[18px]">check</span>
                      </td>
                    </tr>
                    <tr className="border-b border-outline-variant/30">
                      <td className="py-sm">Experience with Cloud (AWS/GCP)</td>
                      <td className="py-sm text-on-surface-variant">Not found</td>
                      <td className="py-sm text-center text-error">
                        <span className="material-symbols-outlined text-[18px]">close</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-sm">Team leadership</td>
                      <td className="py-sm text-on-surface-variant">Mentored junior devs</td>
                      <td className="py-sm text-center text-yellow-600">
                        <span className="material-symbols-outlined text-[18px]">horizontal_rule</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Recommendations Banner */}
          <div className="mt-gutter bg-surface-container-low rounded-xl border border-outline-variant p-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
            <div>
              <h3 className="font-headline-md text-headline-md text-[18px] text-on-background mb-1 font-semibold">
                How to Improve Your Match
              </h3>
              <p className="font-body-md text-sm text-on-surface-variant">
                We've generated actionable steps to help you tailor your resume for this specific role, including highlighting cloud experience.
              </p>
            </div>
            <button
              onClick={() => navigate('/applicant/recommendations')}
              className="whitespace-nowrap px-md py-sm bg-surface-container-lowest border border-outline text-on-surface font-label-md text-label-md rounded-lg hover:bg-surface-variant transition-colors shadow-sm font-semibold"
            >
              View Recommendations
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
