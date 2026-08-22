import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function CandidateDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [candidateStatus, setCandidateStatus] = useState('Shortlisted');

  // Candidate info based on ID or default
  const candidate = {
    name: id === 'priya' ? 'Priya Shah' : id === 'rohan' ? 'Rohan Mehta' : 'Alex Sharma',
    role: id === 'priya' ? 'Data Analyst Candidate' : id === 'rohan' ? 'Machine Learning Candidate' : 'Software Engineer Candidate',
    score: id === 'priya' ? 89 : id === 'rohan' ? 84 : 94,
    location: 'Pune, India',
    experience: id === 'priya' ? '2.8 years exp' : id === 'rohan' ? '3 years exp' : '3.5 years exp',
    email: `${id || 'alex.sharma'}@example.com`,
    matchedSkills: ['Python', 'SQL', 'Git', 'REST APIs', 'ML', 'Pandas', 'NumPy'],
    partialSkills: ['Docker', 'Cloud Computing'],
    missingSkills: ['AWS', 'Kubernetes'],
  };

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full space-y-gutter pb-20">
      {/* Back and Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button
          onClick={() => navigate('/recruiter/screening')}
          className="flex items-center gap-2 text-primary font-label-md text-label-md hover:underline font-semibold"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Back to Candidate Screening
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCandidateStatus('Shortlisted')}
            className={`px-4 py-2 rounded-lg font-label-md text-sm font-semibold transition-colors ${
              candidateStatus === 'Shortlisted'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container-low'
            }`}
          >
            ★ Shortlist
          </button>
          <button
            onClick={() => setCandidateStatus('Interview')}
            className={`px-4 py-2 rounded-lg font-label-md text-sm font-semibold transition-colors ${
              candidateStatus === 'Interview'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container-low'
            }`}
          >
            Schedule Interview
          </button>
          <button
            onClick={() => setCandidateStatus('Rejected')}
            className={`px-4 py-2 rounded-lg font-label-md text-sm font-semibold transition-colors ${
              candidateStatus === 'Rejected'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container-low'
            }`}
          >
            Reject
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-gutter">
          {/* Candidate Profile Header Card */}
          <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm flex flex-col md:flex-row gap-6 items-start relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-primary"></div>
            <div className="w-20 h-20 rounded-full bg-primary-fixed text-primary font-bold font-display text-2xl flex items-center justify-center border-2 border-surface-container shrink-0">
              {candidate.name.split(' ').map((n) => n[0]).join('')}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="font-headline-md text-headline-md font-bold text-on-background mb-1">{candidate.name}</h2>
                  <p className="font-body-md text-body-md text-on-surface-variant mb-4">{candidate.role}</p>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 rounded-full border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors" title="Contact">
                    <span className="material-symbols-outlined text-[20px]">mail</span>
                  </button>
                  <button className="p-2 rounded-full border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors" title="Download Resume">
                    <span className="material-symbols-outlined text-[20px]">download</span>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-body-md text-body-md text-on-surface-variant text-sm">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-outline text-[18px]">location_on</span>
                  <span>{candidate.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-outline text-[18px]">work</span>
                  <span>{candidate.experience}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-outline text-[18px]">email</span>
                  <span className="truncate">{candidate.email}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Skills Analysis */}
          <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm">
            <h3 className="font-headline-md text-headline-md font-bold text-on-background mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">psychology</span>
              Skills Analysis
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Matched */}
              <div className="bg-surface-container-low rounded-lg p-4 border border-outline-variant/30">
                <h4 className="font-label-md text-label-md text-on-background mb-3 flex items-center gap-2 font-semibold">
                  <span className="material-symbols-outlined text-emerald-600 text-[18px]">check_circle</span>
                  Matched
                </h4>
                <div className="flex flex-wrap gap-2">
                  {candidate.matchedSkills.map((s) => (
                    <span key={s} className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-label-sm text-label-sm font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              {/* Partially Matched */}
              <div className="bg-surface-container-low rounded-lg p-4 border border-outline-variant/30">
                <h4 className="font-label-md text-label-md text-on-background mb-3 flex items-center gap-2 font-semibold">
                  <span className="material-symbols-outlined text-amber-600 text-[18px]">timelapse</span>
                  Partially Matched
                </h4>
                <div className="flex flex-wrap gap-2">
                  {candidate.partialSkills.map((s) => (
                    <span key={s} className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-label-sm text-label-sm font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              {/* Missing */}
              <div className="bg-surface-container-low rounded-lg p-4 border border-outline-variant/30">
                <h4 className="font-label-md text-label-md text-on-background mb-3 flex items-center gap-2 font-semibold">
                  <span className="material-symbols-outlined text-error text-[18px]">cancel</span>
                  Missing
                </h4>
                <div className="flex flex-wrap gap-2">
                  {candidate.missingSkills.map((s) => (
                    <span key={s} className="px-3 py-1 rounded-full bg-error-container text-on-error-container border border-error/20 font-label-sm text-label-sm font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Experience Timeline */}
          <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm">
            <h3 className="font-headline-md text-headline-md font-bold text-on-background mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">work_history</span>
              Experience Timeline
            </h3>
            <div className="relative pl-6 border-l-2 border-surface-variant pb-4">
              <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1 border-2 border-white"></div>
              <h4 className="font-label-md text-label-md font-bold text-on-background">Software Engineer</h4>
              <div className="font-label-sm text-label-sm text-on-surface-variant mb-2">ABC Technologies • 2022–Present</div>
              <div className="mt-4 space-y-4">
                <div className="bg-surface p-4 rounded-lg border border-outline-variant/40">
                  <div className="font-label-md text-label-md font-semibold mb-1">ML Prediction &amp; Scoring System</div>
                  <div className="font-body-md text-body-md text-on-surface-variant text-sm mb-2">
                    Developed core machine learning pipeline, accelerating processing throughput by 35%.
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {['Python', 'Scikit-learn', 'Pandas'].map((t) => (
                      <span key={t} className="text-xs text-outline px-2 py-1 bg-surface-container rounded font-medium">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="bg-surface p-4 rounded-lg border border-outline-variant/40">
                  <div className="font-label-md text-label-md font-semibold mb-1">Enterprise REST API &amp; Services</div>
                  <div className="font-body-md text-body-md text-on-surface-variant text-sm mb-2">
                    Architected backend microservices handling high-volume concurrent transactions.
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {['Python', 'FastAPI', 'SQL'].map((t) => (
                      <span key={t} className="text-xs text-outline px-2 py-1 bg-surface-container rounded font-medium">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-gutter">
          {/* Match Score */}
          <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm text-center">
            <h3 className="font-headline-md text-headline-md font-bold text-on-background mb-4">Match Score</h3>
            <div className="relative w-36 h-36 mx-auto mb-4 flex items-center justify-center">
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
                  strokeDashoffset={276 - (276 * candidate.score) / 100}
                  strokeLinecap="round"
                ></circle>
              </svg>
              <div className="absolute flex flex-col">
                <span className="text-3xl font-display font-bold text-primary">{candidate.score}%</span>
              </div>
            </div>
            <div className="font-label-md text-label-md font-bold text-primary mb-1">Excellent Match</div>
            <p className="font-body-md text-body-md text-on-surface-variant text-sm">Strong alignment with the core requirements.</p>
          </section>

          {/* AI Insights Card */}
          <section className="bg-primary-container/5 border border-primary/20 rounded-xl p-6 shadow-sm">
            <h3 className="font-headline-md text-headline-md text-primary font-bold mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined">auto_awesome</span>
              AI Insights
            </h3>
            <ul className="space-y-3 font-body-md text-body-md text-on-background text-sm">
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">check</span>
                <span>Strong Python, SQL and ML alignment</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined text-outline text-[18px] mt-0.5">info</span>
                <span>AWS and Kubernetes not detected on resume</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">thumb_up</span>
                <span>Recommended for technical interview round</span>
              </li>
            </ul>
          </section>

          {/* Resume Preview Box */}
          <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm">
            <h3 className="font-headline-md text-headline-md font-bold text-on-background mb-4">Original Resume</h3>
            <div className="border border-outline-variant/40 rounded-lg p-3 bg-surface mb-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-surface-container flex items-center justify-center rounded text-primary">
                <span className="material-symbols-outlined">description</span>
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="font-label-md text-label-md font-medium truncate">Alex_Sharma_Resume.pdf</div>
                <div className="text-xs text-on-surface-variant">2.4 MB • PDF</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigate('/applicant/analysis/results')}
                className="flex-1 font-label-md text-label-md py-2 border border-outline-variant rounded-lg text-on-surface hover:bg-surface-container-low transition-colors font-semibold"
              >
                Inspect
              </button>
              <button
                onClick={() => window.print()}
                className="flex-1 font-label-md text-label-md py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-semibold"
              >
                Download
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
