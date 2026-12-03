import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL, getFriendlyApiError } from '../../config';
import signupIllustration from '../../assets/signup-illustration.svg';

export default function SignUpPage() {
  const [role, setRole] = useState('applicant');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recruiterAccessCode, setRecruiterAccessCode] = useState('');
  const [demoConfig, setDemoConfig] = useState({
    demo_mode: false,
    recruiter_access_code_required: false,
    recruiter_signup_disabled: false,
  });
  const navigate = useNavigate();

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/auth/demo-config`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setDemoConfig(data);
      })
      .catch(() => {});
  }, []);

  
const handleSignUp = async (e) => {
  e.preventDefault();

  setError('');
  setSuccess('');

  if (password !== confirmPassword) {
    setError('Passwords do not match.');
    return;
  }

  if (password.length < 8) {
    setError('Password must contain at least 8 characters.');
    return;
  }

  if (demoConfig.demo_mode && role === 'recruiter' && demoConfig.recruiter_signup_disabled) {
    setError('Public recruiter self-registration is disabled in portfolio demo mode. Please sign up as a Job Applicant or sign in with the demo recruiter account.');
    return;
  }

  setLoading(true);

  try {
    const payload = {
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
    };
    if (role === 'recruiter' && recruiterAccessCode.trim()) {
      payload.recruiter_access_code = recruiterAccessCode.trim();
    }

    const response = await fetch(
      `${API_URL}/auth/register`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 409) {
        throw new Error(data.detail || 'Email already registered. Please log in.');
      }
      if (response.status === 400 || response.status === 403) {
        throw new Error(data.detail || 'Invalid registration details.');
      }
      if (response.status >= 500) {
        throw new Error('Server error. Please try again later.');
      }
      throw new Error(data.detail || 'Registration failed.');
    }

    setSuccess('Account created successfully! Redirecting to login...');

    setTimeout(() => {
      navigate('/login');
    }, 1500);

  } catch (err) {
    setError(getFriendlyApiError(err, 'Unable to connect to server.'));
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="bg-background text-on-surface antialiased min-h-screen flex selection:bg-primary-container selection:text-on-primary-container">
      {/* Split Screen Layout */}
      <div className="flex w-full min-h-screen">
        {/* Left Side: Visual (Hidden on mobile/tablet) */}
        <div className="hidden lg:flex lg:w-1/2 bg-surface-container relative overflow-hidden items-center justify-center p-margin-desktop">
          {/* Decorative Elements */}
          <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary-container via-transparent to-transparent"></div>
          <div className="absolute bottom-0 right-0 w-full h-full opacity-10 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-tertiary-container via-transparent to-transparent"></div>

          <div className="relative z-10 max-w-lg w-full h-full flex flex-col justify-between py-2xl">
            {/* Brand Logo */}
            <div>
              <Link to="/">
                <img
                  alt="ResumeAI Logo"
                  className="h-12 w-auto mb-lg"
                  src="/resumeai-logo.svg"
                />
              </Link>
            </div>

            <div>
              <h2 className="font-display text-display text-on-surface mb-md">Supercharge your hiring process.</h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                Our AI-driven platform analyzes thousands of data points to find the perfect match between candidates and opportunities. Join a network of forward-thinking professionals.
              </p>
            </div>

            <div className="w-full h-64 rounded-xl overflow-hidden shadow-lg border border-outline-variant/30">
              <img
                className="w-full h-full object-cover"
                alt="AI Resume Analysis Graphic"
                src={signupIllustration}
              />
            </div>
          </div>
        </div>

        {/* Right Side: Sign Up Card */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-margin-mobile md:p-margin-desktop bg-surface">
          <div className="w-full max-w-md bg-surface-container-lowest rounded-xl shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.05)] border border-outline-variant/30 p-lg md:p-xl flex flex-col">
            {/* Mobile Logo */}
            <div className="lg:hidden mb-lg flex justify-center">
              <Link to="/">
                <img
                  alt="ResumeAI Logo"
                  className="h-10 w-auto"
                  src="/resumeai-logo.svg"
                />
              </Link>
            </div>

              {/* Header */}
            <div className="mb-lg text-center lg:text-left border-b border-surface-container pb-md">
              <h1 className="font-headline-lg text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface mb-sm">
                Create your ResumeAI account
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Start analyzing resumes and discovering better opportunities.
              </p>
            </div>

            {demoConfig.demo_mode && (
              <div className="mb-4 p-3 rounded-lg bg-primary-container/10 border border-primary/20 text-xs text-on-surface-variant">
                <strong className="text-primary">Public Demo Notice:</strong> Do not upload sensitive personal data. Public recruiter registration is restricted to protect user privacy.
              </div>
            )}

            {/* Form */}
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

            <form onSubmit={handleSignUp} className="space-y-md flex-grow flex flex-col">
              <div className="space-y-sm">
                <label className="block font-label-md text-label-md text-on-surface" htmlFor="fullName">Full Name</label>
                <input
                  className="w-full bg-surface border border-outline-variant/50 rounded-md px-md py-sm font-body-md text-body-md text-on-surface placeholder-outline focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow duration-200"
                  id="fullName"
                  placeholder="John Doe"
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="space-y-sm">
                <label className="block font-label-md text-label-md text-on-surface" htmlFor="email">Email</label>
                <input
                  className="w-full bg-surface border border-outline-variant/50 rounded-md px-md py-sm font-body-md text-body-md text-on-surface placeholder-outline focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow duration-200"
                  id="email"
                  placeholder="john@example.com"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-sm">
                <label className="block font-label-md text-label-md text-on-surface" htmlFor="password">Password</label>
                <input
                  className="w-full bg-surface border border-outline-variant/50 rounded-md px-md py-sm font-body-md text-body-md text-on-surface placeholder-outline focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow duration-200"
                  id="password"
                  placeholder="••••••••"
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="space-y-sm">
                <label className="block font-label-md text-label-md text-on-surface" htmlFor="confirmPassword">Confirm Password</label>
                <input
                  className="w-full bg-surface border border-outline-variant/50 rounded-md px-md py-sm font-body-md text-body-md text-on-surface placeholder-outline focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow duration-200"
                  id="confirmPassword"
                  placeholder="••••••••"
                  required
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              {/* Role Radio Group */}
              <div className="space-y-sm pt-sm">
                <label className="block font-label-md text-label-md text-on-surface">I am a...</label>
                <div className="grid grid-cols-2 gap-sm">
                  <label
                    className={`relative flex cursor-pointer rounded-md border p-sm transition-colors ${
                      role === 'applicant'
                        ? 'border-primary bg-primary-container/10 ring-1 ring-primary'
                        : 'border-outline-variant/50 bg-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <input
                      checked={role === 'applicant'}
                      className="sr-only"
                      name="role"
                      type="radio"
                      value="applicant"
                      onChange={() => setRole('applicant')}
                    />
                    <span className="flex items-center space-x-sm">
                      <span className={`material-symbols-outlined ${role === 'applicant' ? 'text-primary' : 'text-outline'}`}>
                        person
                      </span>
                      <span className={`font-body-md text-body-md ${role === 'applicant' ? 'text-primary font-medium' : 'text-on-surface'}`}>
                        Job Applicant
                      </span>
                    </span>
                  </label>

                  <label
                    className={`relative flex cursor-pointer rounded-md border p-sm transition-colors ${
                      role === 'recruiter'
                        ? 'border-primary bg-primary-container/10 ring-1 ring-primary'
                        : 'border-outline-variant/50 bg-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <input
                      checked={role === 'recruiter'}
                      className="sr-only"
                      name="role"
                      type="radio"
                      value="recruiter"
                      onChange={() => setRole('recruiter')}
                    />
                    <span className="flex items-center space-x-sm">
                      <span className={`material-symbols-outlined ${role === 'recruiter' ? 'text-primary' : 'text-outline'}`}>
                        work
                      </span>
                      <span className={`font-body-md text-body-md ${role === 'recruiter' ? 'text-primary font-medium' : 'text-on-surface'}`}>
                        Recruiter
                      </span>
                    </span>
                  </label>
                </div>
              </div>

              {demoConfig.demo_mode && role === 'recruiter' && demoConfig.recruiter_access_code_required && (
                <div className="space-y-sm">
                  <label className="block font-label-md text-label-md text-on-surface" htmlFor="recruiterCode">
                    Recruiter Access Code
                  </label>
                  <input
                    className="w-full bg-surface border border-outline-variant/50 rounded-md px-md py-sm font-body-md text-body-md text-on-surface placeholder-outline focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow duration-200"
                    id="recruiterCode"
                    placeholder="Enter recruiter invite code"
                    required
                    type="password"
                    value={recruiterAccessCode}
                    onChange={(e) => setRecruiterAccessCode(e.target.value)}
                  />
                </div>
              )}

              {demoConfig.demo_mode && role === 'recruiter' && demoConfig.recruiter_signup_disabled && (
                <div className="p-3 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  Public recruiter registration is disabled in demo mode. Please sign up as a Job Applicant or use the portfolio demo recruiter login.
                </div>
              )}

              {/* Submit */}
              <div className="pt-md mt-auto">
                <button
                  className="w-full bg-[#9333EA] hover:bg-[#7e22ce] text-white font-label-md text-label-md py-sm px-md rounded-md transition-colors duration-200 shadow-sm flex items-center justify-center font-semibold"
                  type="submit"
                >
{loading ? 'Creating Account...' : 'Create Account'}
                </button>
              </div>
            </form>

            {/* Divider */}
            <div className="relative my-lg flex items-center">
              <div className="flex-grow border-t border-outline-variant/30"></div>
              <span className="flex-shrink-0 mx-sm font-label-sm text-label-sm text-outline">or</span>
              <div className="flex-grow border-t border-outline-variant/30"></div>
            </div>

            {/* Social Auth */}
            <button
              className="w-full bg-surface-container-lowest border border-outline-variant/50 hover:bg-surface-container-low text-on-surface font-label-md text-label-md py-sm px-md rounded-md transition-colors duration-200 flex items-center justify-center space-x-sm"
              type="button"
              onClick={() => setError('Google Sign-In is not configured for this environment. Please create an account with your email and password.')}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Login Link */}
            <div className="mt-lg text-center">
              <p className="font-body-md text-body-md text-on-surface-variant">
                Already have an account?{' '}
                <Link className="text-primary font-label-md text-label-md hover:underline font-semibold" to="/login">
                  Log in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

