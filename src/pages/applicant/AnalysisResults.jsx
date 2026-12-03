
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function AnalysisResults() {
  const navigate = useNavigate();
  const location = useLocation();

  const currentUser = (() => {
    try {
      return JSON.parse(sessionStorage.getItem('resumeai_user') || 'null');
    } catch {
      return null;
    }
  })();

  const rawAnalysis =
    location.state ||
    (() => {
      try {
        return JSON.parse(
          sessionStorage.getItem('resumeai_analysis') || 'null'
        );
      } catch {
        return null;
      }
    })();

  const analysis = (rawAnalysis && currentUser && (!rawAnalysis.userId || rawAnalysis.userId === currentUser.id))
    ? rawAnalysis
    : null;

  if (!analysis) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <h1 className="mb-3 text-2xl font-bold">No analysis found</h1>
        <p className="mb-5 text-gray-600">
          Upload your resume to generate a real prediction.
        </p>
        <button
          onClick={() => navigate('/applicant/analysis')}
          className="rounded-lg bg-pink-500 px-5 py-3 font-semibold text-white"
        >
          Upload Resume
        </button>
      </div>
    );
  }

  const role = analysis.predictedRole || 'Unavailable';
  const confidence = Number(analysis.confidence);
  const validConfidence = Number.isFinite(confidence);

  const skills = [
    'Python', 'Java', 'SQL', 'JavaScript', 'React', 'Machine Learning',
    'Git', 'Docker', 'AWS', 'Communication', 'Project Management',
    'HTML', 'CSS', 'MongoDB'
  ];

  const resumeText = analysis.resumeText || '';
  const detectedSkills = skills.filter(skill =>
    new RegExp(
      `(^|[^a-z0-9+#.])${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9+#.]|$)`,
      'i'
    ).test(resumeText)
  );

  const sections = [
    ['Contact Information', /\b[\w.+-]+@[\w.-]+\.\w+\b/.test(resumeText)],
    ['Education', /\b(education|bachelor|master|university|college|degree)\b/i.test(resumeText)],
    ['Skills', detectedSkills.length > 0],
    ['Experience', /\b(experience|employment|work history|internship)\b/i.test(resumeText)],
    ['Projects', /\bprojects?\b/i.test(resumeText)],
    ['Certifications', /\b(certifications?|certified)\b/i.test(resumeText)]
  ];

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full space-y-xl">
      <div>
        <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-xs">
          Resume Analysis Results
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Analysis for {analysis.filename || 'your resume'}
        </p>
      </div>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-md">
        {[
          ['Predicted Role', role],
          ['Model Confidence', validConfidence ? `${confidence}%` : 'N/A'],
          ['Skills Identified', detectedSkills.length],
          ['Resume Length', `${resumeText.length.toLocaleString()} chars`]
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-outline-variant/30 bg-surface-container-lowest p-md shadow-sm">
            <p className="mb-3 text-sm text-on-surface-variant">{label}</p>
            <p className="break-words text-xl font-bold text-primary">{value}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
        <div className="md:col-span-8 space-y-gutter">
          <div className="relative overflow-hidden rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-lg shadow-sm">
            <h3 className="mb-sm text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
              Predicted Job Role
            </h3>
            <h2 className="mb-sm break-words text-3xl font-bold text-on-surface">
              {role}
            </h2>
            <p className="text-on-surface-variant">
              {validConfidence
                ? `The trained ML classifier predicts this role with ${confidence}% model confidence.`
                : 'The model did not return a confidence value.'}
            </p>
            <p className="mt-3 text-sm text-on-surface-variant">
              Model confidence is not the same as the probability that you will get hired.
            </p>
          </div>

          <div className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-lg shadow-sm">
            <h3 className="mb-md text-xl font-semibold text-on-surface">
              Skills Identified
            </h3>
            {detectedSkills.length ? (
              <div className="flex flex-wrap gap-sm">
                {detectedSkills.map(skill => (
                  <span key={skill} className="rounded-full border border-outline-variant/30 bg-surface-container px-md py-sm text-sm">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-on-surface-variant">
                No skills from the current demonstration list were detected.
              </p>
            )}
            <p className="mt-3 text-sm text-on-surface-variant">
              Skills are detected using a basic keyword list, not a trained skill extraction model.
            </p>
          </div>

          <div className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-lg shadow-sm">
            <h3 className="mb-3 text-xl font-semibold text-on-surface">
              Resume Text Preview
            </h3>
            <p className="whitespace-pre-wrap break-words text-sm text-on-surface-variant">
              {resumeText.slice(0, 1800)}
              {resumeText.length > 1800 ? '…' : ''}
            </p>
          </div>
        </div>

        <div className="md:col-span-4 space-y-gutter">
          <div className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-lg shadow-sm">
            <h3 className="mb-md text-lg font-semibold text-on-surface">
              Detected Sections
            </h3>
            <ul className="space-y-3">
              {sections.map(([name, found]) => (
                <li key={name} className="flex items-center gap-3">
                  <span className={found
                    ? 'flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-700'
                    : 'flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-gray-500'
                  }>
                    {found ? '✓' : '–'}
                  </span>
                  <span className="text-sm text-on-surface">{name}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-on-surface-variant">
              Section detection uses simple keyword checks and may not identify every section accurately.
            </p>
          </div>

          <div className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-lg shadow-sm">
            <h3 className="mb-3 text-lg font-semibold text-on-surface">
              Additional Analysis
            </h3>
            <p className="text-sm text-on-surface-variant">
              Resume scoring, ATS compatibility, job matching, and skill-gap analysis will appear here once their respective calculations are connected.
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-end gap-md border-t border-outline-variant/20 pt-lg">
        <button
          onClick={() => window.print()}
          className="rounded-lg border border-outline-variant/50 bg-surface-container-lowest px-md py-sm text-sm font-semibold"
        >
          Download / Print Report
        </button>
        <button
          onClick={() => navigate('/applicant/skill-gaps')}
          className="rounded-lg border border-outline-variant/50 bg-surface-container-lowest px-md py-sm text-sm font-semibold"
        >
          View Skill Gaps
        </button>
        <button
          onClick={() => navigate('/applicant/job-matching')}
          className="rounded-lg bg-primary-container px-md py-sm text-sm font-semibold text-on-primary"
        >
          Analyze Against a Job
        </button>
      </section>
    </div>
  );
}
