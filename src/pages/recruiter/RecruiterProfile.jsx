import React, { useState, useEffect } from 'react';
import { API_URL, getFriendlyApiError, isReadOnlyDemoUser } from '../../config';

export default function RecruiterProfile() {
  const isReadOnlyDemo = isReadOnlyDemoUser();
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    company_name: "",
    job_title: "",
    contact_email: "",
    contact_phone: "",
    show_contact_email: true,
    show_contact_phone: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const token = sessionStorage.getItem("access_token");
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setProfile({
          full_name: data.full_name || "",
          email: data.email || "",
          company_name: data.company_name || "",
          job_title: data.job_title || "",
          contact_email: data.contact_email || "",
          contact_phone: data.contact_phone || "",
          show_contact_email: data.show_contact_email ?? true,
          show_contact_phone: data.show_contact_phone ?? false,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const token = sessionStorage.getItem("access_token");
    try {
      const res = await fetch(`${API_URL}/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          company_name: profile.company_name,
          job_title: profile.job_title,
          contact_email: profile.contact_email,
          contact_phone: profile.contact_phone,
          show_contact_email: profile.show_contact_email,
          show_contact_phone: profile.show_contact_phone,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessage({ type: "success", text: "Recruiter profile and contact preferences updated successfully!" });
        // Update session storage if needed
        const currentUser = JSON.parse(sessionStorage.getItem("resumeai_user") || "{}");
        sessionStorage.setItem("resumeai_user", JSON.stringify({ ...currentUser, ...data.user }));
      } else {
        const err = await res.json();
        setMessage({ type: "error", text: err.detail || "Failed to update profile." });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: getFriendlyApiError(err, "Network error occurred.") });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-2xl mx-auto w-full flex flex-col gap-lg">
      <div>
        <h1 className="font-headline-md text-2xl font-bold text-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-2xl">business</span>
          Recruiter Profile &amp; Contact Preferences
        </h1>
        <p className="font-body-md text-xs text-on-surface-variant mt-1">
          Customize your organization details and configure consent-based contact visibility for shortlisted candidates.
        </p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {message.type === "success" ? "check_circle" : "error"}
          </span>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">Full Name</label>
            <input
              type="text"
              disabled
              value={profile.full_name}
              className="w-full bg-surface-container-low text-on-surface-variant text-xs rounded-xl px-3.5 py-2.5 border border-outline-variant/40 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">Account Login Email</label>
            <input
              type="email"
              disabled
              value={profile.email}
              className="w-full bg-surface-container-low text-on-surface-variant text-xs rounded-xl px-3.5 py-2.5 border border-outline-variant/40 cursor-not-allowed"
            />
            <span className="text-[10px] text-on-surface-variant/70 mt-1 block">
              Private login credential; never exposed directly to candidates.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-outline-variant/30">
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">Company / Organization</label>
            <input
              type="text"
              placeholder="e.g. Acme Technologies, Inc."
              value={profile.company_name}
              onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
              className="w-full bg-surface-container-lowest text-on-surface text-xs rounded-xl px-3.5 py-2.5 border border-outline-variant/60 focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">Job Title</label>
            <input
              type="text"
              placeholder="e.g. Lead Technical Recruiter"
              value={profile.job_title}
              onChange={(e) => setProfile({ ...profile, job_title: e.target.value })}
              className="w-full bg-surface-container-lowest text-on-surface text-xs rounded-xl px-3.5 py-2.5 border border-outline-variant/60 focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">Professional Contact Email</label>
            <input
              type="email"
              placeholder="e.g. recruiting@company.com"
              value={profile.contact_email}
              onChange={(e) => setProfile({ ...profile, contact_email: e.target.value })}
              className="w-full bg-surface-container-lowest text-on-surface text-xs rounded-xl px-3.5 py-2.5 border border-outline-variant/60 focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">Direct Contact Phone</label>
            <input
              type="tel"
              placeholder="e.g. +1 (555) 019-2834"
              value={profile.contact_phone}
              onChange={(e) => setProfile({ ...profile, contact_phone: e.target.value })}
              className="w-full bg-surface-container-lowest text-on-surface text-xs rounded-xl px-3.5 py-2.5 border border-outline-variant/60 focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
            />
          </div>
        </div>

        {/* Privacy & Consent Controls */}
        <div className="bg-surface-container-low rounded-xl p-4 border border-outline-variant/30 flex flex-col gap-3 mt-2">
          <span className="text-xs font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
            <span className="material-symbols-outlined text-primary text-[18px]">verified_user</span>
            Candidate Visibility &amp; Consent Preferences
          </span>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.show_contact_email}
              onChange={(e) => setProfile({ ...profile, show_contact_email: e.target.checked })}
              className="mt-0.5 w-4 h-4 text-primary rounded border-outline-variant focus:ring-primary"
            />
            <div className="text-xs">
              <span className="font-semibold text-on-surface block">Share Contact Email with Shortlisted Candidates</span>
              <span className="text-on-surface-variant">
                Allows candidates whom you have formally shortlisted to see your contact email in their application tracker.
              </span>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.show_contact_phone}
              onChange={(e) => setProfile({ ...profile, show_contact_phone: e.target.checked })}
              className="mt-0.5 w-4 h-4 text-primary rounded border-outline-variant focus:ring-primary"
            />
            <div className="text-xs">
              <span className="font-semibold text-on-surface block">Share Direct Phone with Shortlisted Candidates</span>
              <span className="text-on-surface-variant">
                Candidates will only see your phone number if explicitly checked here.
              </span>
            </div>
          </label>
        </div>

        <div className="flex justify-end pt-3">
          <button
            type="submit"
            disabled={saving || isReadOnlyDemo}
            className="bg-primary text-white font-label-md text-xs font-semibold py-2.5 px-6 rounded-xl hover:bg-surface-tint disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm flex items-center gap-1.5"
          >
            {isReadOnlyDemo ? "Save Disabled (Read-Only Demo)" : saving ? "Saving..." : "Save Preferences"}
          </button>
        </div>
      </form>
    </div>
  );
}
