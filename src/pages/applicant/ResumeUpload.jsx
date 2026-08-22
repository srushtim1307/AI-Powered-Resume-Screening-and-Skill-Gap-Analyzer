import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ResumeUpload() {
  const [isFileUploaded, setIsFileUploaded] = useState(false);
  const [useCustomJD, setUseCustomJD] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const navigate = useNavigate();

  const handleUploadClick = () => {
    setIsFileUploaded(true);
  };

  const handleResetUpload = () => {
    setIsFileUploaded(false);
  };

  const handleAnalyze = () => {
    navigate('/applicant/analysis/results');
  };

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full">
      {/* Context & Intro */}
      <div className="mb-xl max-w-3xl">
        <p className="font-body-lg text-body-lg text-on-surface-variant mb-2">
          Upload your current resume to receive a comprehensive, AI-driven analysis. We'll identify strengths, flag potential ATS issues, and recommend strategic improvements tailored to your career goals.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Left Column: Upload & Preferences */}
        <div className="lg:col-span-8 flex flex-col gap-gutter">
          {/* Upload Area (State 1: Empty) */}
          {!isFileUploaded ? (
            <div
              onClick={handleUploadClick}
              className="bg-surface-container-lowest border-2 border-dashed border-primary-container/40 rounded-xl p-xl flex flex-col items-center justify-center text-center transition-all duration-300 hover:border-primary hover:bg-primary-fixed/30 cursor-pointer min-h-[300px]"
            >
              <div className="w-16 h-16 rounded-full bg-primary-container/20 flex items-center justify-center text-primary-container mb-md">
                <span className="material-symbols-outlined text-[32px]">cloud_upload</span>
              </div>
              <h3 className="font-headline-md text-[20px] font-bold text-on-surface mb-2">Upload Your Resume</h3>
              <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                Drag &amp; drop your resume here or <span className="text-primary font-medium hover:underline">Browse Files</span>
              </p>
              <p className="font-label-sm text-label-sm text-outline">Supported formats: PDF, DOCX up to 10MB</p>
            </div>
          ) : (
            /* Uploaded File State (State 2: File attached) */
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-md shadow-sm">
              <div className="flex items-center justify-between mb-lg pb-md border-b border-outline-variant/20">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-error-container/30 text-error flex items-center justify-center">
                    <span className="material-symbols-outlined">picture_as_pdf</span>
                  </div>
                  <div>
                    <h4 className="font-label-md text-label-md font-semibold text-on-surface">Alex_Johnson_Resume.pdf</h4>
                    <p className="font-label-sm text-label-sm text-on-surface-variant">PDF • 2.4MB</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-surface-container-high rounded-full font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">check_circle</span>
                    Ready to analyze
                  </span>
                  <button
                    onClick={handleResetUpload}
                    className="p-2 text-outline hover:text-error transition-colors rounded-full hover:bg-error-container/20"
                    title="Remove file"
                  >
                    <span className="material-symbols-outlined text-[20px]">delete</span>
                  </button>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  onClick={handleAnalyze}
                  className="bg-primary-container text-on-primary-container px-6 py-2 rounded-lg font-label-md text-label-md font-semibold hover:bg-primary hover:text-on-primary transition-colors flex items-center gap-2 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">magic_button</span>
                  Analyze Resume
                </button>
              </div>
            </div>
          )}

          {/* Analysis Preferences */}
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-lg shadow-sm mt-4">
            <h3 className="font-headline-md text-[18px] font-semibold text-on-surface mb-md pb-sm border-b border-outline-variant/20">
              Analysis Preferences
            </h3>
            <div className="flex flex-col gap-md">
              {/* Dropdown */}
              <div>
                <label className="block font-label-md text-label-md text-on-surface-variant mb-2" htmlFor="job-role">
                  Target Job Role
                </label>
                <div className="relative">
                  <select
                    className="w-full appearance-none bg-surface border border-outline-variant text-on-surface rounded-lg py-3 px-4 pr-10 font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
                    id="job-role"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                  >
                    <option value="">Select a target role...</option>
                    <option value="software_engineer">Software Engineer</option>
                    <option value="data_analyst">Data Analyst</option>
                    <option value="product_manager">Product Manager</option>
                    <option value="ux_designer">UX Designer</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-on-surface-variant">
                    <span className="material-symbols-outlined">expand_more</span>
                  </div>
                </div>
              </div>

              {/* Toggle */}
              <div className="flex items-center justify-between pt-sm">
                <div>
                  <label className="font-label-md text-label-md font-semibold text-on-surface block">
                    Use specific job description
                  </label>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">
                    Tailor analysis to a specific job posting.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    checked={useCustomJD}
                    onChange={(e) => setUseCustomJD(e.target.checked)}
                    className="sr-only peer"
                    type="checkbox"
                  />
                  <div className="w-11 h-6 bg-surface-container-high peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-container"></div>
                </label>
              </div>

              {/* Textarea Revealed by toggle */}
              {useCustomJD && (
                <div className="mt-2">
                  <label className="sr-only" htmlFor="jd-text">Job Description</label>
                  <textarea
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded-lg py-3 px-4 font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow placeholder:text-outline-variant"
                    id="jd-text"
                    placeholder="Paste the job description here..."
                    rows={4}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Info/Tips (Bento style) */}
        <div className="lg:col-span-4 flex flex-col gap-gutter">
          {/* Pro Tip Card */}
          <div className="bg-surface-container-low border border-outline-variant/20 rounded-xl p-lg relative overflow-hidden group">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-primary-fixed-dim/30 rounded-full blur-2xl group-hover:bg-primary-fixed/50 transition-colors duration-500"></div>
            <div className="flex items-start gap-3 mb-3 relative z-10">
              <span className="material-symbols-outlined text-primary-container">lightbulb</span>
              <h4 className="font-label-md text-label-md font-bold text-on-surface">Pro Tip</h4>
            </div>
            <p className="font-body-md text-[14px] text-on-surface-variant relative z-10 leading-relaxed">
              For best results, ensure your resume is in a standard single-column format. Highly complex layouts or graphics may not parse perfectly in older ATS systems.
            </p>
          </div>

          {/* Analysis Coverage */}
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-lg shadow-sm">
            <h4 className="font-label-md text-label-md font-bold text-on-surface mb-4 pb-2 border-b border-outline-variant/20">
              Analysis Coverage
            </h4>
            <ul className="flex flex-col gap-3">
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[18px] text-tertiary-container mt-0.5">manage_search</span>
                <div>
                  <p className="font-label-md text-[13px] font-semibold text-on-surface">ATS Compatibility</p>
                  <p className="font-body-md text-[12px] text-on-surface-variant">Checking format and keyword density.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[18px] text-secondary-container mt-0.5">model_training</span>
                <div>
                  <p className="font-label-md text-[13px] font-semibold text-on-surface">Impact Scoring</p>
                  <p className="font-body-md text-[12px] text-on-surface-variant">Evaluating action verbs and metrics.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[18px] text-primary mt-0.5">spellcheck</span>
                <div>
                  <p className="font-label-md text-[13px] font-semibold text-on-surface">Grammar &amp; Clarity</p>
                  <p className="font-body-md text-[12px] text-on-surface-variant">Ensuring professional tone and flow.</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
