import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function AnalysisResults() {
  const navigate = useNavigate();

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full space-y-xl">
      {/* Page Header */}
      <div>
        <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-xs">
          Resume Analysis Results
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Here's what ResumeAI found in your resume.
        </p>
      </div>

      {/* Summary Score Cards */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-md">
        <div className="bg-surface-container-lowest rounded-lg border border-outline-variant/30 p-md flex flex-col justify-between shadow-[0px_1px_3px_rgba(0,0,0,0.05)]">
          <div className="flex items-center gap-sm mb-md">
            <div className="p-xs bg-primary-container/10 text-primary rounded-full">
              <span className="material-symbols-outlined text-sm">speed</span>
            </div>
            <span className="font-label-md text-label-md text-on-surface-variant">Resume Score</span>
          </div>
          <div className="flex items-end gap-xs">
            <span className="font-display text-display text-primary">84</span>
            <span className="font-label-md text-label-md text-on-surface-variant mb-base">/100</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-lg border border-outline-variant/30 p-md flex flex-col justify-between shadow-[0px_1px_3px_rgba(0,0,0,0.05)]">
          <div className="flex items-center gap-sm mb-md">
            <div className="p-xs bg-primary-container/10 text-primary rounded-full">
              <span className="material-symbols-outlined text-sm">fact_check</span>
            </div>
            <span className="font-label-md text-label-md text-on-surface-variant">ATS Compatibility</span>
          </div>
          <div className="flex items-end gap-xs">
            <span className="font-display text-display text-primary">86</span>
            <span className="font-label-md text-label-md text-on-surface-variant mb-base">/100</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-lg border border-outline-variant/30 p-md flex flex-col justify-between shadow-[0px_1px_3px_rgba(0,0,0,0.05)]">
          <div className="flex items-center gap-sm mb-md">
            <div className="p-xs bg-primary-container/10 text-primary rounded-full">
              <span className="material-symbols-outlined text-sm">build</span>
            </div>
            <span className="font-label-md text-label-md text-on-surface-variant">Skills Identified</span>
          </div>
          <div className="flex items-end gap-xs">
            <span className="font-display text-display text-on-surface">18</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-lg border border-outline-variant/30 p-md flex flex-col justify-between shadow-[0px_1px_3px_rgba(0,0,0,0.05)]">
          <div className="flex items-center gap-sm mb-md">
            <div className="p-xs bg-primary-container/10 text-primary rounded-full">
              <span className="material-symbols-outlined text-sm">history</span>
            </div>
            <span className="font-label-md text-label-md text-on-surface-variant">Experience</span>
          </div>
          <div className="flex items-end gap-xs">
            <span className="font-display text-display text-on-surface">3</span>
            <span className="font-label-md text-label-md text-on-surface-variant mb-base">Years</span>
          </div>
        </div>
      </section>

      {/* Bento Grid Content */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
        {/* Left Column (Wider) */}
        <div className="md:col-span-8 space-y-gutter">
          {/* Predicted Job Role Card */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/30 p-lg shadow-[0px_1px_3px_rgba(0,0,0,0.05)] relative overflow-hidden group">
            <div className="absolute right-0 top-0 w-64 h-full bg-gradient-to-l from-primary-container/5 to-transparent pointer-events-none"></div>
            <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-sm flex items-center gap-sm">
              <span className="material-symbols-outlined text-primary text-sm">radar</span>
              Predicted Job Role
            </h3>
            <div className="flex items-baseline gap-md mb-sm flex-wrap">
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">Software Engineer</h2>
              <div className="bg-primary-container/10 text-primary px-sm py-xs rounded-full font-label-sm text-label-sm flex items-center gap-xs border border-primary/20">
                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                91% confidence
              </div>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
              Based on your skills, project experience, and technical keyword density, your profile aligns most strongly with mid-level Software Engineering positions.
            </p>
          </div>

          {/* Skills Identified Section */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/30 p-lg shadow-[0px_1px_3px_rgba(0,0,0,0.05)]">
            <h3 className="font-headline-md text-headline-md text-on-surface mb-md">Skills Identified</h3>
            <div className="space-y-md">
              <div>
                <h4 className="font-label-md text-label-md text-on-surface-variant mb-sm">Technical Skills</h4>
                <div className="flex flex-wrap gap-sm">
                  {['Python', 'Java', 'SQL', 'Git', 'Machine Learning', 'React', 'Docker'].map((skill) => (
                    <span key={skill} className="bg-surface-container text-on-surface px-md py-sm rounded-full font-label-md text-label-md border border-outline-variant/20 hover:border-primary/50 transition-colors cursor-default">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              <div className="pt-sm border-t border-outline-variant/20">
                <h4 className="font-label-md text-label-md text-on-surface-variant mb-sm">Professional Skills</h4>
                <div className="flex flex-wrap gap-sm">
                  {['Agile Methodology', 'Team Leadership', 'Problem Solving'].map((skill) => (
                    <span key={skill} className="bg-surface-container text-on-surface px-md py-sm rounded-full font-label-md text-label-md border border-outline-variant/20 hover:border-primary/50 transition-colors cursor-default">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Improvement Areas */}
          <div>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-md">Key Opportunities</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
              <div className="bg-surface-container-lowest rounded-lg border border-outline-variant/30 p-md shadow-[0px_1px_3px_rgba(0,0,0,0.05)] border-l-4 border-l-secondary-container">
                <div className="flex items-start gap-md">
                  <span className="material-symbols-outlined text-secondary-container mt-xs">target</span>
                  <div>
                    <h4 className="font-label-md text-label-md text-on-surface mb-xs font-semibold">Add measurable achievements</h4>
                    <p className="font-body-md text-body-md text-on-surface-variant text-sm">
                      Quantify your impact (e.g., "reduced load time by 15%") to strengthen experience bullets.
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-surface-container-lowest rounded-lg border border-outline-variant/30 p-md shadow-[0px_1px_3px_rgba(0,0,0,0.05)] border-l-4 border-l-secondary-container">
                <div className="flex items-start gap-md">
                  <span className="material-symbols-outlined text-secondary-container mt-xs">description</span>
                  <div>
                    <h4 className="font-label-md text-label-md text-on-surface mb-xs font-semibold">Strengthen project descriptions</h4>
                    <p className="font-body-md text-body-md text-on-surface-variant text-sm">
                      Include specific technologies used and the business context for independent projects.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (Narrower) */}
        <div className="md:col-span-4 space-y-gutter">
          {/* Resume Information Card (Checklist) */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/30 p-lg shadow-[0px_1px_3px_rgba(0,0,0,0.05)]">
            <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-md flex items-center gap-sm">
              <span className="material-symbols-outlined text-primary text-sm">segment</span>
              Detected Sections
            </h3>
            <ul className="space-y-md">
              {['Contact Information', 'Education', 'Skills', 'Experience', 'Projects'].map((sec) => (
                <li key={sec} className="flex items-center gap-md">
                  <div className="w-6 h-6 rounded-full bg-primary-container/10 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[16px]">check</span>
                  </div>
                  <span className="font-body-md text-body-md text-on-surface">{sec}</span>
                </li>
              ))}
              <li className="flex items-center gap-md opacity-50">
                <div className="w-6 h-6 rounded-full border border-outline-variant flex items-center justify-center text-outline">
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </div>
                <span className="font-body-md text-body-md text-on-surface-variant">Certifications</span>
              </li>
            </ul>
          </div>

          {/* Resume Strength Card */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/30 p-lg shadow-[0px_1px_3px_rgba(0,0,0,0.05)]">
            <h3 className="font-headline-md text-headline-md text-on-surface mb-md">Resume Strength</h3>
            <div className="space-y-md">
              <div>
                <div className="flex justify-between mb-xs">
                  <span className="font-label-md text-label-md text-on-surface">Content Quality</span>
                  <span className="font-label-sm text-label-sm text-primary">88%</span>
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full" style={{ width: '88%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-xs">
                  <span className="font-label-md text-label-md text-on-surface">Skills Relevance</span>
                  <span className="font-label-sm text-label-sm text-primary">91%</span>
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full" style={{ width: '91%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-xs">
                  <span className="font-label-md text-label-md text-on-surface">Experience</span>
                  <span className="font-label-sm text-label-sm text-secondary-container">78%</span>
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                  <div className="bg-secondary-container h-full rounded-full" style={{ width: '78%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-xs">
                  <span className="font-label-md text-label-md text-on-surface">Projects</span>
                  <span className="font-label-sm text-label-sm text-primary">86%</span>
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full" style={{ width: '86%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-xs">
                  <span className="font-label-md text-label-md text-on-surface">Formatting</span>
                  <span className="font-label-sm text-label-sm text-primary">82%</span>
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full" style={{ width: '82%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Actions */}
      <section className="flex flex-wrap items-center justify-end gap-md pt-lg border-t border-outline-variant/20">
        <button
          onClick={() => window.print()}
          className="px-md py-sm rounded-DEFAULT border border-outline-variant/50 bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-colors flex items-center gap-sm"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          Download Report
        </button>
        <button
          onClick={() => navigate('/applicant/recommendations')}
          className="px-md py-sm rounded-DEFAULT border border-outline-variant/50 bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-colors"
        >
          View Recommendations
        </button>
        <button
          onClick={() => navigate('/applicant/skill-gaps')}
          className="px-md py-sm rounded-DEFAULT border border-outline-variant/50 bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-colors"
        >
          View Skill Gaps
        </button>
        <button
          onClick={() => navigate('/applicant/job-matching')}
          className="px-md py-sm rounded-DEFAULT bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary transition-colors flex items-center gap-sm shadow-sm"
        >
          <span className="material-symbols-outlined text-[18px]">compare_arrows</span>
          Analyze Against a Job
        </button>
      </section>
    </div>
  );
}
