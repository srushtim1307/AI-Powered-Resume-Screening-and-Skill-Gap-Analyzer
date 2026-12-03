import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import NotificationBell from '../NotificationBell';
import { isReadOnlyDemoUser } from '../../config';

export default function RecruiterLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const isReadOnlyDemo = isReadOnlyDemoUser();

  const handleLogout = () => {
    sessionStorage.clear();
    localStorage.clear();
    navigate('/login');
  };

  const user = (() => {
    try {
      return JSON.parse(sessionStorage.getItem("resumeai_user") || "null");
    } catch {
      return null;
    }
  })();

  const fullName = user?.full_name || "Recruiter";
  const userEmail = user?.email || "";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "RC";

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/recruiter/screening')) return 'Candidate Screening';
    if (path.includes('/recruiter/candidates')) return 'Candidate Details';
    if (path.includes('/recruiter/jobs/new')) return 'Create New Job';
    if (path.includes('/recruiter/jobs')) return 'Job Postings';
    if (path.includes('/recruiter/shortlisted')) return 'Shortlisted Candidates';
    if (path.includes('/recruiter/messages')) return 'Candidate Messaging';
    if (path.includes('/recruiter/profile')) return 'Company & Contact Profile';
    return 'Recruiter Dashboard';
  };

  const navItems = [
    { label: 'Dashboard Overview', path: '/recruiter/dashboard', icon: 'dashboard' },
    { label: 'Job Postings', path: '/recruiter/jobs', icon: 'work' },
    { label: 'Candidate Screening', path: '/recruiter/screening', icon: 'fact_check' },
    { label: 'Shortlisted', path: '/recruiter/shortlisted', icon: 'star_rate' },
    { label: 'Messages', path: '/recruiter/messages', icon: 'chat' },
    { label: 'Company Profile', path: '/recruiter/profile', icon: 'business' },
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
          disabled={isReadOnlyDemo}
          title={isReadOnlyDemo ? "Creating jobs is disabled in read-only demo mode" : "Create New Job"}
          className="bg-primary-container text-on-primary-container hover:bg-primary-container/90 transition-colors duration-200 rounded-lg px-4 py-3 flex items-center justify-center gap-2 font-label-md text-label-md font-bold mb-4 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined">add</span>
          {isReadOnlyDemo ? 'Demo (Read-Only)' : 'Create New Job'}
        </button>

        <div className="flex-grow flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path === '/recruiter/jobs' && location.pathname.startsWith('/recruiter/jobs'));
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
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50">
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
              {initials}
            </div>
            <div className="flex flex-col overflow-hidden flex-1">
              <span className="font-label-md text-[13px] font-semibold text-on-surface truncate" title={fullName}>
                {fullName}
              </span>
              <span className="font-label-sm text-[11px] text-on-surface-variant truncate">
                Recruiter
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-outline hover:text-error hover:bg-error/5 transition-colors text-xs font-medium w-full text-left"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Sign Out</span>
          </button>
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
            <div className="text-lg font-bold text-on-surface hidden md:block">
              {getPageTitle()}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-label-md font-bold text-xs">
                {initials}
              </div>
              <span className="font-label-sm text-xs text-on-surface-variant font-medium hidden sm:inline">
                {fullName}
              </span>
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
                  isActive ? 'bg-primary text-white' : 'bg-surface-container-low text-on-surface-variant'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Child Views */}
        <div className="flex-1">
          {isReadOnlyDemo && (
            <div className="mx-margin-mobile md:mx-margin-desktop mt-4 mb-1 rounded-xl border border-primary/25 bg-primary-container/10 px-4 py-2.5 text-xs text-on-surface-variant flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">visibility</span>
              <span>
                <strong className="text-primary">Read-Only Portfolio Demo:</strong> Viewing fictional sample data. Creating, editing, or deleting shared recruiter records is disabled (AI screening preview remains enabled).
              </span>
            </div>
          )}
          <Outlet />
        </div>
      </div>
    </div>
  );
}
