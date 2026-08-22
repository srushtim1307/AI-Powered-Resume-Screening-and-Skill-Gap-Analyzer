import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

export default function RecruiterLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/recruiter/screening')) return 'Candidate Screening';
    if (path.includes('/recruiter/candidates')) return 'Candidate Details';
    if (path.includes('/recruiter/jobs/new')) return 'Create New Job';
    if (path.includes('/recruiter/jobs')) return 'Job Postings';
    if (path.includes('/recruiter/shortlisted')) return 'Shortlisted Candidates';
    return 'Recruiter Dashboard';
  };

  const navItems = [
    { label: 'Job Postings', path: '/recruiter/jobs', icon: 'work' },
    { label: 'Candidate Screening', path: '/recruiter/screening', icon: 'fact_check' },
    { label: 'Shortlisted', path: '/recruiter/shortlisted', icon: 'star_rate' },
    { label: 'Dashboard Overview', path: '/recruiter/dashboard', icon: 'dashboard' },
  ];

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex antialiased">
      {/* SideNavBar */}
      <nav className="bg-surface-container-lowest border-r border-outline-variant shadow-sm h-screen w-64 fixed left-0 top-0 hidden md:flex flex-col p-4 gap-2 z-50 overflow-y-auto">
        <div className="mb-4 px-2 py-2">
          <Link to="/" className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-primary text-3xl">psychology</span>
            <span className="font-headline-md text-headline-md font-bold text-primary">ResumeAI</span>
          </Link>
          <p className="font-label-sm text-label-sm text-on-surface-variant">Recruiter Portal</p>
        </div>

        <button
          onClick={() => navigate('/recruiter/jobs/new')}
          className="bg-primary-container text-on-primary-container hover:bg-primary-container/90 transition-colors duration-200 rounded-lg px-4 py-3 flex items-center justify-center gap-2 font-label-md text-label-md font-bold mb-4 shadow-sm"
        >
          <span className="material-symbols-outlined">add</span>
          Create New Job
        </button>

        <div className="flex-grow flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path === '/recruiter/jobs' && location.pathname === '/recruiter/jobs');
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg font-label-md text-label-md transition-colors duration-150 ${
                  isActive
                    ? 'bg-primary-container/15 text-primary font-bold border-l-4 border-primary'
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Bottom Profile Area */}
        <div className="mt-auto flex flex-col gap-2 border-t border-outline-variant pt-3">
          <Link
            to="/applicant/dashboard"
            className="flex items-center gap-3 px-4 py-2 rounded-lg text-primary font-medium hover:bg-primary-container/10 transition-colors duration-200 text-sm"
          >
            <span className="material-symbols-outlined text-[20px]">person</span>
            <span>Switch to Applicant</span>
          </Link>
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50">
            <div className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed font-bold text-xs shrink-0">
              SK
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="font-label-md text-[13px] font-semibold text-on-surface truncate">Sarah Kaplan</span>
              <span className="font-label-sm text-[11px] text-on-surface-variant truncate">Lead Tech Recruiter</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* TopNavBar */}
        <header className="bg-surface border-b border-outline-variant flex justify-between items-center h-16 px-margin-mobile md:px-margin-desktop sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <div className="md:hidden flex items-center gap-2">
              <Link to="/" className="text-primary font-bold text-lg flex items-center gap-1">
                <span className="material-symbols-outlined">psychology</span>
                ResumeAI
              </Link>
            </div>
            <div className="relative hidden md:block">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-sm">search</span>
              <input
                className="pl-9 pr-4 py-1.5 bg-surface-container-lowest border border-outline-variant rounded-full text-label-md font-label-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent w-64 transition-all text-sm"
                placeholder="Search candidates, jobs..."
                type="text"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 text-on-surface-variant hover:bg-surface-container rounded-full transition-all">
              <span className="material-symbols-outlined text-[20px]">notifications</span>
            </button>
            <button className="p-2 text-on-surface-variant hover:bg-surface-container rounded-full transition-all">
              <span className="material-symbols-outlined text-[20px]">settings</span>
            </button>
            <div className="h-8 w-8 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed font-label-md font-bold text-xs">
              SK
            </div>
          </div>
        </header>

        {/* Mobile Navigation Tabs */}
        <div className="md:hidden bg-surface border-b border-outline-variant px-4 py-2 flex items-center gap-2 overflow-x-auto scrollbar-hide">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                  isActive ? 'bg-primary-container text-white' : 'bg-surface-container-low text-on-surface-variant'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Child Views */}
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
