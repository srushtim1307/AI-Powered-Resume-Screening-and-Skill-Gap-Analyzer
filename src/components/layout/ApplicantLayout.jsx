import React from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import NotificationBell from '../NotificationBell';
import { isReadOnlyDemoUser } from '../../config';

export default function ApplicantLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const isReadOnlyDemo = isReadOnlyDemoUser();

  const handleLogout = () => {
    sessionStorage.clear();
    localStorage.clear();
    navigate('/login');
  };

  const user = JSON.parse(
    sessionStorage.getItem("resumeai_user") || "null"
  );

  const fullName = user?.full_name || "Guest User";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();


  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/applicant/analysis/results')) return 'Analysis Results';
    if (path.includes('/applicant/analysis')) return 'Resume Analysis';
    if (path.includes('/applicant/job-matching')) return 'Job Matching';
    if (path.includes('/applicant/skill-gaps')) return 'Skill Gap Analysis';
    if (path.includes('/applicant/recommendations')) return 'AI Recommendations';
    if (path.includes('/applicant/applications')) return 'My Applications';
    if (path.includes('/applicant/messages')) return 'Messages';
    if (path.includes('/applicant/history') || path.includes('/applicant/analysis/history')) return 'Analysis History';
    return 'Dashboard';
  };

  const navItems = [
    { label: 'Dashboard', path: '/applicant/dashboard', icon: 'dashboard' },
    { label: 'Resume Analysis', path: '/applicant/analysis', icon: 'analytics' },
    { label: 'Job Matching', path: '/applicant/job-matching', icon: 'handshake' },
    { label: 'Skill Gaps', path: '/applicant/skill-gaps', icon: 'query_stats' },
    { label: 'Recommendations', path: '/applicant/recommendations', icon: 'auto_awesome' },
    { label: 'My Applications', path: '/applicant/applications', icon: 'work_history' },
    { label: 'Messages', path: '/applicant/messages', icon: 'chat' },
    { label: 'History', path: '/applicant/history', icon: 'history' },
  ];

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex antialiased">
      {/* SideNavBar Component */}
      <nav className="bg-surface border-r border-outline-variant/40 shadow-sm h-screen w-64 fixed left-0 top-0 hidden md:flex flex-col py-6 px-4 z-50 overflow-y-auto">
        <div className="mb-6 flex flex-col items-start px-2">
          <Link to="/" className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-primary text-3xl">psychology</span>
            <span className="font-headline-md text-headline-md font-bold text-primary">ResumeAI</span>
          </Link>
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Premium Pro Plan</span>
        </div>

        <button
          onClick={() => navigate('/applicant/analysis')}
          disabled={isReadOnlyDemo}
          title={isReadOnlyDemo ? "Disabled in read-only demo account" : "Start a new resume analysis"}
          className="w-full bg-primary-container text-on-primary-container font-label-md text-label-md font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 mb-6 hover:bg-surface-tint hover:text-white transition-colors duration-200 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          {isReadOnlyDemo ? 'Read-Only Demo' : 'New Analysis'}
        </button>

        <ul className="flex-1 flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path ||
              (item.path === '/applicant/history' && location.pathname.includes('/history')) ||
              (item.path === '/applicant/analysis' && location.pathname.startsWith('/applicant/analysis') && !location.pathname.includes('/history'));
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg font-label-md text-label-md transition-all duration-150 ${
                    isActive
                      ? 'text-primary font-bold border-l-4 border-primary bg-primary-container/10'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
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
              </li>
            );
          })}
        </ul>

        {/* Bottom Profile Area */}
        <div className="mt-auto pt-4 border-t border-outline-variant/30 flex flex-col gap-2">
          <Link
            to="/recruiter/dashboard"
            className="flex items-center gap-3 px-4 py-2 rounded-lg text-primary font-medium hover:bg-primary-container/10 transition-colors duration-200"
          >
            <span className="material-symbols-outlined text-[20px]">business_center</span>
            <span className="font-label-sm text-label-sm">Switch to Recruiter</span>
          </Link>
          <div className="mt-2 flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed font-bold shrink-0 text-xs">
                {initials}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="font-label-md text-[12px] font-semibold text-on-surface truncate">{fullName}</span>
                <span className="font-label-sm text-[10px] text-on-surface-variant truncate">Job Applicant</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1 rounded text-on-surface-variant hover:text-error hover:bg-error-container/20 transition-colors shrink-0"
              title="Log out"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* TopAppBar */}
        <header className="bg-background/80 backdrop-blur-md sticky top-0 z-40 flex justify-between items-center h-20 px-margin-mobile md:px-margin-desktop border-b border-outline-variant/20">
          <div className="flex items-center gap-3">
            {/* Mobile menu trigger */}
            <div className="md:hidden flex items-center gap-2">
              <Link to="/" className="text-primary font-bold text-lg flex items-center gap-1">
                <span className="material-symbols-outlined">psychology</span>
                ResumeAI
              </Link>
            </div>
            <div className="hidden md:flex flex-col">
              <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
                {getPageTitle()}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 rounded-full hidden md:block">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
              <input
                className="pl-9 pr-4 py-1.5 rounded-full border border-outline-variant bg-surface-container-lowest text-body-md font-body-md focus:outline-none w-56 text-sm"
                placeholder="Search insights..."
                type="text"
              />
            </div>
            <NotificationBell />
            <button
              onClick={() => navigate('/applicant/history')}
              className="p-2 rounded-full text-on-surface-variant hover:text-primary transition-colors hover:bg-surface-container-low"
              title="View History"
            >
              <span className="material-symbols-outlined text-[20px]">history</span>
            </button>
            <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed font-bold text-xs">
              {initials}
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-full text-on-surface-variant hover:text-error hover:bg-surface-container-low transition-colors"
              title="Log out"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
            </button>
          </div>
        </header>

        {/* Sub-nav on mobile */}
        <div className="md:hidden bg-surface border-b border-outline-variant/30 px-4 py-2 flex items-center gap-2 overflow-x-auto scrollbar-hide">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                  isActive ? 'bg-primary-container text-white' : 'bg-surface-container-low text-on-surface-variant'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Child Routes Content */}
        <div className="flex-1">
          {isReadOnlyDemo && (
            <div className="mx-margin-mobile md:mx-margin-desktop mt-4 mb-1 rounded-xl border border-primary/25 bg-primary-container/10 px-4 py-2.5 text-xs text-on-surface-variant flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">visibility</span>
              <span>
                <strong className="text-primary">Read-Only Portfolio Demo:</strong> Persistent changes are disabled on shared demo accounts. Register your own applicant account to upload and save private analyses.
              </span>
            </div>
          )}
          <Outlet />
        </div>
      </div>
    </div>
  );
}
