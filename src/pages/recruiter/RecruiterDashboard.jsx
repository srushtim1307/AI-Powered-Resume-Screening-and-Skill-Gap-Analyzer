import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function RecruiterDashboard() {
  const navigate = useNavigate();

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto flex flex-col gap-8 pb-20">
      {/* Page Header */}
      <div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">Good morning, Sarah 👋</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">Here's an overview of your recruitment activity.</p>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
        <div
          onClick={() => navigate('/recruiter/jobs')}
          className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm hover:-translate-y-1 transition-transform duration-300 cursor-pointer"
        >
          <div className="flex justify-between items-start mb-4">
            <p className="font-label-md text-label-md text-on-surface-variant">Active Job Postings</p>
            <span className="material-symbols-outlined text-primary bg-primary-fixed p-2 rounded-lg text-lg">work</span>
          </div>
          <h3 className="font-display text-display text-on-surface">4</h3>
        </div>

        <div
          onClick={() => navigate('/recruiter/screening')}
          className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm hover:-translate-y-1 transition-transform duration-300 cursor-pointer"
        >
          <div className="flex justify-between items-start mb-4">
            <p className="font-label-md text-label-md text-on-surface-variant">Total Candidates</p>
            <span className="material-symbols-outlined text-secondary bg-secondary-fixed p-2 rounded-lg text-lg">group</span>
          </div>
          <h3 className="font-display text-display text-on-surface">126</h3>
        </div>

        <div
          onClick={() => navigate('/recruiter/screening')}
          className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm hover:-translate-y-1 transition-transform duration-300 cursor-pointer"
        >
          <div className="flex justify-between items-start mb-4">
            <p className="font-label-md text-label-md text-on-surface-variant">Candidates Screened</p>
            <span className="material-symbols-outlined text-tertiary bg-tertiary-fixed p-2 rounded-lg text-lg">fact_check</span>
          </div>
          <h3 className="font-display text-display text-on-surface">98</h3>
        </div>

        <div
          onClick={() => navigate('/recruiter/shortlisted')}
          className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm hover:-translate-y-1 transition-transform duration-300 relative overflow-hidden group cursor-pointer"
        >
          <div className="absolute inset-0 bg-primary-container/5 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500 z-0"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <p className="font-label-md text-label-md text-on-surface-variant">Shortlisted</p>
              <span className="material-symbols-outlined text-primary bg-primary-fixed p-2 rounded-lg text-lg">star</span>
            </div>
            <h3 className="font-display text-display text-on-surface">14</h3>
          </div>
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
        {/* Left Column: Active Postings & Screening */}
        <div className="lg:col-span-2 flex flex-col gap-gutter">
          {/* Active Job Postings */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Active Job Postings</h3>
              <Link to="/recruiter/jobs" className="text-primary font-label-md text-label-md hover:underline flex items-center gap-1 font-semibold">
                View All <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
            <div className="flex flex-col gap-4">
              {/* Job Card 1 */}
              <div className="border border-outline-variant rounded-lg p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-surface-container-low transition-colors">
                <div>
                  <h4 className="font-label-lg text-body-lg font-bold text-on-surface mb-1">Software Engineer</h4>
                  <div className="flex items-center gap-3 text-on-surface-variant font-label-sm text-label-sm">
                    <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">groups</span> 42 candidates</span>
                    <span className="w-1 h-1 rounded-full bg-outline"></span>
                    <span className="text-primary font-bold flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">fiber_new</span> 12 new</span>
                  </div>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <button onClick={() => navigate('/recruiter/jobs')} className="flex-1 md:flex-none px-4 py-2 border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-container-high transition-colors font-medium">Manage Job</button>
                  <button onClick={() => navigate('/recruiter/screening')} className="flex-1 md:flex-none px-4 py-2 bg-primary-container text-on-primary-container rounded-lg font-label-md text-label-md font-bold hover:bg-primary-container/90 transition-colors">View Candidates</button>
                </div>
              </div>
              {/* Job Card 2 */}
              <div className="border border-outline-variant rounded-lg p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-surface-container-low transition-colors">
                <div>
                  <h4 className="font-label-lg text-body-lg font-bold text-on-surface mb-1">Data Analyst</h4>
                  <div className="flex items-center gap-3 text-on-surface-variant font-label-sm text-label-sm">
                    <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">groups</span> 31 candidates</span>
                    <span className="w-1 h-1 rounded-full bg-outline"></span>
                    <span className="text-primary font-bold flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">fiber_new</span> 8 new</span>
                  </div>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <button onClick={() => navigate('/recruiter/jobs')} className="flex-1 md:flex-none px-4 py-2 border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-container-high transition-colors font-medium">Manage Job</button>
                  <button onClick={() => navigate('/recruiter/screening')} className="flex-1 md:flex-none px-4 py-2 bg-primary-container text-on-primary-container rounded-lg font-label-md text-label-md font-bold hover:bg-primary-container/90 transition-colors">View Candidates</button>
                </div>
              </div>
              {/* Job Card 3 */}
              <div className="border border-outline-variant rounded-lg p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-surface-container-low transition-colors">
                <div>
                  <h4 className="font-label-lg text-body-lg font-bold text-on-surface mb-1">Machine Learning Intern</h4>
                  <div className="flex items-center gap-3 text-on-surface-variant font-label-sm text-label-sm">
                    <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">groups</span> 53 candidates</span>
                    <span className="w-1 h-1 rounded-full bg-outline"></span>
                    <span className="text-primary font-bold flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">fiber_new</span> 17 new</span>
                  </div>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <button onClick={() => navigate('/recruiter/jobs')} className="flex-1 md:flex-none px-4 py-2 border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-container-high transition-colors font-medium">Manage Job</button>
                  <button onClick={() => navigate('/recruiter/screening')} className="flex-1 md:flex-none px-4 py-2 bg-primary-container text-on-primary-container rounded-lg font-label-md text-label-md font-bold hover:bg-primary-container/90 transition-colors">View Candidates</button>
                </div>
              </div>
            </div>
          </section>

          {/* Top Candidates Table */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Top Candidates</h3>
              <Link to="/recruiter/screening" className="p-2 border border-outline-variant rounded-lg hover:bg-surface-container-low transition-colors flex items-center">
                <span className="material-symbols-outlined text-on-surface-variant text-sm">filter_list</span>
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                    <th className="py-3 px-4 font-semibold">Candidate</th>
                    <th className="py-3 px-4 font-semibold">Role</th>
                    <th className="py-3 px-4 font-semibold">Match Score</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="font-body-md text-body-md text-on-surface">
                  <tr className="border-b border-outline-variant/50 hover:bg-surface-container-low/50 transition-colors">
                    <td className="py-4 px-4 font-medium flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed font-label-sm font-bold text-xs">AS</div>
                      Aarav Sharma
                    </td>
                    <td className="py-4 px-4 text-on-surface-variant">Software Engineer</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-surface-container-highest rounded-full h-2 max-w-[60px]">
                          <div className="bg-primary h-2 rounded-full" style={{ width: '94%' }}></div>
                        </div>
                        <span className="font-label-md text-label-md font-bold text-primary">94%</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium bg-primary-fixed text-on-primary-fixed">Shortlisted</span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button onClick={() => navigate('/recruiter/candidates/aarav')} className="text-primary hover:underline font-label-md text-label-md font-semibold">Review</button>
                    </td>
                  </tr>
                  <tr className="border-b border-outline-variant/50 hover:bg-surface-container-low/50 transition-colors">
                    <td className="py-4 px-4 font-medium flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed font-label-sm font-bold text-xs">PS</div>
                      Priya Shah
                    </td>
                    <td className="py-4 px-4 text-on-surface-variant">Data Analyst</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-surface-container-highest rounded-full h-2 max-w-[60px]">
                          <div className="bg-secondary h-2 rounded-full" style={{ width: '89%' }}></div>
                        </div>
                        <span className="font-label-md text-label-md font-bold text-secondary">89%</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium bg-surface-container-highest text-on-surface">Review</span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button onClick={() => navigate('/recruiter/candidates/priya')} className="text-primary hover:underline font-label-md text-label-md font-semibold">Review</button>
                    </td>
                  </tr>
                  <tr className="border-b border-outline-variant/50 hover:bg-surface-container-low/50 transition-colors">
                    <td className="py-4 px-4 font-medium flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed font-label-sm font-bold text-xs">RM</div>
                      Rohan Mehta
                    </td>
                    <td className="py-4 px-4 text-on-surface-variant">Machine Learning</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-surface-container-highest rounded-full h-2 max-w-[60px]">
                          <div className="bg-tertiary h-2 rounded-full" style={{ width: '84%' }}></div>
                        </div>
                        <span className="font-label-md text-label-md font-bold text-tertiary">84%</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium bg-surface-container-highest text-on-surface">Review</span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button onClick={() => navigate('/recruiter/candidates/rohan')} className="text-primary hover:underline font-label-md text-label-md font-semibold">Review</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Column: AI Workflow, Charts, Activity */}
        <div className="flex flex-col gap-gutter">
          {/* AI Candidate Screening Card */}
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
                <span className="font-label-md text-label-md text-on-surface font-medium">Upload Resumes</span>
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

          {/* Candidate Distribution Chart */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <h3 className="font-headline-md text-headline-md text-on-surface mb-6 font-bold">Candidate Distribution</h3>
            <div className="flex flex-col gap-4">
              <div>
                <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant mb-1">
                  <span>90-100% Match</span>
                  <span className="font-bold text-on-surface">8</span>
                </div>
                <div className="w-full bg-surface-container-highest rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full" style={{ width: '15%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant mb-1">
                  <span>80-89% Match</span>
                  <span className="font-bold text-on-surface">19</span>
                </div>
                <div className="w-full bg-surface-container-highest rounded-full h-2">
                  <div className="bg-primary/80 h-2 rounded-full" style={{ width: '35%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant mb-1">
                  <span>70-79% Match</span>
                  <span className="font-bold text-on-surface">15</span>
                </div>
                <div className="w-full bg-surface-container-highest rounded-full h-2">
                  <div className="bg-primary/60 h-2 rounded-full" style={{ width: '28%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant mb-1">
                  <span>Below 70%</span>
                  <span className="font-bold text-on-surface">10</span>
                </div>
                <div className="w-full bg-surface-container-highest rounded-full h-2">
                  <div className="bg-outline-variant h-2 rounded-full" style={{ width: '22%' }}></div>
                </div>
              </div>
            </div>
          </section>

          {/* Recent Activity */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <h3 className="font-headline-md text-headline-md text-on-surface mb-6 font-bold">Recent Activity</h3>
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                <div>
                  <p className="font-body-md text-body-md text-on-surface"><span className="font-bold">Aarav Sharma</span> was shortlisted for Software Engineer.</p>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">2 hours ago</span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-secondary mt-2"></div>
                <div>
                  <p className="font-body-md text-body-md text-on-surface">AI Screening completed for <span className="font-bold">Data Analyst</span> role.</p>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">4 hours ago</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
