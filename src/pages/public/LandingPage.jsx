import React from 'react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col antialiased">
      {/* TopNavBar */}
      <nav className="bg-surface shadow-sm w-full top-0 sticky z-50">
        <div className="flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop max-w-max-width mx-auto h-20">
          <div className="flex items-center gap-sm">
            <img
              alt="ResumeAI Logo"
              className="w-8 h-8 rounded-md object-contain"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAtk_EDv3G1XTyJu8Z1LlzAZ7idUVJbLMK-spt3j326PadOu6Myz8GVtzcKrqhDb2XTZgC__9P0ZBuGpCfThzkXl9I5JAO3T__upRrSDD6I8DCMXVHat7dhHAMammdxocPkvuL9KZo45PO_D2AmWmx_PwKmLMn8wy0lafD-YTMfGg8zub2H-efhU88tqwVLXBrlquzoMWiR7Y5VlXqoSViPjb5V_cY5b9JdH5_sawOFulXZ6fTTra06ww"
            />
            <span className="font-headline-md text-headline-md font-bold text-primary">ResumeAI</span>
          </div>
          <div className="hidden md:flex items-center gap-lg">
            <a className="text-primary font-bold border-b-2 border-primary pb-1 font-label-md text-label-md hover:text-primary transition-colors duration-200" href="#home">Home</a>
            <a className="text-on-surface-variant font-medium font-label-md text-label-md hover:text-primary transition-colors duration-200" href="#how-it-works">How It Works</a>
            <a className="text-on-surface-variant font-medium font-label-md text-label-md hover:text-primary transition-colors duration-200" href="#features">Features</a>
            <a className="text-on-surface-variant font-medium font-label-md text-label-md hover:text-primary transition-colors duration-200" href="#about">About</a>
          </div>
          <div className="flex items-center gap-md">
            <Link className="hidden md:inline-block font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors duration-200" to="/login">Log In</Link>
            <Link className="bg-primary-container text-on-primary rounded-lg px-4 py-2 font-label-md text-label-md hover:bg-primary transition-colors duration-200 active:scale-95 transition-transform" to="/signup">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        {/* Hero Section */}
        <section id="home" className="w-full px-margin-mobile md:px-margin-desktop max-w-max-width mx-auto py-2xl lg:py-[120px] grid md:grid-cols-2 gap-2xl items-center">
          <div className="flex flex-col gap-lg">
            <h1 className="font-display text-headline-lg-mobile md:text-display text-on-background">
              Your Resume.<br />Your Skills.<br /><span className="text-primary">Your Next Opportunity.</span>
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg">
              Elevate your professional identity. ResumeAI instantly analyzes your resume, identifies critical skill gaps, and perfectly matches you with opportunities suited to your unique expertise.
            </p>
            <div className="flex items-center gap-md pt-sm">
              <Link className="bg-primary-container text-on-primary rounded-lg px-xl py-3 font-label-md text-label-md hover:bg-primary transition-colors duration-200 shadow-sm active:scale-95 transition-transform" to="/signup">
                Get Started
              </Link>
              <Link className="bg-surface-container-lowest text-on-surface border border-outline-variant rounded-lg px-xl py-3 font-label-md text-label-md hover:border-primary transition-colors duration-200 shadow-sm active:scale-95 transition-transform" to="/login">
                Log In
              </Link>
            </div>
          </div>

          {/* Hero Visual (Bento/Document style) */}
          <div className="relative w-full aspect-[4/5] md:aspect-square bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg p-lg overflow-hidden flex flex-col gap-md">
            <div className="ai-scan-line"></div>
            {/* Mock Header */}
            <div className="flex justify-between items-start border-b border-surface-container-highest pb-md">
              <div>
                <div className="h-6 w-32 bg-surface-container-highest rounded-sm mb-xs"></div>
                <div className="h-4 w-48 bg-surface-container rounded-sm"></div>
              </div>
              <div className="bg-primary-container/10 text-primary px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                98% Match
              </div>
            </div>
            {/* Mock Experience */}
            <div className="flex-grow flex flex-col gap-md">
              <div className="h-4 w-1/4 bg-surface-container-highest rounded-sm"></div>
              <div className="space-y-sm">
                <div className="h-3 w-full bg-surface-container rounded-sm"></div>
                <div className="h-3 w-5/6 bg-surface-container rounded-sm"></div>
                <div className="h-3 w-4/6 bg-surface-container rounded-sm"></div>
              </div>
              {/* Highlighted Skill */}
              <div className="bg-secondary-container/10 border-l-2 border-secondary-container p-sm rounded-r-md mt-sm">
                <div className="flex items-center gap-2 text-secondary font-label-sm text-label-sm">
                  <span className="material-symbols-outlined text-[16px]">lightbulb</span>
                  <span>Skill Gap Detected: Data Visualization</span>
                </div>
              </div>
            </div>
            {/* Floating Tags */}
            <div className="absolute bottom-lg right-lg flex gap-2 flex-wrap max-w-[200px] justify-end">
              <span className="bg-surface border border-outline-variant text-on-surface px-2 py-1 rounded-md font-label-sm text-label-sm shadow-sm">React</span>
              <span className="bg-primary-container/10 border border-primary-container/20 text-primary px-2 py-1 rounded-md font-label-sm text-label-sm shadow-sm">Python</span>
              <span className="bg-surface border border-outline-variant text-on-surface px-2 py-1 rounded-md font-label-sm text-label-sm shadow-sm">UI/UX</span>
            </div>
          </div>
        </section>

        {/* User Type Section */}
        <section className="bg-surface-container-low py-2xl">
          <div className="w-full px-margin-mobile md:px-margin-desktop max-w-max-width mx-auto flex flex-col items-center gap-xl">
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-background text-center">Built for both sides of hiring</h2>
            <div className="grid md:grid-cols-2 gap-lg w-full max-w-4xl">
              {/* For Job Seekers */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col items-start gap-md group">
                <div className="w-12 h-12 bg-primary-container/10 rounded-lg flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300">
                  <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>person</span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface">For Job Seekers</h3>
                <p className="font-body-md text-body-md text-on-surface-variant flex-grow">Optimize your resume against thousands of job descriptions. Identify missing keywords and structure your experience to pass ATS filters effortlessly.</p>
                <Link className="flex items-center gap-xs font-label-md text-label-md text-primary group-hover:underline" to="/applicant/dashboard">
                  Explore Candidate Experience <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              </div>
              {/* For Recruiters */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col items-start gap-md group">
                <div className="w-12 h-12 bg-tertiary-container/10 rounded-lg flex items-center justify-center text-tertiary-container group-hover:scale-110 transition-transform duration-300">
                  <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>business_center</span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface">For Recruiters</h3>
                <p className="font-body-md text-body-md text-on-surface-variant flex-grow">Process applicant pools instantly. Our AI surfaces top talent by analyzing semantic skill matches, not just keyword density, saving hours of manual review.</p>
                <Link className="flex items-center gap-xs font-label-md text-label-md text-tertiary-container group-hover:underline" to="/recruiter/dashboard">
                  Explore Recruiter Portal <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="w-full px-margin-mobile md:px-margin-desktop max-w-max-width mx-auto py-2xl flex flex-col gap-xl">
          <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-background text-center">How It Works</h2>
          <div className="relative flex flex-col md:flex-row justify-between items-start gap-xl md:gap-0 mt-lg">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-6 left-[10%] right-[10%] h-[2px] bg-outline-variant -z-10"></div>
            {/* Steps */}
            <div className="flex flex-col items-center gap-sm flex-1 text-center bg-background z-10 px-sm">
              <div className="w-12 h-12 rounded-full bg-surface-container-lowest border-2 border-primary flex items-center justify-center text-primary mb-sm shadow-sm">
                <span className="material-symbols-outlined">upload_file</span>
              </div>
              <h4 className="font-label-md text-label-md text-on-surface font-bold">1. Upload</h4>
              <p className="font-body-md text-[14px] text-on-surface-variant">Submit your current PDF or Word resume.</p>
            </div>
            <div className="flex flex-col items-center gap-sm flex-1 text-center bg-background z-10 px-sm">
              <div className="w-12 h-12 rounded-full bg-surface-container-lowest border-2 border-outline-variant flex items-center justify-center text-on-surface-variant mb-sm">
                <span className="material-symbols-outlined">analytics</span>
              </div>
              <h4 className="font-label-md text-label-md text-on-surface font-bold">2. Analyze</h4>
              <p className="font-body-md text-[14px] text-on-surface-variant">AI breaks down experience and parses skills.</p>
            </div>
            <div className="flex flex-col items-center gap-sm flex-1 text-center bg-background z-10 px-sm">
              <div className="w-12 h-12 rounded-full bg-surface-container-lowest border-2 border-outline-variant flex items-center justify-center text-on-surface-variant mb-sm">
                <span className="material-symbols-outlined">join_inner</span>
              </div>
              <h4 className="font-label-md text-label-md text-on-surface font-bold">3. Match</h4>
              <p className="font-body-md text-[14px] text-on-surface-variant">Cross-reference with target job descriptions.</p>
            </div>
            <div className="flex flex-col items-center gap-sm flex-1 text-center bg-background z-10 px-sm">
              <div className="w-12 h-12 rounded-full bg-surface-container-lowest border-2 border-outline-variant flex items-center justify-center text-on-surface-variant mb-sm">
                <span className="material-symbols-outlined">trending_up</span>
              </div>
              <h4 className="font-label-md text-label-md text-on-surface font-bold">4. Improve</h4>
              <p className="font-body-md text-[14px] text-on-surface-variant">Apply smart suggestions to boost match rate.</p>
            </div>
          </div>
        </section>

        {/* Features Preview (Bento Grid) */}
        <section id="features" className="bg-surface-container-low py-2xl">
          <div className="w-full px-margin-mobile md:px-margin-desktop max-w-max-width mx-auto flex flex-col gap-xl">
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-background">Platform Capabilities</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
              {/* Feature 1 (Large Span) */}
              <div className="md:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm flex flex-col gap-md relative overflow-hidden">
                <div className="flex justify-between items-start z-10">
                  <div>
                    <h3 className="font-headline-md text-headline-md text-on-surface">Deep Resume Analysis</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-sm max-w-md">Our natural language processing engine understands the context of your experience, not just keywords.</p>
                  </div>
                  <span className="material-symbols-outlined text-primary text-[32px]">document_scanner</span>
                </div>
                <div className="mt-auto pt-xl opacity-20 absolute -bottom-10 -right-10 pointer-events-none">
                  <span className="material-symbols-outlined text-[200px] text-primary">description</span>
                </div>
              </div>
              {/* Feature 2 */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm flex flex-col gap-md">
                <span className="material-symbols-outlined text-secondary-container text-[32px]">radar</span>
                <h3 className="font-headline-md text-headline-md text-on-surface">Smart Job Matching</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">Find roles that fit your true capabilities across industries.</p>
              </div>
              {/* Feature 3 */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm flex flex-col gap-md">
                <span className="material-symbols-outlined text-tertiary-container text-[32px]">troubleshoot</span>
                <h3 className="font-headline-md text-headline-md text-on-surface">Skill Gap Analysis</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">Visualize exactly what you need to learn to land your dream role.</p>
              </div>
              {/* Feature 4 (Large Span) */}
              <div className="md:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm flex flex-col gap-md">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-headline-md text-headline-md text-on-surface">Actionable Recommendations</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-sm max-w-md">Get specific, phrase-by-phrase rewrite suggestions tailored to specific job postings.</p>
                  </div>
                  <span className="material-symbols-outlined text-primary-container text-[32px]">auto_awesome</span>
                </div>
                <div className="bg-surface-container-low rounded-lg p-md mt-sm border-l-4 border-primary-container">
                  <p className="text-[14px] text-on-surface-variant line-through mb-1">"Responsible for managing a team of developers."</p>
                  <p className="text-[14px] text-on-surface font-medium text-primary-container">"Spearheaded a cross-functional team of 8 engineers, delivering 3 major product releases ahead of schedule."</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section id="about" className="w-full px-margin-mobile md:px-margin-desktop max-w-max-width mx-auto py-2xl flex flex-col items-center text-center gap-lg">
          <h2 className="font-display text-headline-lg-mobile md:text-display text-on-background max-w-2xl">Ready to make your next career move smarter?</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">Join thousands of professionals landing better interviews faster.</p>
          <div className="flex items-center gap-md pt-sm">
            <Link className="bg-primary-container text-on-primary rounded-lg px-xl py-3 font-label-md text-label-md hover:bg-primary transition-colors duration-200 shadow-sm active:scale-95 transition-transform" to="/signup">
              Get Started for Free
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-low w-full mt-auto border-t border-outline-variant/20">
        <div className="flex flex-col md:flex-row justify-between items-center w-full px-margin-desktop py-xl max-w-max-width mx-auto gap-lg">
          <div className="flex items-center gap-sm">
            <img
              alt="ResumeAI Logo"
              className="w-6 h-6 rounded-md object-contain grayscale opacity-70"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAtk_EDv3G1XTyJu8Z1LlzAZ7idUVJbLMK-spt3j326PadOu6Myz8GVtzcKrqhDb2XTZgC__9P0ZBuGpCfThzkXl9I5JAO3T__upRrSDD6I8DCMXVHat7dhHAMammdxocPkvuL9KZo45PO_D2AmWmx_PwKmLMn8wy0lafD-YTMfGg8zub2H-efhU88tqwVLXBrlquzoMWiR7Y5VlXqoSViPjb5V_cY5b9JdH5_sawOFulXZ6fTTra06ww"
            />
            <span className="font-headline-md text-headline-md font-bold text-on-surface opacity-80 hover:opacity-100 transition-opacity">ResumeAI</span>
          </div>
          <div className="flex flex-wrap justify-center gap-md md:gap-lg">
            <Link className="text-on-surface-variant font-label-sm text-label-sm hover:text-primary underline transition-all opacity-80 hover:opacity-100" to="/">Home</Link>
            <a className="text-on-surface-variant font-label-sm text-label-sm hover:text-primary underline transition-all opacity-80 hover:opacity-100" href="#features">Features</a>
            <a className="text-on-surface-variant font-label-sm text-label-sm hover:text-primary underline transition-all opacity-80 hover:opacity-100" href="#how-it-works">How It Works</a>
            <a className="text-on-surface-variant font-label-sm text-label-sm hover:text-primary underline transition-all opacity-80 hover:opacity-100" href="#about">About</a>
            <a className="text-on-surface-variant font-label-sm text-label-sm hover:text-primary underline transition-all opacity-80 hover:opacity-100" href="#privacy">Privacy</a>
            <a className="text-on-surface-variant font-label-sm text-label-sm hover:text-primary underline transition-all opacity-80 hover:opacity-100" href="#terms">Terms</a>
          </div>
          <div className="font-body-md text-label-sm text-on-surface-variant opacity-70 text-center md:text-right">
            © 2026 ResumeAI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
