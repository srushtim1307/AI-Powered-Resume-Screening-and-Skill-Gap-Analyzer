import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SkillGaps() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');

  const skillsData = [
    { name: 'React', category: 'Technical', required: 'Advanced', resume: 'Advanced', status: 'Matched', importance: 'Critical' },
    { name: 'JavaScript / TypeScript', category: 'Technical', required: 'Advanced', resume: 'Advanced', status: 'Matched', importance: 'Critical' },
    { name: 'HTML5 & CSS3', category: 'Technical', required: 'Advanced', resume: 'Advanced', status: 'Matched', importance: 'High' },
    { name: 'Git & Version Control', category: 'Technical', required: 'Intermediate', resume: 'Advanced', status: 'Matched', importance: 'High' },
    { name: 'REST APIs & GraphQL', category: 'Technical', required: 'Intermediate', resume: 'Intermediate', status: 'Matched', importance: 'High' },
    { name: 'Docker & Containerization', category: 'DevOps', required: 'Intermediate', resume: 'Not Found', status: 'Missing', importance: 'Critical' },
    { name: 'CI/CD Pipelines (GitHub Actions)', category: 'DevOps', required: 'Intermediate', resume: 'Beginner', status: 'Partial', importance: 'Medium' },
    { name: 'Cloud Services (AWS / GCP)', category: 'Cloud', required: 'Intermediate', resume: 'Not Found', status: 'Missing', importance: 'High' },
    { name: 'State Management (Redux / Zustand)', category: 'Technical', required: 'Advanced', resume: 'Advanced', status: 'Matched', importance: 'High' },
    { name: 'Unit Testing (Jest / Vitest)', category: 'Technical', required: 'Intermediate', resume: 'Not Found', status: 'Missing', importance: 'Medium' },
    { name: 'Agile / Scrum Collaboration', category: 'Soft Skills', required: 'Proficient', resume: 'Proficient', status: 'Matched', importance: 'Medium' },
  ];

  const filteredSkills = skillsData.filter((s) => {
    if (activeTab === 'matched') return s.status === 'Matched';
    if (activeTab === 'missing') return s.status === 'Missing';
    if (activeTab === 'partial') return s.status === 'Partial';
    return true;
  });

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full space-y-8 pb-20">
      {/* Header Section */}
      <div>
        <h1 className="font-headline-lg text-headline-lg text-on-background">Skill Gap Analysis</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-2 max-w-3xl">
          Understand which skills you already have and what you need to improve for your target role.
        </p>
      </div>

      {/* Target Job Card */}
      <div className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-surface-container-high rounded-lg flex items-center justify-center text-primary">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>work</span>
          </div>
          <div>
            <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Target Role</div>
            <h2 className="font-headline-md text-headline-md text-on-surface">Software Engineer</h2>
            <div className="font-body-md text-body-md text-on-surface-variant flex items-center space-x-2 mt-1">
              <span className="material-symbols-outlined text-[16px]">business</span>
              <span>Example Technology Company</span>
            </div>
          </div>
        </div>
        <div className="mt-4 md:mt-0 flex items-center space-x-6">
          <div className="text-right">
            <div className="font-display text-3xl font-bold text-primary">87%</div>
            <div className="font-label-sm text-label-sm text-on-surface-variant">Overall Match</div>
          </div>
          <button
            onClick={() => navigate('/applicant/job-matching')}
            className="px-4 py-2 bg-surface border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-container-low transition-colors"
          >
            Change Job
          </button>
        </div>
      </div>

      {/* Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1 */}
        <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-sm border-l-4 border-l-surface-container-high">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant">
              <span className="material-symbols-outlined">list_alt</span>
            </div>
          </div>
          <div className="font-display text-3xl font-bold text-on-surface mb-1">15</div>
          <div className="font-label-md text-label-md text-on-surface-variant">Skills Required</div>
        </div>

        {/* Metric 2 */}
        <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-sm border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
              <span className="material-symbols-outlined">check_circle</span>
            </div>
          </div>
          <div className="font-display text-3xl font-bold text-on-surface mb-1">11</div>
          <div className="font-label-md text-label-md text-on-surface-variant">Skills Matched</div>
        </div>

        {/* Metric 3 */}
        <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-sm border-l-4 border-l-rose-500">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-700">
              <span className="material-symbols-outlined">warning</span>
            </div>
          </div>
          <div className="font-display text-3xl font-bold text-on-surface mb-1">4</div>
          <div className="font-label-md text-label-md text-on-surface-variant">Skills Missing</div>
        </div>

        {/* Metric 4 */}
        <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-sm border-l-4 border-l-primary">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined">analytics</span>
            </div>
          </div>
          <div className="font-display text-3xl font-bold text-primary mb-1">73%</div>
          <div className="font-label-md text-label-md text-on-surface-variant">Skill Match Rate</div>
        </div>
      </div>

      {/* Detailed Skill Breakdown Table */}
      <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-headline-md text-[18px] font-bold text-on-surface">Skill Breakdown</h3>
            <p className="font-label-sm text-label-sm text-on-surface-variant">Detailed mapping against job posting requirements</p>
          </div>
          <div className="flex items-center gap-2">
            {['all', 'matched', 'missing', 'partial'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
                  activeTab === tab
                    ? 'bg-primary-container text-white'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container/50 border-b border-outline-variant/30 text-xs uppercase font-semibold text-on-surface-variant">
                <th className="px-6 py-3.5">Skill Name</th>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Required Level</th>
                <th className="px-6 py-3.5">Resume Level</th>
                <th className="px-6 py-3.5">Importance</th>
                <th className="px-6 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20 text-sm font-body-md">
              {filteredSkills.map((skill, idx) => (
                <tr key={idx} className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-on-surface">{skill.name}</td>
                  <td className="px-6 py-4 text-on-surface-variant">{skill.category}</td>
                  <td className="px-6 py-4 text-on-surface">{skill.required}</td>
                  <td className="px-6 py-4 text-on-surface-variant">{skill.resume}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                        skill.importance === 'Critical'
                          ? 'bg-error/10 text-error'
                          : skill.importance === 'High'
                          ? 'bg-primary-container/10 text-primary'
                          : 'bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      {skill.importance}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        skill.status === 'Matched'
                          ? 'bg-emerald-100 text-emerald-800'
                          : skill.status === 'Missing'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {skill.status === 'Matched' ? 'check_circle' : skill.status === 'Missing' ? 'cancel' : 'pending'}
                      </span>
                      {skill.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
