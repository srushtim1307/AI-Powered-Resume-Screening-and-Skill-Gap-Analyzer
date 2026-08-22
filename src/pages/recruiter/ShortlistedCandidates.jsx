import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ShortlistedCandidates() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [selectedCandidate, setSelectedCandidate] = useState('aarav');
  const [note, setNote] = useState('');
  const [notesList, setNotesList] = useState([
    {
      author: 'Alex Sharma',
      time: 'Just now',
      text: 'Strong technical profile. Consider for first-round interview focusing on system design architecture.',
    },
  ]);

  const candidates = [
    {
      id: 'aarav',
      name: 'Alex Sharma',
      score: 94,
      skillsMatch: '14/15',
      experience: '4 Years',
      status: 'Interview Ready',
      added: 'Today',
      matchedSkills: ['Python', 'SQL', 'Git', 'ML', 'REST APIs'],
      skillGaps: ['AWS', 'Kubernetes'],
      insight: 'Strong alignment with required technical skills and experience. Demonstrates excellent system design capabilities.',
    },
    {
      id: 'priya',
      name: 'Priya Shah',
      score: 89,
      skillsMatch: '12/15',
      experience: '3 Years',
      status: 'Shortlisted',
      added: 'Yesterday',
      matchedSkills: ['Python', 'SQL', 'Pandas', 'Tableau'],
      skillGaps: ['Docker', 'CI/CD'],
      insight: 'Exceptional data modeling and querying experience. Strong candidate for analytical backend positions.',
    },
    {
      id: 'rohan',
      name: 'Rohan Mehta',
      score: 84,
      skillsMatch: '11/15',
      experience: '5 Years',
      status: 'Under Review',
      added: '2 days ago',
      matchedSkills: ['Python', 'FastAPI', 'ML', 'Deep Learning'],
      skillGaps: ['React', 'TypeScript'],
      insight: 'Extensive ML background, would require short onboarding on front-end components.',
    },
    {
      id: 'ananya',
      name: 'Ananya Patel',
      score: 82,
      skillsMatch: '10/15',
      experience: '2 Years',
      status: 'Shortlisted',
      added: '3 days ago',
      matchedSkills: ['JavaScript', 'React', 'CSS', 'REST APIs'],
      skillGaps: ['Python', 'SQL'],
      insight: 'Great UI design sense with solid modern frontend skill set.',
    },
  ];

  const currentCandidate = candidates.find((c) => c.id === selectedCandidate) || candidates[0];

  const filteredCandidates = candidates.filter((c) => {
    if (filter === 'Shortlisted' && c.status !== 'Shortlisted') return false;
    if (filter === 'Interview' && c.status !== 'Interview Ready') return false;
    if (filter === 'Under Review' && c.status !== 'Under Review') return false;
    return true;
  });

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setNotesList([{ author: currentCandidate.name, time: 'Just now', text: note.trim() }, ...notesList]);
    setNote('');
  };

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto flex flex-col gap-2xl pb-20">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold">Shortlisted Candidates</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-xs">
            Manage candidates selected for further evaluation.
          </p>
        </div>
        <div className="flex items-center gap-md bg-surface-container-lowest border border-outline-variant rounded-lg p-sm pr-md shadow-sm">
          <div className="bg-surface-container p-sm rounded-md text-primary">
            <span className="material-symbols-outlined">work</span>
          </div>
          <div>
            <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Selected Job</p>
            <p className="font-label-md text-label-md text-on-surface font-semibold">Software Engineer</p>
          </div>
          <button
            onClick={() => navigate('/recruiter/jobs')}
            className="ml-lg text-primary hover:text-primary-container transition-colors p-sm rounded-md hover:bg-surface-container-low"
            title="Change Job"
          >
            <span className="material-symbols-outlined">swap_horiz</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm flex flex-col gap-xs hover:-translate-y-1 transition-transform duration-300">
          <div className="flex items-center justify-between text-on-surface-variant mb-sm">
            <span className="font-label-md text-label-md font-medium">Shortlisted</span>
            <span className="material-symbols-outlined text-outline">group</span>
          </div>
          <div className="font-display text-display text-on-surface font-bold">12</div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm flex flex-col gap-xs hover:-translate-y-1 transition-transform duration-300 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-2 h-full bg-primary"></div>
          <div className="flex items-center justify-between text-on-surface-variant mb-sm">
            <span className="font-label-md text-label-md font-medium">Strong Matches</span>
            <span className="material-symbols-outlined text-primary">verified</span>
          </div>
          <div className="font-display text-display text-on-surface font-bold">8</div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm flex flex-col gap-xs hover:-translate-y-1 transition-transform duration-300">
          <div className="flex items-center justify-between text-on-surface-variant mb-sm">
            <span className="font-label-md text-label-md font-medium">Under Review</span>
            <span className="material-symbols-outlined text-outline">pending_actions</span>
          </div>
          <div className="font-display text-display text-on-surface font-bold">3</div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm flex flex-col gap-xs hover:-translate-y-1 transition-transform duration-300">
          <div className="flex items-center justify-between text-on-surface-variant mb-sm">
            <span className="font-label-md text-label-md font-medium">Interview Ready</span>
            <span className="material-symbols-outlined text-secondary">forum</span>
          </div>
          <div className="font-display text-display text-on-surface font-bold">5</div>
        </div>
      </div>

      {/* Complex Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
        {/* Main Content Canvas (Left 8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-xl">
          {/* Filters & Bulk Actions */}
          <div className="flex flex-col gap-md">
            {/* Filter Bar */}
            <div className="flex items-center justify-between border-b border-outline-variant pb-md overflow-x-auto">
              <div className="flex items-center gap-lg">
                {['All', 'Shortlisted', 'Interview', 'Under Review'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className={`font-label-md text-label-md pb-md -mb-[17px] border-b-2 transition-colors whitespace-nowrap ${
                      filter === tab ? 'border-primary text-primary font-semibold' : 'border-transparent text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Bulk Actions */}
            <div className="flex flex-wrap items-center gap-md p-md bg-surface-container rounded-lg border border-outline-variant/50">
              <span className="font-label-sm text-label-sm text-on-surface-variant ml-sm mr-auto font-medium">1 selected</span>
              <button className="text-on-surface-variant hover:text-error bg-surface-container-lowest border border-outline-variant px-md py-sm rounded-md shadow-sm transition-colors font-label-md text-label-md flex items-center gap-sm font-semibold">
                <span className="material-symbols-outlined text-[18px]">delete</span>
                Remove
              </button>
              <button className="text-primary hover:text-primary-container bg-surface-container-lowest border border-primary px-md py-sm rounded-md shadow-sm transition-colors font-label-md text-label-md flex items-center gap-sm font-semibold">
                <span className="material-symbols-outlined text-[18px]">download</span>
                Export
              </button>
              <button className="bg-primary text-on-primary hover:bg-primary/90 px-md py-sm rounded-md shadow-sm transition-colors font-label-md text-label-md flex items-center gap-sm font-semibold">
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                Move to Interview
              </button>
            </div>
          </div>

          {/* Candidate Table */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface/50 border-b border-outline-variant text-xs uppercase tracking-wider font-semibold text-on-surface-variant">
                    <th className="py-md px-md w-12 text-center">
                      <input checked readOnly className="rounded border-outline text-primary focus:ring-primary h-4 w-4" type="checkbox" />
                    </th>
                    <th className="py-md px-md">Candidate</th>
                    <th className="py-md px-md">Match Score</th>
                    <th className="py-md px-md">Skills Match</th>
                    <th className="py-md px-md">Experience</th>
                    <th className="py-md px-md">Status</th>
                    <th className="py-md px-md">Added</th>
                    <th className="py-md px-md text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/50 text-sm">
                  {filteredCandidates.map((cand) => {
                    const isSelected = selectedCandidate === cand.id;
                    return (
                      <tr
                        key={cand.id}
                        onClick={() => setSelectedCandidate(cand.id)}
                        className={`hover:bg-surface-container-low transition-colors cursor-pointer ${
                          isSelected ? 'bg-primary-container/10 font-medium' : ''
                        }`}
                      >
                        <td className="py-md px-md text-center" onClick={(e) => e.stopPropagation()}>
                          <input checked={isSelected} onChange={() => setSelectedCandidate(cand.id)} className="rounded border-outline text-primary focus:ring-primary h-4 w-4" type="checkbox" />
                        </td>
                        <td className="py-md px-md">
                          <div className="flex items-center gap-sm">
                            <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold text-xs">
                              {cand.name.split(' ').map((n) => n[0]).join('')}
                            </div>
                            <p className="font-label-md text-label-md text-on-surface font-semibold">{cand.name}</p>
                          </div>
                        </td>
                        <td className="py-md px-md">
                          <div className="flex items-center gap-xs text-primary font-bold">
                            <span className="material-symbols-outlined text-[18px]">military_tech</span>
                            {cand.score}%
                          </div>
                        </td>
                        <td className="py-md px-md text-on-surface-variant">{cand.skillsMatch}</td>
                        <td className="py-md px-md text-on-surface-variant">{cand.experience}</td>
                        <td className="py-md px-md">
                          <span
                            className={`inline-flex items-center px-sm py-xs rounded-md text-[11px] font-semibold tracking-wide uppercase border ${
                              cand.status === 'Interview Ready'
                                ? 'bg-tertiary-container/15 text-tertiary border-tertiary-fixed-dim'
                                : cand.status === 'Shortlisted'
                                ? 'bg-primary-container/15 text-primary border-inverse-primary'
                                : 'bg-surface-container-highest text-on-surface-variant border-outline-variant'
                            }`}
                          >
                            {cand.status}
                          </span>
                        </td>
                        <td className="py-md px-md text-on-surface-variant font-label-sm text-xs">{cand.added}</td>
                        <td className="py-md px-md text-center" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => navigate(`/recruiter/candidates/${cand.id}`)}
                            className="text-primary hover:underline font-label-md text-xs font-semibold"
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Compare Section */}
          <div>
            <h2 className="font-headline-md text-headline-md text-on-surface mb-md font-bold">Compare Candidates</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter">
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm flex flex-col gap-md relative">
                <div className="absolute top-0 right-0 p-sm text-primary">
                  <span className="material-symbols-outlined">auto_awesome</span>
                </div>
                <div className="flex items-center gap-sm pb-md border-b border-outline-variant/50">
                  <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center text-secondary font-bold">PS</div>
                  <div>
                    <p className="font-label-md text-label-md text-on-surface font-semibold">Priya Shah</p>
                    <p className="font-label-sm text-label-sm text-on-surface-variant">Overall Match: 89%</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-sm text-sm">
                  <div>
                    <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Skills Match</p>
                    <p className="font-body-md text-body-md text-on-surface font-semibold">12/15</p>
                  </div>
                  <div>
                    <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Experience</p>
                    <p className="font-body-md text-body-md text-on-surface font-semibold">3 Years</p>
                  </div>
                  <div>
                    <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Education</p>
                    <p className="font-body-md text-body-md text-on-surface">B.S. Comp Sci</p>
                  </div>
                  <div>
                    <p className="font-label-sm text-label-sm text-error uppercase">Skill Gaps</p>
                    <p className="font-body-md text-body-md text-on-surface">Docker, CI/CD</p>
                  </div>
                </div>
              </div>

              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm flex flex-col gap-md">
                <div className="flex items-center gap-sm pb-md border-b border-outline-variant/50">
                  <div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center text-tertiary font-bold">RM</div>
                  <div>
                    <p className="font-label-md text-label-md text-on-surface font-semibold">Rohan Mehta</p>
                    <p className="font-label-sm text-label-sm text-on-surface-variant">Overall Match: 84%</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-sm text-sm">
                  <div>
                    <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Skills Match</p>
                    <p className="font-body-md text-body-md text-on-surface font-semibold">11/15</p>
                  </div>
                  <div>
                    <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Experience</p>
                    <p className="font-body-md text-body-md text-on-surface font-semibold">5 Years</p>
                  </div>
                  <div>
                    <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Education</p>
                    <p className="font-body-md text-body-md text-on-surface">M.S. Info Systems</p>
                  </div>
                  <div>
                    <p className="font-label-sm text-label-sm text-error uppercase">Skill Gaps</p>
                    <p className="font-body-md text-body-md text-on-surface">React, TypeScript</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Side Panel Insights (Right 4 Cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-gutter">
          {/* Top Candidate Insight Card */}
          <div className="bg-surface-container-lowest border border-primary/30 rounded-xl p-lg shadow-md relative overflow-hidden">
            <div className="flex items-center justify-between mb-md">
              <h3 className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold flex items-center gap-xs">
                <span className="material-symbols-outlined text-[16px]">psychology</span>
                AI Insight Match
              </h3>
              <span className="bg-primary text-on-primary font-bold px-sm py-xs rounded text-label-sm font-display">
                {currentCandidate.score}%
              </span>
            </div>
            <div className="flex items-center gap-md mb-md">
              <div className="w-14 h-14 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold text-lg font-display">
                {currentCandidate.name.split(' ').map((n) => n[0]).join('')}
              </div>
              <div>
                <h4 className="font-headline-md text-headline-md text-on-surface font-bold">{currentCandidate.name}</h4>
                <p className="font-label-md text-label-md text-on-surface-variant">Software Engineer</p>
              </div>
            </div>
            <p className="font-body-md text-sm text-on-surface mb-lg italic border-l-4 border-primary-container pl-md py-xs bg-surface-container/30">
              "{currentCandidate.insight}"
            </p>
            <div className="flex flex-col gap-sm mb-lg">
              <p className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">Matched Skills</p>
              <div className="flex flex-wrap gap-xs">
                {currentCandidate.matchedSkills.map((s) => (
                  <span key={s} className="bg-primary-container/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full font-label-sm text-xs">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-sm mb-lg">
              <p className="font-label-sm text-label-sm text-error uppercase font-semibold">Skill Gaps</p>
              <div className="flex flex-wrap gap-xs">
                {currentCandidate.skillGaps.map((s) => (
                  <span key={s} className="bg-error-container/30 text-on-error-container border border-error-container px-2 py-0.5 rounded-full font-label-sm text-xs">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-sm mt-auto pt-md border-t border-outline-variant/50">
              <button
                onClick={() => navigate(`/recruiter/candidates/${currentCandidate.id}`)}
                className="w-full bg-primary text-on-primary hover:bg-primary/90 transition-colors py-2 px-md rounded-lg font-label-md text-sm font-semibold flex items-center justify-center gap-sm shadow-sm"
              >
                View Full Profile
              </button>
            </div>
          </div>

          {/* Recruiter Notes */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm flex flex-col gap-md">
            <h3 className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant flex items-center gap-xs font-bold">
              <span className="material-symbols-outlined text-[18px]">edit_note</span>
              Recruiter Notes
            </h3>
            {/* Existing Notes */}
            <div className="space-y-2">
              {notesList.map((n, i) => (
                <div key={i} className="bg-surface-container/50 border border-outline-variant/50 rounded-lg p-md">
                  <div className="flex justify-between items-start mb-xs">
                    <p className="font-label-sm text-label-sm font-semibold text-on-surface">{n.author}</p>
                    <span className="font-label-sm text-label-sm text-on-surface-variant text-[10px]">{n.time}</span>
                  </div>
                  <p className="font-body-sm text-[13px] leading-relaxed text-on-surface-variant">{n.text}</p>
                </div>
              ))}
            </div>
            {/* Add Note Input */}
            <form onSubmit={handleAddNote} className="mt-sm relative">
              <textarea
                className="w-full bg-transparent border border-outline-variant rounded-lg p-md font-body-md text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:ring-2 focus:ring-primary focus:border-primary resize-none outline-none transition-shadow"
                placeholder="Add a note for selected candidate..."
                rows="3"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              ></textarea>
              <button
                type="submit"
                className="absolute bottom-3 right-3 bg-surface-container hover:bg-primary/10 text-primary p-1.5 rounded-md transition-colors flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">send</span>
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}
