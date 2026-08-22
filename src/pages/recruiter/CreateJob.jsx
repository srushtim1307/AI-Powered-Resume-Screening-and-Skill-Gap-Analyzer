import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CreateJob() {
  const navigate = useNavigate();
  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('Full-time');
  const [experience, setExperience] = useState('1-3 years');
  const [description, setDescription] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('Python, SQL, REST APIs, Git');
  const [preferredSkills, setPreferredSkills] = useState('Docker, AWS, Machine Learning');
  const [minMatchScore, setMinMatchScore] = useState(75);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate creating a new job and redirecting to job postings
    navigate('/recruiter/jobs');
  };

  return (
    <div className="max-w-[800px] mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-12 pb-20">
      {/* Job Header */}
      <div className="mb-8">
        <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-2 font-bold">
          Create New Job
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Define the requirements and screening criteria for your new job posting.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Job Details Section */}
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6">
          <h2 className="font-headline-md text-headline-md text-on-surface mb-6 border-b border-surface-container pb-4 font-bold">
            Job Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block mb-2 font-label-md text-label-md text-on-surface-variant" htmlFor="job-title">
                Job Title
              </label>
              <input
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-shadow font-body-md text-body-md"
                id="job-title"
                name="job-title"
                placeholder="e.g., Senior Software Engineer"
                required
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="block mb-2 font-label-md text-label-md text-on-surface-variant" htmlFor="department">
                Department
              </label>
              <select
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-shadow font-body-md text-body-md"
                id="department"
                name="department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                <option value="">Select department</option>
                <option value="engineering">Engineering</option>
                <option value="data">Data &amp; AI</option>
                <option value="design">Product Design</option>
                <option value="product">Product Management</option>
              </select>
            </div>
            <div>
              <label className="block mb-2 font-label-md text-label-md text-on-surface-variant" htmlFor="location">
                Location
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-sm">
                  location_on
                </span>
                <input
                  className="w-full rounded-md border border-outline-variant bg-surface-container-lowest pl-10 pr-4 py-2.5 text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-shadow font-body-md text-body-md"
                  id="location"
                  name="location"
                  placeholder="e.g., Pune, India · Hybrid"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block mb-2 font-label-md text-label-md text-on-surface-variant" htmlFor="type">
                Employment Type
              </label>
              <select
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-shadow font-body-md text-body-md"
                id="type"
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>
            <div>
              <label className="block mb-2 font-label-md text-label-md text-on-surface-variant" htmlFor="exp">
                Experience Level
              </label>
              <select
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-shadow font-body-md text-body-md"
                id="exp"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
              >
                <option value="0-1 years">Entry / Graduate (0–1 yrs)</option>
                <option value="1-3 years">Mid-Level (1–3 yrs)</option>
                <option value="3-5 years">Senior (3–5 yrs)</option>
                <option value="5+ years">Lead / Principal (5+ yrs)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Description & AI Skill Targeting */}
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6">
          <h2 className="font-headline-md text-headline-md text-on-surface border-b border-surface-container pb-4 font-bold">
            Job Description &amp; Skill Taxonomy
          </h2>
          <div>
            <label className="block mb-2 font-label-md text-label-md text-on-surface-variant" htmlFor="desc">
              Job Description
            </label>
            <textarea
              className="w-full h-36 rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-shadow font-body-md text-body-md resize-none"
              id="desc"
              placeholder="Paste full job description, role expectations, responsibilities..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2 font-label-md text-label-md text-on-surface-variant" htmlFor="req-skills">
                Required Core Skills (Comma separated)
              </label>
              <input
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-shadow font-body-md text-body-md"
                id="req-skills"
                placeholder="Python, SQL, REST APIs, Git"
                type="text"
                value={requiredSkills}
                onChange={(e) => setRequiredSkills(e.target.value)}
              />
            </div>
            <div>
              <label className="block mb-2 font-label-md text-label-md text-on-surface-variant" htmlFor="pref-skills">
                Preferred / Bonus Skills
              </label>
              <input
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-shadow font-body-md text-body-md"
                id="pref-skills"
                placeholder="Docker, AWS, Kubernetes"
                type="text"
                value={preferredSkills}
                onChange={(e) => setPreferredSkills(e.target.value)}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="min-score">
                Minimum Match Score Threshold
              </label>
              <span className="font-bold text-primary font-display text-lg">{minMatchScore}%</span>
            </div>
            <input
              className="w-full accent-primary cursor-pointer"
              id="min-score"
              max="95"
              min="50"
              step="5"
              type="range"
              value={minMatchScore}
              onChange={(e) => setMinMatchScore(Number(e.target.value))}
            />
            <p className="text-xs text-on-surface-variant mt-1">
              Candidates scoring above {minMatchScore}% will be flagged as "Strong Matches" automatically.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-outline-variant">
          <button
            onClick={() => navigate('/recruiter/jobs')}
            className="px-6 py-2.5 rounded-lg border border-outline bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container font-label-md text-label-md transition-colors"
            type="button"
          >
            Cancel
          </button>
          <button
            className="px-6 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 font-label-md text-label-md shadow-sm transition-colors flex items-center gap-2 font-semibold"
            type="submit"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Create Job
          </button>
        </div>
      </form>
    </div>
  );
}
