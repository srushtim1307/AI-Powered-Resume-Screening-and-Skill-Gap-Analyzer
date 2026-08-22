import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AnalysisHistory() {
  const navigate = useNavigate();
  const [filterType, setFilterType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(1);

  const historyItems = [
    {
      id: 1,
      date: 'Aug 21',
      type: 'Job Match',
      icon: 'work',
      targetRole: 'Software Engineer',
      matchScore: '87%',
      scoreVal: 87,
      status: 'Completed',
      fileName: 'Alex_Johnson_Resume.pdf',
      matchedCount: 11,
      gapCount: 4,
      skills: ['React', 'TypeScript', 'Node.js', '+8 more']
    },
    {
      id: 2,
      date: 'Aug 20',
      type: 'Resume Analysis',
      icon: 'analytics',
      targetRole: '—',
      matchScore: '84%',
      scoreVal: 84,
      status: 'Completed',
      fileName: 'Alex_Johnson_Resume.pdf',
      matchedCount: 18,
      gapCount: 5,
      skills: ['Python', 'Java', 'SQL', 'Git', '+14 more']
    },
    {
      id: 3,
      date: 'Aug 18',
      type: 'Job Match',
      icon: 'work',
      targetRole: 'Data Analyst',
      matchScore: '81%',
      scoreVal: 81,
      status: 'Completed',
      fileName: 'Alex_Johnson_Resume_v2.pdf',
      matchedCount: 9,
      gapCount: 6,
      skills: ['SQL', 'Python', 'Tableau', '+6 more']
    },
    {
      id: 4,
      date: 'Aug 15',
      type: 'Skill Gap',
      icon: 'trending_up',
      targetRole: 'Lead UI Engineer',
      matchScore: '92%',
      scoreVal: 92,
      status: 'Completed',
      fileName: 'Alex_Johnson_Resume.pdf',
      matchedCount: 15,
      gapCount: 2,
      skills: ['React', 'TailwindCSS', 'Figma', '+12 more']
    }
  ];

  const filteredItems = historyItems.filter((item) => {
    if (filterType === 'Resume Analysis' && item.type !== 'Resume Analysis') return false;
    if (filterType === 'Job Matching' && item.type !== 'Job Match') return false;
    if (filterType === 'Skill Gap' && item.type !== 'Skill Gap') return false;
    if (searchQuery && !item.targetRole.toLowerCase().includes(searchQuery.toLowerCase()) && !item.type.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const selectedItem = historyItems.find((i) => i.id === selectedId) || historyItems[0];

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full flex-1 flex flex-col lg:flex-row gap-8">
      {/* Left Column: Main History List */}
      <div className="flex-1 flex flex-col gap-8 max-w-[800px]">
        {/* Page Header */}
        <section>
          <h1 className="text-headline-lg font-headline-lg text-on-background mb-2">Analysis History</h1>
          <p className="text-body-md font-body-md text-on-surface-variant">View and manage your previous resume and job matching analyses.</p>
        </section>

        {/* Summary Cards (Bento Style) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-[0px_1px_3px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-3 text-on-surface-variant">
              <span className="material-symbols-outlined text-[20px]">analytics</span>
              <span className="font-label-md text-label-md">Total Analyses</span>
            </div>
            <div className="text-headline-lg font-headline-lg text-primary font-bold">12</div>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-[0px_1px_3px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-3 text-on-surface-variant">
              <span className="material-symbols-outlined text-[20px]">track_changes</span>
              <span className="font-label-md text-label-md">Average Match</span>
            </div>
            <div className="text-headline-lg font-headline-lg text-primary font-bold">84%</div>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-[0px_1px_3px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-3 text-on-surface-variant">
              <span className="material-symbols-outlined text-[20px]">event</span>
              <span className="font-label-md text-label-md">Last Analysis</span>
            </div>
            <div className="text-headline-lg font-headline-lg text-on-background font-bold">Today</div>
          </div>
        </section>

        {/* Filter Bar */}
        <section className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-64">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">search</span>
            <input
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-10 pr-4 py-2 font-body-md text-body-md text-on-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
              placeholder="Search analyses..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
            {['All', 'Resume Analysis', 'Job Matching', 'Skill Gap'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterType(tab)}
                className={`px-4 py-1.5 rounded-full font-label-sm text-label-sm whitespace-nowrap transition-colors ${
                  filterType === tab
                    ? 'bg-primary-container text-on-primary font-semibold'
                    : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:bg-surface-variant'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-auto">
            <select className="appearance-none bg-surface-container-lowest border border-outline-variant rounded-lg pl-4 pr-10 py-2 font-body-md text-body-md text-on-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none cursor-pointer w-full">
              <option>All Time</option>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
            <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">arrow_drop_down</span>
          </div>
        </section>

        {/* History Table */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-[0px_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container border-b border-outline-variant">
                  <th className="px-5 py-3 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Date</th>
                  <th className="px-5 py-3 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Analysis Type</th>
                  <th className="px-5 py-3 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Target Role</th>
                  <th className="px-5 py-3 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Match Score</th>
                  <th className="px-5 py-3 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Status</th>
                  <th className="px-5 py-3 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredItems.map((item) => {
                  const isSelected = selectedId === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={`hover:bg-surface-container-low transition-colors cursor-pointer ${
                        isSelected ? 'bg-primary-container/5 border-l-4 border-primary' : 'border-l-4 border-transparent'
                      }`}
                    >
                      <td className="px-5 py-4 font-body-md text-body-md text-on-background">{item.date}</td>
                      <td className="px-5 py-4 font-body-md text-body-md text-on-background flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px] text-on-surface-variant">{item.icon}</span>
                        {item.type}
                      </td>
                      <td className="px-5 py-4 font-body-md text-body-md text-on-background">{item.targetRole}</td>
                      <td className="px-5 py-4 font-body-md text-body-md text-primary font-semibold">{item.matchScore}</td>
                      <td className="px-5 py-4 font-body-md text-body-md">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#eef2ff] text-primary border border-primary-fixed-dim">
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right flex justify-end gap-3" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => navigate('/applicant/analysis/results')}
                          className="text-primary hover:text-primary-container font-label-md text-label-md transition-colors font-semibold"
                        >
                          View
                        </button>
                        <button className="text-outline hover:text-error transition-colors" title="Delete record">
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Right Column: Detailed Preview Panel */}
      <aside className="w-full lg:w-[380px] shrink-0">
        <div className="bg-surface-container-lowest/80 backdrop-blur-md border border-outline-variant rounded-2xl shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)] sticky top-24 overflow-hidden flex flex-col">
          {/* Preview Header */}
          <div className="bg-surface-container p-6 border-b border-outline-variant relative">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#7800ce_1px,transparent_1px)] [background-size:16px_16px]"></div>
            <div className="relative z-10 flex justify-between items-start">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-container-lowest text-on-surface-variant text-xs font-medium mb-3 border border-outline-variant shadow-sm">
                  <span className="material-symbols-outlined text-[14px]">{selectedItem.icon}</span>
                  {selectedItem.type}
                </span>
                <h3 className="text-headline-md font-headline-md text-on-background leading-tight mb-1">
                  {selectedItem.targetRole !== '—' ? selectedItem.targetRole : 'Comprehensive Analysis'}
                </h3>
                <p className="text-label-sm font-label-sm text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">description</span>
                  {selectedItem.fileName}
                </p>
              </div>
            </div>
          </div>

          {/* Preview Body */}
          <div className="p-6 flex-1 overflow-y-auto">
            {/* Score Hero */}
            <div className="flex items-center justify-center mb-8">
              <div className="relative w-32 h-32 rounded-full border-[8px] border-surface-container flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    className="text-primary"
                    cx="50"
                    cy="50"
                    fill="none"
                    r="46"
                    stroke="currentColor"
                    strokeDasharray="289"
                    strokeDashoffset={289 - (289 * selectedItem.scoreVal) / 100}
                    strokeWidth="8"
                  />
                </svg>
                <div className="text-center">
                  <div className="text-headline-lg font-headline-lg text-primary font-bold leading-none">{selectedItem.matchScore}</div>
                  <div className="text-label-sm font-label-sm text-on-surface-variant mt-1">Match</div>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant text-center">
                <div className="text-headline-md font-headline-md text-on-background font-semibold">{selectedItem.matchedCount}</div>
                <div className="text-label-sm font-label-sm text-on-surface-variant mt-1 flex items-center justify-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-tertiary">check_circle</span>
                  Skills Matched
                </div>
              </div>
              <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant text-center">
                <div className="text-headline-md font-headline-md text-on-background font-semibold">{selectedItem.gapCount}</div>
                <div className="text-label-sm font-label-sm text-on-surface-variant mt-1 flex items-center justify-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-error">warning</span>
                  Skill Gaps
                </div>
              </div>
            </div>

            {/* Mini Details */}
            <div className="space-y-3">
              <h4 className="text-label-md font-label-md text-on-background font-semibold border-b border-outline-variant pb-2">Top Matched Skills</h4>
              <div className="flex flex-wrap gap-2">
                {selectedItem.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded bg-primary-container/10 text-primary text-label-sm font-label-sm border border-primary/20"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Preview Footer / Actions */}
          <div className="p-6 bg-surface-container-lowest border-t border-outline-variant flex flex-col gap-3">
            <button
              onClick={() => navigate('/applicant/analysis/results')}
              className="w-full py-2.5 bg-primary-container text-on-primary font-label-md text-label-md rounded-lg shadow-sm hover:opacity-90 transition-opacity flex justify-center items-center gap-2 font-semibold"
            >
              <span className="material-symbols-outlined text-[18px]">open_in_new</span>
              View Full Analysis
            </button>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/applicant/skill-gaps')}
                className="flex-1 py-2 bg-surface-container-lowest border border-outline text-on-background font-label-md text-label-md rounded-lg hover:bg-surface-container transition-colors"
              >
                View Skill Gaps
              </button>
              <button
                onClick={() => window.print()}
                className="w-10 h-10 flex items-center justify-center bg-surface-container-lowest border border-outline text-on-surface-variant rounded-lg hover:bg-surface-container transition-colors"
                title="Download Report"
              >
                <span className="material-symbols-outlined text-[20px]">download</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
