import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CandidateScreening() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(2); // 1: Select Job, 2: Upload, 3: Screening, 4: Rankings
  const [files, setFiles] = useState([
    { name: 'Aarav_Sharma.pdf', size: '1.2 MB', status: 'Ready', score: 94, id: 'aarav' },
    { name: 'Priya_Shah.pdf', size: '845 KB', status: 'Ready', score: 89, id: 'priya' },
    { name: 'Rohan_Mehta_Resume.docx', size: '2.1 MB', status: 'Ready', score: 84, id: 'rohan' },
  ]);

  const handleRemoveFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleStartScreening = () => {
    setCurrentStep(3);
    setTimeout(() => {
      setCurrentStep(4);
    }, 1200);
  };

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto flex flex-col gap-lg pb-20">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-sm">
        <div>
          <h1 className="font-display text-headline-lg font-bold text-on-surface mb-1">AI Candidate Screening</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Upload candidate resumes and let ResumeAI analyze, compare and rank them against your job requirements.
          </p>
        </div>
        <div className="text-left md:text-right">
          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-1">Active Context</p>
          <div className="bg-primary-fixed text-on-primary-fixed px-3 py-1.5 rounded-lg flex items-center gap-2 font-label-md text-label-md border border-primary-fixed-dim font-semibold">
            <span className="material-symbols-outlined text-[18px]">work</span>
            Software Engineer (42)
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[2px] bg-outline-variant z-0"></div>
          <div className="relative z-10 flex flex-col items-center gap-2 bg-surface-container-lowest px-2">
            <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-md text-label-md shadow-sm text-xs font-bold">
              <span className="material-symbols-outlined text-[18px]">check</span>
            </div>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Select Job</span>
          </div>
          <div className="relative z-10 flex flex-col items-center gap-2 bg-surface-container-lowest px-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-label-md text-label-md shadow-sm text-xs font-bold ${currentStep >= 2 ? 'bg-primary-container text-on-primary ring-4 ring-primary-container/20' : 'bg-surface-variant text-on-surface-variant'}`}>
              2
            </div>
            <span className="font-label-sm text-label-sm text-primary font-bold">Upload Resumes</span>
          </div>
          <div className="relative z-10 flex flex-col items-center gap-2 bg-surface-container-lowest px-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-label-md text-label-md text-xs font-bold ${currentStep >= 3 ? 'bg-primary-container text-on-primary ring-4 ring-primary-container/20' : 'bg-surface-variant text-on-surface-variant border border-outline-variant'}`}>
              3
            </div>
            <span className="font-label-sm text-label-sm text-on-surface-variant">AI Screening</span>
          </div>
          <div className="relative z-10 flex flex-col items-center gap-2 bg-surface-container-lowest px-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-label-md text-label-md text-xs font-bold ${currentStep >= 4 ? 'bg-primary-container text-on-primary ring-4 ring-primary-container/20' : 'bg-surface-variant text-on-surface-variant border border-outline-variant'}`}>
              4
            </div>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Rankings</span>
          </div>
        </div>
      </div>

      {currentStep === 3 ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] max-w-2xl mx-auto text-center py-12">
          <div className="relative w-28 h-28 mb-xl">
            <div className="absolute inset-0 rounded-full border-4 border-surface-container-highest"></div>
            <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-[36px]">psychology</span>
            </div>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-background mb-md">Ranking Resumes with AI...</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">Extracting candidate profiles and computing semantic skill alignment.</p>
        </div>
      ) : currentStep === 4 ? (
        /* Step 4: Ranked Candidates View */
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
            <div>
              <h3 className="font-headline-md text-headline-md font-bold text-on-surface">Screening Results &amp; Rankings</h3>
              <p className="font-label-sm text-label-sm text-on-surface-variant">3 Candidates ranked for Software Engineer</p>
            </div>
            <button
              onClick={() => setCurrentStep(2)}
              className="px-4 py-2 bg-surface border border-outline-variant rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-colors"
            >
              Upload More
            </button>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider bg-surface-container/40">
                  <th className="py-3 px-6 font-semibold">Rank</th>
                  <th className="py-3 px-6 font-semibold">Candidate</th>
                  <th className="py-3 px-6 font-semibold">Match Score</th>
                  <th className="py-3 px-6 font-semibold">Key Strengths</th>
                  <th className="py-3 px-6 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30 font-body-md">
                <tr className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="py-4 px-6 font-bold text-primary">#1</td>
                  <td className="py-4 px-6 font-medium">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold text-xs">AS</div>
                      <div>
                        <p className="font-semibold text-on-surface">Aarav Sharma</p>
                        <p className="text-xs text-on-surface-variant">3.5 yrs exp • B.S. CS</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-primary text-lg">94%</span>
                      <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-semibold">Top Match</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm text-on-surface-variant">React, Python, REST APIs, Fast Learner</td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => navigate('/recruiter/candidates/aarav')}
                      className="px-4 py-1.5 bg-primary-container text-white rounded-lg font-label-md text-sm font-semibold hover:bg-primary transition-colors"
                    >
                      View Profile
                    </button>
                  </td>
                </tr>
                <tr className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="py-4 px-6 font-bold text-secondary">#2</td>
                  <td className="py-4 px-6 font-medium">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center text-secondary font-bold text-xs">PS</div>
                      <div>
                        <p className="font-semibold text-on-surface">Priya Shah</p>
                        <p className="text-xs text-on-surface-variant">2.8 yrs exp • M.S. Data</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-secondary text-lg">89%</span>
                      <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full font-semibold">Strong</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm text-on-surface-variant">SQL, Python, Analytics, Tableau</td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => navigate('/recruiter/candidates/priya')}
                      className="px-4 py-1.5 bg-primary-container text-white rounded-lg font-label-md text-sm font-semibold hover:bg-primary transition-colors"
                    >
                      View Profile
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Step 2: Upload Area */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* Left Column (Upload Area) */}
          <div className="lg:col-span-8 flex flex-col gap-lg">
            {/* Selected Job Card */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm flex flex-col sm:flex-row justify-between items-start gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-primary">work</span>
                  <h3 className="font-headline-md text-headline-md font-semibold">Software Engineer</h3>
                </div>
                <div className="flex items-center gap-4 text-sm text-on-surface-variant font-label-md text-label-md mb-3">
                  <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">location_on</span> Pune · Hybrid</span>
                  <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">schedule</span> 1–3 years</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['Python', 'SQL', 'Git', 'REST APIs', 'Machine Learning'].map((tag) => (
                    <span key={tag} className="bg-surface-container-high text-on-surface px-2 py-1 rounded font-label-sm text-label-sm border border-outline-variant">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={() => navigate('/recruiter/jobs')}
                className="text-primary hover:bg-primary-fixed py-1.5 px-3 rounded-lg font-label-md text-label-md transition-colors border border-transparent hover:border-primary-fixed-dim font-semibold"
              >
                Change Job
              </button>
            </div>

            {/* Upload Section */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden flex flex-col">
              <div className="p-md border-b border-outline-variant bg-surface-container-low/50">
                <h3 className="font-headline-md text-headline-md font-semibold text-on-surface">Upload Candidate Resumes</h3>
              </div>
              <div className="p-lg">
                <div className="border-2 border-dashed border-primary-fixed-dim rounded-xl bg-primary-fixed/30 p-xl flex flex-col items-center justify-center text-center hover:bg-primary-fixed/50 transition-colors cursor-pointer group mb-md">
                  <div className="w-16 h-16 bg-primary-container text-on-primary rounded-full flex items-center justify-center mb-4 group-hover:scale-105 transition-transform shadow-sm">
                    <span className="material-symbols-outlined text-3xl">upload_file</span>
                  </div>
                  <p className="font-label-md text-label-md font-semibold text-primary-container mb-1">Drag &amp; drop resumes here</p>
                  <p className="font-body-md text-body-md text-on-surface-variant mb-4">or</p>
                  <button className="bg-surface-container-lowest text-primary border border-primary px-4 py-2 rounded-lg font-label-md text-label-md hover:bg-primary-fixed transition-colors font-semibold">
                    Browse Files
                  </button>
                  <p className="font-label-sm text-label-sm text-on-surface-variant mt-4">Supported formats: PDF, DOCX (Max 5MB per file)</p>
                </div>

                {/* Uploaded Files List */}
                <div className="flex flex-col gap-2">
                  {files.map((file, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-surface-container-low p-3 rounded-lg border border-outline-variant">
                      <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-tertiary">
                          {file.name.endsWith('.docx') ? 'description' : 'picture_as_pdf'}
                        </span>
                        <div>
                          <p className="font-label-md text-label-md font-medium">{file.name}</p>
                          <p className="font-label-sm text-label-sm text-on-surface-variant">{file.size}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border border-tertiary-fixed-dim flex items-center gap-1">
                          <span className="material-symbols-outlined text-[12px]">check_circle</span> Ready
                        </span>
                        <button
                          onClick={() => handleRemoveFile(idx)}
                          className="text-outline hover:text-error transition-colors p-1"
                          title="Remove"
                        >
                          <span className="material-symbols-outlined text-[18px]">close</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-md border-t border-outline-variant bg-surface-container-lowest flex justify-end">
                <button
                  onClick={handleStartScreening}
                  className="bg-primary-container text-on-primary px-6 py-2.5 rounded-lg font-label-md text-label-md font-semibold hover:bg-primary transition-colors flex items-center gap-2 shadow-sm"
                >
                  <span className="material-symbols-outlined">psychology</span>
                  Start AI Screening
                </button>
              </div>
            </div>
          </div>

          {/* Right Column (Sidebar Cards) */}
          <div className="lg:col-span-4 flex flex-col gap-lg">
            {/* Screening Criteria */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
              <div className="flex items-center gap-2 mb-4 border-b border-outline-variant pb-2">
                <span className="material-symbols-outlined text-primary">tune</span>
                <h3 className="font-headline-md text-headline-md font-semibold">Screening Criteria</h3>
              </div>
              <div className="flex flex-col gap-3">
                <div>
                  <div className="flex justify-between font-label-sm text-label-sm mb-1">
                    <span className="text-on-surface font-medium">Required Skills</span>
                    <span className="text-primary font-bold">40%</span>
                  </div>
                  <div className="w-full bg-surface-variant rounded-full h-1.5">
                    <div className="bg-primary h-1.5 rounded-full" style={{ width: '40%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-label-sm text-label-sm mb-1">
                    <span className="text-on-surface font-medium">Experience Level</span>
                    <span className="text-primary font-bold">25%</span>
                  </div>
                  <div className="w-full bg-surface-variant rounded-full h-1.5">
                    <div className="bg-primary h-1.5 rounded-full" style={{ width: '25%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-label-sm text-label-sm mb-1">
                    <span className="text-on-surface font-medium">Preferred Skills</span>
                    <span className="text-primary font-bold">20%</span>
                  </div>
                  <div className="w-full bg-surface-variant rounded-full h-1.5">
                    <div className="bg-primary h-1.5 rounded-full" style={{ width: '20%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-label-sm text-label-sm mb-1">
                    <span className="text-on-surface font-medium">Education</span>
                    <span className="text-primary font-bold">15%</span>
                  </div>
                  <div className="w-full bg-surface-variant rounded-full h-1.5">
                    <div className="bg-primary h-1.5 rounded-full" style={{ width: '15%' }}></div>
                  </div>
                </div>
              </div>
              <button className="w-full mt-4 text-center text-primary font-label-md text-label-md py-2 border border-outline-variant rounded-lg hover:bg-primary-fixed transition-colors font-medium">
                Adjust Weights
              </button>
            </div>

            {/* Informational Card */}
            <div className="bg-gradient-to-br from-primary-fixed to-surface-container-low border border-primary-fixed-dim rounded-xl p-md shadow-sm">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-2xl">lightbulb</span>
                <div>
                  <h4 className="font-label-md text-label-md font-bold text-on-surface mb-1">How AI Ranking Works</h4>
                  <p className="font-body-md text-body-md text-on-surface-variant text-sm mb-3">
                    ResumeAI extracts text, categorizes skills, and matches them semantically against your job description using NLP to provide an unbiased score.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
