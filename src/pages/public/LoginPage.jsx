import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL, getFriendlyApiError } from '../../config';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/auth/demo-config`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.demo_mode) setDemoMode(true);
      })
      .catch(() => {});
  }, []);


const handleLogin = async (e) => {
  e.preventDefault();

  setError('');
  setSuccess('');
  setLoading(true);

  try {
    // Login API expects form data, not JSON
    const formData = new URLSearchParams();
    formData.append('username', email.trim().toLowerCase());
    formData.append('password', password);

    const response = await fetch(
      `${API_URL}/auth/login`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error(data.detail || 'Invalid email or password.');
      }
      if (response.status === 409) {
        throw new Error(data.detail || 'Account conflict. Please try again.');
      }
      if (response.status >= 500) {
        throw new Error('Server error. Please try again later.');
      }
      throw new Error(data.detail || 'Invalid email or password.');
    }

    // Clear any stale user or resume data from previous sessions
    sessionStorage.clear();
    localStorage.clear();

    // Store JWT token for this browser session
    sessionStorage.setItem('access_token', data.access_token);

    // Verify the logged-in user with the backend
    const userResponse = await fetch(
      `${API_URL}/auth/me`,
      {
        headers: {
          Authorization: `Bearer ${data.access_token}`,
        },
      }
    );

    const user = await userResponse.json();

    if (!userResponse.ok) {
      throw new Error('Unable to verify user account.');
    }
    sessionStorage.setItem('resumeai_user', JSON.stringify(user));

    setSuccess('Login successful! Redirecting...');

    // Navigate using the actual backend role
    if (user.role === 'recruiter') {
      navigate('/recruiter/dashboard');
    } else {
      navigate('/applicant/dashboard');
    }

  } catch (err) {
    sessionStorage.removeItem('access_token');
    setError(getFriendlyApiError(err, 'Unable to connect to server.'));
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="bg-background text-on-background min-h-screen flex antialiased">
      {/* Left Side: Visual / Value Prop */}
      <div className="hidden lg:flex lg:w-1/2 bg-surface-container-low relative overflow-hidden flex-col justify-center items-center p-margin-desktop">
        <div className="absolute top-margin-desktop left-margin-desktop">
          <Link to="/" className="flex items-center gap-2">
            <img
              alt="ResumeAI Logo"
              className="h-8 w-auto"
              src="/resumeai-logo.svg"
            />
          </Link>
        </div>

        {/* Decorative Abstract Elements simulating AI analyzing a document */}
        <div className="relative w-full max-w-md aspect-[3/4] bg-surface rounded-xl border border-surface-variant shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)] p-8 flex flex-col gap-6 z-10 transform -rotate-2 hover:rotate-0 transition-transform duration-500 ease-out">
          {/* Simulated Header */}
          <div className="flex items-center gap-4 border-b border-surface-variant pb-4">
            <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-3xl">person</span>
            </div>
            <div className="flex flex-col gap-2 flex-1">
              <div className="h-4 bg-surface-container-high rounded-full w-2/3"></div>
              <div className="h-3 bg-surface-variant rounded-full w-1/3"></div>
            </div>
          </div>

          {/* Simulated Body */}
          <div className="flex flex-col gap-4 flex-1">
            <div className="h-3 bg-surface-container-high rounded-full w-full"></div>
            <div className="h-3 bg-surface-container-high rounded-full w-5/6"></div>
            <div className="h-3 bg-surface-container-high rounded-full w-4/6"></div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-label-sm font-label-sm bg-primary-container/10 text-primary">
                React
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-label-sm font-label-sm bg-primary-container/10 text-primary">
                TypeScript
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-label-sm font-label-sm bg-primary-container/10 text-primary">
                UI/UX
              </span>
            </div>
          </div>

          {/* AI Analysis Overlay */}
          <div className="absolute -right-8 top-1/3 bg-surface rounded-lg shadow-lg border border-surface-variant p-4 flex items-center gap-3 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-secondary-container/20 flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-sm">auto_awesome</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Match Score</span>
              <span className="font-headline-md text-headline-md text-primary">94%</span>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center max-w-sm z-10">
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-4">Turn your resume into actionable insights.</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">Leverage AI to optimize your professional narrative and stand out to top employers.</p>
        </div>

        {/* Ambient Background Decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none"></div>
      </div>

      {/* Right Side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-margin-mobile lg:p-margin-desktop bg-surface">
        <div className="w-full max-w-md flex flex-col">
          {/* Mobile Logo */}
          <div className="lg:hidden mb-8 flex justify-center">
            <Link to="/">
              <img
                alt="ResumeAI Logo"
                className="h-8 w-auto"
                src="/resumeai-logo.svg"
              />
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="font-headline-lg-mobile lg:font-headline-lg text-headline-lg-mobile lg:text-headline-lg text-on-surface mb-2">Welcome back</h1>
            <p className="font-body-md text-body-md text-on-surface-variant">Log in to continue to ResumeAI.</p>
          </div>

          {demoMode && (
            <div className="mb-4 p-3 rounded-lg bg-primary-container/10 border border-primary/20 text-xs text-on-surface-variant">
              <strong className="text-primary">Public Portfolio Demo:</strong> Please use fictional sample resumes and do not upload sensitive personal information.
            </div>
          )}

          {error && (
  <div className="mb-4 p-3 rounded-md bg-red-100 text-red-700">
    {error}
  </div>
)}

{success && (
  <div className="mb-4 p-3 rounded-md bg-green-100 text-green-700">
    {success}
  </div>
)}



          <form onSubmit={handleLogin} className="flex flex-col gap-6">
            {/* Email Field */}
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-label-md text-on-surface" htmlFor="email">Email</label>
              <input
                className="w-full px-4 py-3 rounded-md border border-outline-variant bg-surface text-body-md font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
                id="email"
                name="email"
                placeholder="you@example.com"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-label-md text-on-surface" htmlFor="password">Password</label>
              <div className="relative">
                <input
                  className="w-full px-4 py-3 pr-12 rounded-md border border-outline-variant bg-surface text-body-md font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
                  id="password"
                  name="password"
                  placeholder="••••••••"
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors focus:outline-none"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? 'visibility' : 'visibility_off'}
                  </span>
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input className="rounded border-outline-variant text-primary focus:ring-primary w-4 h-4 bg-surface" type="checkbox" />
                <span className="font-body-md text-body-md text-on-surface-variant">Remember me</span>
              </label>
              <a className="font-label-md text-label-md text-primary hover:underline" href="#">Forgot password?</a>
            </div>

            {/* Submit Button */}
            <button
  className="w-full bg-primary-container text-on-primary py-3 px-4 rounded-md font-label-md text-label-md font-semibold hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface transition-all"
  type="submit"
  disabled={loading}
>
  {loading ? 'Logging in...' : 'Log In'}
</button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-8">
            <div className="h-px bg-outline-variant flex-1"></div>
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">OR</span>
            <div className="h-px bg-outline-variant flex-1"></div>
          </div>

          {/* Social Login */}
          <button
            className="w-full flex items-center justify-center gap-3 bg-surface border border-outline-variant text-on-surface py-3 px-4 rounded-md font-label-md text-label-md hover:bg-surface-container-low transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface"
            type="button"
            onClick={() => setError('Google Sign-In is not configured for this demo environment. Please log in with your email and password.')}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
            </svg>
            Continue with Google
          </button>

          {/* Sign Up Link */}
          <p className="mt-8 text-center font-body-md text-body-md text-on-surface-variant">
            Don't have an account?{' '}
            <Link className="font-label-md text-label-md text-primary hover:underline" to="/signup">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
