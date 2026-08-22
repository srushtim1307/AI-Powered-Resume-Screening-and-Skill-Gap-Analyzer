import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function ApplicantDashboard() {
  const navigate = useNavigate();

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full flex flex-col gap-lg">
      {/* Quick Action Area */}
      <section className="bg-gradient-to-r from-primary-fixed to-surface-container-low rounded-2xl p-8 border border-outline-variant/30 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex-1">
          <h2 className="font-headline-md text-headline-md font-bold text-on-surface mb-2">Start a New Analysis</h2>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
            Upload your resume and add a job description to discover how well you're matched and identify critical skill gaps before you apply.
          </p>
        </div>
        <div className="flex gap-4 shrink-0 flex-wrap">
          <button
            onClick={() => navigate('/applicant/history')}
            className="bg-white border border-outline-variant text-on-surface font-label-md text-label-md font-medium py-3 px-6 rounded-lg hover:bg-surface-bright transition-colors shadow-sm"
          >
            View Previous Analyses
          </button>
          <button
            onClick={() => navigate('/applicant/analysis')}
            className="bg-primary text-white font-label-md text-label-md font-semibold py-3 px-6 rounded-lg hover:bg-surface-tint transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">upload_file</span>
            Analyze Resume
          </button>
        </div>
      </section>

      {/* Metric Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1 */}
        <div
          onClick={() => navigate('/applicant/analysis/results')}
          className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.05)] hover:shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)] transition-all duration-300 flex flex-col gap-4 cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Resume Score</span>
            <div className="w-10 h-10 rounded-full bg-primary-fixed-dim flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[20px]">fact_check</span>
            </div>
          </div>
          <div className="flex items-end gap-2">
            <span className="font-display text-display font-bold text-on-surface">84</span>
            <span className="font-body-md text-body-md text-on-surface-variant pb-2">/100</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div
          onClick={() => navigate('/applicant/job-matching')}
          className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.05)] hover:shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)] transition-all duration-300 flex flex-col gap-4 cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Job Match</span>
            <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center text-secondary group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[20px]">work_outline</span>
            </div>
          </div>
          <div className="flex items-end gap-2">
            <span className="font-display text-display font-bold text-on-surface">87%</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div
          onClick={() => navigate('/applicant/analysis/results')}
          className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.05)] hover:shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)] transition-all duration-300 flex flex-col gap-4 cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Skills Identified</span>
            <div className="w-10 h-10 rounded-full bg-tertiary-fixed-dim flex items-center justify-center text-tertiary group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[20px]">code</span>
            </div>
          </div>
          <div className="flex items-end gap-2">
            <span className="font-display text-display font-bold text-on-surface">18</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div
          onClick={() => navigate('/applicant/skill-gaps')}
          className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.05)] hover:shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)] transition-all duration-300 flex flex-col gap-4 cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Skill Gaps</span>
            <div className="w-10 h-10 rounded-full bg-error-container flex items-center justify-center text-error group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[20px]">warning</span>
            </div>
          </div>
          <div className="flex items-end gap-2">
            <span className="font-display text-display font-bold text-on-surface">5</span>
          </div>
        </div>
      </section>

      {/* Two Column Layout: Recent Analysis & Suggested Next Steps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Recent Analysis Report Preview */}
        <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-outline-variant/20 pb-4">
            <div>
              <h3 className="font-headline-md text-[18px] font-bold text-on-surface">Latest Resume Evaluation</h3>
              <p className="font-label-sm text-label-sm text-on-surface-variant">Senior Frontend Engineer • Analyzed 2 hours ago</p>
            </div>
            <Link
              to="/applicant/analysis/results"
              className="text-primary font-label-md text-label-md hover:underline flex items-center gap-1 font-semibold"
            >
              Full Report <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1">
              <span className="font-label-sm text-[12px] text-on-surface-variant uppercase">ATS Compatibility</span>
              <span className="text-2xl font-bold text-primary">86%</span>
              <span className="font-label-sm text-[12px] text-primary">High formatting pass rate</span>
            </div>
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1">
              <span className="font-label-sm text-[12px] text-on-surface-variant uppercase">Keywords Matched</span>
              <span className="text-2xl font-bold text-secondary">14 / 19</span>
              <span className="font-label-sm text-[12px] text-on-surface-variant">Key tech stack aligned</span>
            </div>
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1">
              <span className="font-label-sm text-[12px] text-on-surface-variant uppercase">Improvement Scope</span>
              <span className="text-2xl font-bold text-on-surface">+12 pts</span>
              <span className="font-label-sm text-[12px] text-on-surface-variant">Action verbs & metrics</span>
            </div>
          </div>

          <div className="border border-outline-variant/30 rounded-lg p-4 bg-surface-container-lowest">
            <h4 className="font-label-md text-label-md font-bold text-on-surface mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">lightbulb</span>
              Top Priority Recommendation
            </h4>
            <p className="font-body-md text-[14px] text-on-surface-variant">
              Quantify your frontend optimization impact. Replace <em>"Improved application rendering performance"</em> with <em>"Reduced page load time by 42% and improved Lighthouse score to 96"</em>.
            </p>
          </div>
        </div>

        {/* Right Column: Quick Links & Skill Radar Preview */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-headline-md text-[18px] font-bold text-on-surface">Target Role Fit</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Senior Frontend Engineer</span>
                  <span className="text-primary font-bold">87%</span>
                </div>
                <div className="w-full bg-surface-container-high rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full" style={{ width: '87%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Full Stack Developer</span>
                  <span className="text-secondary font-bold">78%</span>
                </div>
                <div className="w-full bg-surface-container-high rounded-full h-2">
                  <div className="bg-secondary h-2 rounded-full" style={{ width: '78%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Lead UI Engineer</span>
                  <span className="text-tertiary font-bold">92%</span>
                </div>
                <div className="w-full bg-surface-container-high rounded-full h-2">
                  <div className="bg-tertiary-container h-2 rounded-full" style={{ width: '92%' }}></div>
                </div>
              </div>
            </div>

            <Link
              to="/applicant/recommendations"
              className="w-full py-2.5 bg-surface-container-low text-primary rounded-lg font-label-md text-label-md font-semibold hover:bg-primary hover:text-white transition-colors flex items-center justify-center gap-2 mt-2"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              View AI Roadmap
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
