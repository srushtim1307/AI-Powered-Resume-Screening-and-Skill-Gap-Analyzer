import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function JobPostings() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const jobs = [
    {
      id: 1,
      title: 'Software Engineer',
      location: 'Pune · Hybrid',
      type: 'Full-time',
      candidates: 42,
      matches: 12,
      created: 'Aug 21',
      status: 'Active',
    },
    {
      id: 2,
      title: 'Data Analyst',
      location: 'Pune · On-site',
      type: 'Full-time',
      candidates: 31,
      matches: 9,
      created: 'Aug 18',
      status: 'Active',
    },
    {
      id: 3,
      title: 'Machine Learning Intern',
      location: 'Remote',
      type: 'Internship',
      candidates: 53,
      matches: 16,
      created: 'Aug 15',
      status: 'Active',
    },
    {
      id: 4,
      title: 'Frontend Developer',
      location: 'Pune · Hybrid',
      type: 'Full-time',
      candidates: 0,
      matches: 0,
      created: 'Aug 10',
      status: 'Draft',
    },
  ];

  const filteredJobs = jobs.filter((job) => {
    if (filter === 'Active' && job.status !== 'Active') return false;
    if (filter === 'Draft' && job.status !== 'Draft') return false;
    if (filter === 'Closed' && job.status !== 'Closed') return false;
    if (searchQuery && !job.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="p-margin-mobile md:p-gutter xl:p-margin-desktop space-y-xl pb-20">
      {/* Page Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-md mb-lg">
        <div>
          <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface tracking-tight">Job Postings</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">Create, manage, and monitor your job openings.</p>
        </div>
        <button
          onClick={() => navigate('/recruiter/jobs/new')}
          className="bg-primary-container text-on-primary font-label-md text-label-md py-2.5 px-6 rounded-lg shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 group whitespace-nowrap self-start md:self-auto font-semibold"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Create New Job
        </button>
      </div>

      {/* Summary Cards Bento Layout */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-sm md:gap-md">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-primary/5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
          <div className="flex items-center justify-between mb-sm relative z-10">
            <span className="font-label-md text-label-md text-on-surface-variant font-medium">Active Jobs</span>
            <span className="material-symbols-outlined text-primary text-[20px]">work</span>
          </div>
          <div className="font-display text-headline-lg text-on-surface relative z-10 font-bold">4</div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-outline/5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
          <div className="flex items-center justify-between mb-sm relative z-10">
            <span className="font-label-md text-label-md text-on-surface-variant font-medium">Drafts</span>
            <span className="material-symbols-outlined text-outline text-[20px]">draft</span>
          </div>
          <div className="font-display text-headline-lg text-on-surface relative z-10 font-bold">2</div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-tertiary-container/5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
          <div className="flex items-center justify-between mb-sm relative z-10">
            <span className="font-label-md text-label-md text-on-surface-variant font-medium">Total Candidates</span>
            <span className="material-symbols-outlined text-tertiary-container text-[20px]">groups</span>
          </div>
          <div className="font-display text-headline-lg text-on-surface relative z-10 font-bold">126</div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-secondary/5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
          <div className="flex items-center justify-between mb-sm relative z-10">
            <span className="font-label-md text-label-md text-on-surface-variant font-medium">Positions Filled</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">task_alt</span>
          </div>
          <div className="font-display text-headline-lg text-on-surface relative z-10 font-bold">3</div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Main Data Table Area (Spans 8 cols) */}
        <div className="lg:col-span-8 space-y-md">
          {/* Toolbar */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-sm shadow-sm flex flex-col md:flex-row items-center gap-sm justify-between">
            <div className="relative w-full md:w-64">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">search</span>
              <input
                className="w-full bg-surface border border-outline-variant rounded-lg py-1.5 pl-9 pr-3 font-body-md text-[14px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Search jobs..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
              <div className="flex gap-1 bg-surface-container-low p-1 rounded-lg border border-outline-variant shrink-0">
                {['All', 'Active', 'Draft', 'Closed'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className={`px-3 py-1 rounded-md font-label-sm text-label-sm transition-colors ${
                      filter === tab
                        ? 'bg-surface shadow-sm text-on-surface font-semibold border border-outline-variant/50'
                        : 'hover:bg-surface-variant/50 text-on-surface-variant'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* The Table Card */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface/50 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                    <th className="p-md font-semibold">Job Title &amp; Details</th>
                    <th className="p-md font-semibold">Candidates</th>
                    <th className="p-md font-semibold">Match Status</th>
                    <th className="p-md font-semibold hidden md:table-cell">Created</th>
                    <th className="p-md font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/60 font-body-md text-[14px]">
                  {filteredJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-surface-container-low transition-colors group relative">
                      <td className="p-md relative">
                        <div className="font-label-md text-[15px] font-semibold text-on-surface group-hover:text-primary transition-colors">
                          {job.title}
                        </div>
                        <div className="flex items-center gap-1 mt-1 text-on-surface-variant text-[12px]">
                          <span className="material-symbols-outlined text-[14px]">location_on</span>
                          <span>{job.location}</span>
                          <span className="mx-1 text-outline-variant">•</span>
                          <span className="material-symbols-outlined text-[14px]">work</span>
                          <span>{job.type}</span>
                        </div>
                      </td>
                      <td className="p-md align-top pt-md">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-on-surface">{job.candidates}</span>
                          <span className="text-on-surface-variant text-[12px]">candidates</span>
                        </div>
                      </td>
                      <td className="p-md align-top pt-md">
                        {job.status === 'Draft' ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-variant/50 text-on-surface-variant border border-outline-variant/30">
                            <span className="material-symbols-outlined text-[16px]">pending</span>
                            <span className="font-label-sm text-[12px]">Not screened</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-tertiary-container/10 text-tertiary-container border border-tertiary-container/20 font-medium">
                            <span className="material-symbols-outlined text-[16px]">verified</span>
                            <span className="font-label-sm text-[12px]">{job.matches} strong matches</span>
                          </div>
                        )}
                      </td>
                      <td className="p-md align-top pt-md hidden md:table-cell text-on-surface-variant">
                        <div className="flex flex-col gap-2">
                          <span>{job.created}</span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label-sm text-[10px] w-max ${
                              job.status === 'Active' ? 'bg-surface-tint/10 text-primary' : 'bg-outline-variant/30 text-on-surface-variant'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${job.status === 'Active' ? 'bg-primary' : 'bg-outline'}`}></span>
                            {job.status}
                          </span>
                        </div>
                      </td>
                      <td className="p-md align-top pt-md text-right">
                        <button
                          onClick={() => navigate('/recruiter/screening')}
                          className="bg-surface border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary font-label-md text-[13px] py-1.5 px-3 rounded-md transition-all shadow-sm font-semibold"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Job Performance */}
        <div className="lg:col-span-4 space-y-md">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-md flex flex-col h-full relative overflow-hidden">
            <div className="mb-lg border-b border-outline-variant/50 pb-sm">
              <h3 className="font-headline-md text-[18px] font-semibold text-on-surface">Job Performance</h3>
              <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">Software Engineer <span className="text-outline-variant px-1">|</span> Pune</p>
            </div>
            {/* Funnel Stats */}
            <div className="space-y-4 flex-1">
              <div>
                <div className="flex justify-between items-end mb-1">
                  <span className="font-label-md text-[13px] text-on-surface-variant">Candidates Applied</span>
                  <span className="font-label-md text-[15px] font-semibold text-on-surface">42</span>
                </div>
                <div className="h-2 w-full bg-surface-variant rounded-full overflow-hidden">
                  <div className="h-full bg-primary-container/40 rounded-full" style={{ width: '100%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-end mb-1">
                  <span className="font-label-md text-[13px] text-on-surface-variant">AI Screened</span>
                  <span className="font-label-md text-[15px] font-semibold text-on-surface">35</span>
                </div>
                <div className="h-2 w-full bg-surface-variant rounded-full overflow-hidden">
                  <div className="h-full bg-primary-container/70 rounded-full" style={{ width: '83%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-end mb-1">
                  <span className="font-label-md text-[13px] text-on-surface-variant">Shortlisted (Strong Match)</span>
                  <span className="font-label-md text-[15px] font-semibold text-tertiary-container">12</span>
                </div>
                <div className="h-2 w-full bg-surface-variant rounded-full overflow-hidden">
                  <div className="h-full bg-tertiary-container rounded-full" style={{ width: '28%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-end mb-1">
                  <span className="font-label-md text-[13px] text-on-surface-variant">Interview Stage</span>
                  <span className="font-label-md text-[15px] font-semibold text-secondary">5</span>
                </div>
                <div className="h-2 w-full bg-surface-variant rounded-full overflow-hidden">
                  <div className="h-full bg-secondary rounded-full" style={{ width: '12%' }}></div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="mt-xl pt-md border-t border-outline-variant/50">
              <div className="flex items-center gap-2 mb-md">
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant">history</span>
                <h4 className="font-label-md text-[14px] font-semibold text-on-surface">Recent Activity</h4>
              </div>
              <ul className="space-y-sm relative before:absolute before:inset-y-0 before:left-[11px] before:w-[2px] before:bg-outline-variant/30">
                <li className="relative pl-7 group">
                  <div className="absolute left-0 top-1.5 w-[24px] h-[24px] bg-surface rounded-full border-[2px] border-primary-container/40 flex items-center justify-center z-10">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                  </div>
                  <p className="font-body-md text-[13px] text-on-surface leading-tight pt-1">12 new candidates added to Software Engineer</p>
                  <span className="font-label-sm text-[11px] text-on-surface-variant">2 hours ago</span>
                </li>
                <li className="relative pl-7 group">
                  <div className="absolute left-0 top-1.5 w-[24px] h-[24px] bg-surface rounded-full border-[2px] border-outline-variant flex items-center justify-center z-10">
                    <span className="material-symbols-outlined text-[12px] text-outline">fact_check</span>
                  </div>
                  <p className="font-body-md text-[13px] text-on-surface-variant leading-tight pt-1">Candidate screening completed</p>
                  <span className="font-label-sm text-[11px] text-on-surface-variant">Yesterday</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
