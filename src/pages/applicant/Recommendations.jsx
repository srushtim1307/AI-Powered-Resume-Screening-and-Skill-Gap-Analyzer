import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Recommendations() {
  const navigate = useNavigate();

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
        <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">Recommendations</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
          Personalized suggestions based on your resume, target role, and identified skill gaps.
        </p>
      </div>

      {/* Profile Summary Card */}
      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant/50 shadow-sm p-md md:p-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-lg">
        <div className="space-y-md flex-1">
          <h2 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Your Current Profile</h2>
          <div className="flex flex-wrap gap-x-xl gap-y-md">
            <div>
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-xs">Target Role</p>
              <p className="font-headline-md text-headline-md text-on-surface">Software Engineer</p>
            </div>
            <div className="h-10 w-px bg-outline-variant/30 hidden md:block"></div>
            <div>
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-xs">Overall Match</p>
              <p className="font-headline-md text-headline-md text-primary flex items-baseline gap-1">87<span className="text-label-md">%</span></p>
            </div>
            <div className="h-10 w-px bg-outline-variant/30 hidden md:block"></div>
            <div>
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-xs">Resume Score</p>
              <p className="font-headline-md text-headline-md text-on-surface flex items-baseline gap-1">84<span className="text-label-sm text-on-surface-variant">/100</span></p>
            </div>
            <div className="h-10 w-px bg-outline-variant/30 hidden md:block"></div>
            <div>
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-xs">Skill Gaps</p>
              <p className="font-headline-md text-headline-md text-error flex items-baseline gap-1">4</p>
            </div>
          </div>
        </div>
        <button
          onClick={() => navigate('/applicant/job-matching')}
          className="whitespace-nowrap px-md py-sm bg-surface rounded-lg border border-outline-variant text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-colors shadow-sm"
        >
          Update Target Role
        </button>
      </section>

      {/* Bento Grid for Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Top Priorities */}
        <div className="lg:col-span-12 space-y-md">
          <div>
            <h2 className="font-headline-md text-headline-md text-on-surface">Your Top Priorities</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">Focus on these areas first to improve your profile.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            {/* Priority 1 */}
            <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-md shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-error"></div>
              <div className="flex justify-between items-start mb-sm pl-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-error/10 text-error">High Priority</span>
                <span className="material-symbols-outlined text-outline-variant">code</span>
              </div>
              <h3 className="font-headline-md text-headline-md-mobile text-on-surface mb-xs pl-2">Learn Docker</h3>
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-md pl-2 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-error">warning</span>
                Missing required skill
              </p>
              <button
                onClick={() => navigate('/applicant/skill-gaps')}
                className="w-full text-center py-2 bg-surface text-primary border border-outline-variant/50 rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-colors"
              >
                Explore Skill
              </button>
            </div>

            {/* Priority 2 */}
            <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-md shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-error"></div>
              <div className="flex justify-between items-start mb-sm pl-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-error/10 text-error">High Priority</span>
                <span className="material-symbols-outlined text-outline-variant">cloud</span>
              </div>
              <h3 className="font-headline-md text-headline-md-mobile text-on-surface mb-xs pl-2">Strengthen AWS</h3>
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-md pl-2 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-outline">info</span>
                Preferred requirement
              </p>
              <button
                onClick={() => navigate('/applicant/skill-gaps')}
                className="w-full text-center py-2 bg-surface text-primary border border-outline-variant/50 rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-colors"
              >
                Explore Skill
              </button>
            </div>

            {/* Priority 3 */}
            <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-md shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-tertiary"></div>
              <div className="flex justify-between items-start mb-sm pl-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-tertiary/10 text-tertiary">Medium Priority</span>
                <span className="material-symbols-outlined text-outline-variant">edit_document</span>
              </div>
              <h3 className="font-headline-md text-headline-md-mobile text-on-surface mb-xs pl-2">Improve Project Descriptions</h3>
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-md pl-2 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-outline">info</span>
                Add measurable outcomes
              </p>
              <button
                onClick={() => navigate('/applicant/analysis/results')}
                className="w-full text-center py-2 bg-surface text-primary border border-outline-variant/50 rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-colors"
              >
                Improve Resume
              </button>
            </div>
          </div>
        </div>

        {/* Skills To Learn & Improve Resume */}
        <div className="lg:col-span-8 space-y-xl">
          {/* Skills To Learn Section */}
          <section className="space-y-md">
            <h2 className="font-headline-md text-headline-md text-on-surface">Skills To Learn</h2>
            <div className="space-y-sm">
              {/* Docker */}
              <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-md shadow-sm">
                <div className="flex items-center gap-md">
                  <div className="w-12 h-12 rounded-lg bg-surface flex items-center justify-center border border-outline-variant/30 text-primary">
                    <span className="material-symbols-outlined">dataset</span>
                  </div>
                  <div>
                    <h4 className="font-label-md text-label-md text-on-surface font-semibold">Docker & Containers</h4>
                    <p className="font-label-sm text-label-sm text-on-surface-variant">Target: Intermediate • Current: Not Detected</p>
                  </div>
                </div>
                <div className="flex items-center gap-sm w-full sm:w-auto">
                  <span className="text-label-sm text-on-surface-variant hidden sm:inline-block">~2 weeks</span>
                  <button className="flex-1 sm:flex-none text-primary bg-primary/5 hover:bg-primary/10 px-sm py-2 rounded-lg font-label-md text-label-md transition-colors text-center font-semibold">
                    View Path
                  </button>
                </div>
              </div>

              {/* FastAPI */}
              <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-md shadow-sm">
                <div className="flex items-center gap-md">
                  <div className="w-12 h-12 rounded-lg bg-surface flex items-center justify-center border border-outline-variant/30 text-primary">
                    <span className="material-symbols-outlined">api</span>
                  </div>
                  <div>
                    <h4 className="font-label-md text-label-md text-on-surface font-semibold">FastAPI & Microservices</h4>
                    <p className="font-label-sm text-label-sm text-on-surface-variant">Target: Beginner • Current: Not Detected</p>
                  </div>
                </div>
                <div className="flex items-center gap-sm w-full sm:w-auto">
                  <span className="text-label-sm text-on-surface-variant hidden sm:inline-block">~1 week</span>
                  <button className="flex-1 sm:flex-none text-primary bg-primary/5 hover:bg-primary/10 px-sm py-2 rounded-lg font-label-md text-label-md transition-colors text-center font-semibold">
                    View Path
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Improve Your Resume Section */}
          <section className="space-y-md">
            <h2 className="font-headline-md text-headline-md text-on-surface">Improve Your Resume</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
              <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-md shadow-sm flex flex-col h-full">
                <div className="flex items-center gap-sm mb-sm text-tertiary">
                  <span className="material-symbols-outlined">trending_up</span>
                  <h4 className="font-label-md text-label-md font-semibold text-on-surface">Add Measurable Achievements</h4>
                </div>
                <div className="bg-surface-container-low rounded p-sm mb-md text-label-sm font-label-sm">
                  <p className="text-on-surface-variant line-through opacity-70 mb-1">"Improved database performance."</p>
                  <p className="text-primary font-medium">"Improved database query speed by 40% using indexed queries."</p>
                </div>
                <div className="mt-auto">
                  <button
                    onClick={() => navigate('/applicant/analysis/results')}
                    className="text-primary font-label-sm text-label-sm hover:underline font-semibold"
                  >
                    See exactly where →
                  </button>
                </div>
              </div>

              <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-md shadow-sm flex flex-col h-full">
                <div className="flex items-center gap-sm mb-sm text-tertiary">
                  <span className="material-symbols-outlined">view_list</span>
                  <h4 className="font-label-md text-label-md font-semibold text-on-surface">Highlight Relevant Skills</h4>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant text-sm mb-md">
                  Move Python and React higher up in your skills section. The ATS missed them in their current position.
                </p>
                <div className="mt-auto">
                  <button
                    onClick={() => navigate('/applicant/analysis/results')}
                    className="text-primary font-label-sm text-label-sm hover:underline font-semibold"
                  >
                    Apply suggestion →
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Side Insights & Actions */}
        <div className="lg:col-span-4 space-y-md">
          {/* Career Insight */}
          <div className="bg-gradient-to-br from-primary-container/20 to-surface-container-lowest border border-primary-container/30 rounded-xl p-lg shadow-sm">
            <div className="flex items-center gap-sm mb-md text-primary">
              <span className="material-symbols-outlined">lightbulb</span>
              <h3 className="font-headline-md text-headline-md-mobile font-semibold text-on-surface">Your Career Insight</h3>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant mb-md">
              You have a strong foundation in Backend Development, but modern roles are looking for Full-Stack capabilities. Focusing on CI/CD pipelines will significantly boost your profile's visibility.
            </p>
            <div className="bg-surface-container-lowest/80 rounded-lg p-sm border border-outline-variant/30 text-center mb-md">
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-1">Potential Impact</p>
              <div className="flex items-center justify-center gap-sm">
                <span className="font-label-md text-label-md text-on-surface">87%</span>
                <span className="material-symbols-outlined text-primary text-sm">arrow_right_alt</span>
                <span className="font-label-md text-label-md text-primary font-bold">94%</span>
              </div>
            </div>
          </div>

          {/* Action Plan Stepper */}
          <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-md shadow-sm">
            <h3 className="font-headline-md text-headline-md-mobile font-semibold text-on-surface mb-md">Your Action Plan</h3>
            <div className="space-y-0">
              {/* Step 1 */}
              <div className="flex gap-md relative">
                <div className="absolute left-[11px] top-6 bottom-[-8px] w-px bg-outline-variant/50"></div>
                <div className="mt-1 w-6 h-6 rounded-full bg-primary flex items-center justify-center shrink-0 z-10">
                  <span className="material-symbols-outlined text-[14px] text-on-primary">check</span>
                </div>
                <div className="pb-md">
                  <p className="font-label-md text-label-md text-on-surface font-semibold">Week 1: Fundamentals</p>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Update resume bullet points.</p>
                </div>
              </div>
              {/* Step 2 */}
              <div className="flex gap-md relative">
                <div className="absolute left-[11px] top-6 bottom-[-8px] w-px bg-outline-variant/50"></div>
                <div className="mt-1 w-6 h-6 rounded-full bg-surface border-2 border-primary flex items-center justify-center shrink-0 z-10">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                </div>
                <div className="pb-md">
                  <p className="font-label-md text-label-md text-on-surface font-semibold">Week 2: Docker Basics</p>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Complete "Docker for Devs" course.</p>
                </div>
              </div>
              {/* Step 3 */}
              <div className="flex gap-md relative">
                <div className="mt-1 w-6 h-6 rounded-full bg-surface border-2 border-outline-variant flex items-center justify-center shrink-0 z-10"></div>
                <div className="pb-sm">
                  <p className="font-label-md text-label-md text-on-surface-variant font-semibold">Week 3-4: Project</p>
                  <p className="font-label-sm text-label-sm text-outline">Build containerized API.</p>
                </div>
              </div>
            </div>
            <button
              onClick={() => navigate('/applicant/analysis/results')}
              className="w-full mt-md bg-primary text-on-primary py-2 rounded-lg font-label-md text-label-md hover:bg-primary/90 transition-colors font-semibold"
            >
              Start Action Plan
            </button>
          </div>
        </div>
      </div>

      {/* Projects to Strengthen Section */}
      <section className="space-y-md pt-lg border-t border-outline-variant/30">
        <div>
          <h2 className="font-headline-md text-headline-md text-on-surface">Projects to Strengthen Your Profile</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">Hands-on experience to fill your skill gaps.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
          {/* Project 1 */}
          <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-md shadow-sm hover:shadow-md transition-shadow flex flex-col">
            <h4 className="font-label-md text-label-md font-semibold text-on-surface mb-xs">Containerized REST API</h4>
            <div className="flex gap-2 mb-sm flex-wrap">
              <span className="px-2 py-0.5 rounded bg-primary-container/10 text-primary text-[10px] uppercase font-bold tracking-wider">Docker</span>
              <span className="px-2 py-0.5 rounded bg-surface-variant text-on-surface-variant text-[10px] uppercase font-bold tracking-wider">FastAPI</span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant text-sm mb-md flex-1">Proves you can build and package modern APIs ready for deployment.</p>
            <button className="text-primary font-label-sm text-label-sm flex items-center gap-1 hover:underline font-semibold">
              View Idea <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>

          {/* Project 2 */}
          <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-md shadow-sm hover:shadow-md transition-shadow flex flex-col">
            <h4 className="font-label-md text-label-md font-semibold text-on-surface mb-xs">Cloud Deployment Project</h4>
            <div className="flex gap-2 mb-sm flex-wrap">
              <span className="px-2 py-0.5 rounded bg-primary-container/10 text-primary text-[10px] uppercase font-bold tracking-wider">AWS</span>
              <span className="px-2 py-0.5 rounded bg-surface-variant text-on-surface-variant text-[10px] uppercase font-bold tracking-wider">Terraform</span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant text-sm mb-md flex-1">Demonstrates fundamental cloud infrastructure knowledge required by target employers.</p>
            <button className="text-primary font-label-sm text-label-sm flex items-center gap-1 hover:underline font-semibold">
              View Idea <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
