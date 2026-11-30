"use client";

import React, { useState } from "react";

const COLLEGES = [
  "Babu Banarasi Das University (BBDU), Lucknow",
  "Integral University, Lucknow",
  "Amity University, Lucknow",
  "Shri Ramswaroop Memorial University (SRMU)",
  "Dr. A.P.J. Abdul Kalam Technical University (AKTU)",
  "University of Lucknow",
  "Goel Institute of Technology & Management",
  "Bansal Institute of Engineering & Technology",
  "Other / External College",
];

const YEARS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Passout / Graduate",
];

const COURSES = [
  "B.Tech (CS / IT)",
  "B.Tech (Other)",
  "BCA",
  "MCA",
  "B.Sc (CS / IT)",
  "Diploma (Polytechnic)",
  "BBA / MBA",
  "Other",
];

export default function AssessmentPortalPage() {
  const [form, setForm] = useState({
    mobile: "",
    name: "",
    email: "",
    college: "",
    currentYear: "",
    course: "",
    assessmentCode: "",
  });

  const [errors, setErrors] = useState({});
  const [started, setStarted] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      nextErrors.mobile = "Enter a valid 10-digit mobile number";
    }
    if (!form.name.trim()) {
      nextErrors.name = "Full name is required";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }
    if (!form.college) {
      nextErrors.college = "Please choose your college";
    }
    if (!form.currentYear) {
      nextErrors.currentYear = "Please choose your current year";
    }
    if (!form.course) {
      nextErrors.course = "Please choose your course";
    }
    if (!form.assessmentCode.trim()) {
      nextErrors.assessmentCode = "Assessment code is required";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setStarted(true);
  };

  if (started) {
    return (
      <div className="min-h-screen bg-[#f4f8f9] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-sm border border-slate-200 p-8 sm:p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mx-auto mb-5 text-2xl font-bold">
            ✓
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Assessment Verified
          </h1>
          <p className="text-slate-600 mt-2">
            Welcome, <span className="font-semibold text-slate-900">{form.name}</span>! Your details and assessment code{" "}
            <span className="font-mono font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
              {form.assessmentCode.toUpperCase()}
            </span>{" "}
            have been verified.
          </p>

          <div className="mt-6 bg-slate-50 rounded-xl border border-slate-200 p-4 text-left text-sm text-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="text-xs uppercase font-semibold text-slate-400 block">Mobile</span>
              <span className="font-medium">{form.mobile}</span>
            </div>
            <div>
              <span className="text-xs uppercase font-semibold text-slate-400 block">Email</span>
              <span className="font-medium">{form.email}</span>
            </div>
            <div>
              <span className="text-xs uppercase font-semibold text-slate-400 block">College</span>
              <span className="font-medium">{form.college}</span>
            </div>
            <div>
              <span className="text-xs uppercase font-semibold text-slate-400 block">Course & Year</span>
              <span className="font-medium">{form.course} ({form.currentYear})</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStarted(false)}
            className="mt-7 inline-flex items-center justify-center gap-2 bg-[#0d8b84] hover:bg-[#0a756f] text-white font-semibold px-6 py-3 rounded-lg transition-colors cursor-pointer"
          >
            ← Back to Assessment Portal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f8f9] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-sm border border-slate-200 px-6 py-8 sm:px-12 sm:py-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1a2233] tracking-tight">
            Assessment Portal
          </h1>
          <div className="mt-2.5 flex items-center justify-center gap-3">
            <span className="h-[2px] w-10 bg-[#0d8b84]" />
            <p className="text-sm sm:text-base font-medium text-[#0d8b84]">
              Welcome! Let&apos;s get you started
            </p>
            <span className="h-[2px] w-10 bg-[#0d8b84]" />
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Row 1: Mobile & Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1a2233] mb-1.5">
                MOBILE NUMBER <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                maxLength={10}
                value={form.mobile}
                onChange={(e) =>
                  handleChange("mobile", e.target.value.replace(/\D/g, ""))
                }
                placeholder="10 Digit Mobile Number"
                className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0d8b84] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d8b84]/15"
              />
              {errors.mobile && (
                <p className="mt-1 text-xs text-red-500">{errors.mobile}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1a2233] mb-1.5">
                YOUR NAME <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Enter Your Full Name"
                className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0d8b84] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d8b84]/15"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-500">{errors.name}</p>
              )}
            </div>
          </div>

          {/* Row 2: Email */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#1a2233] mb-1.5">
              EMAIL ADDRESS <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="Enter Your Email Address"
              className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0d8b84] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d8b84]/15"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">{errors.email}</p>
            )}
          </div>

          {/* Row 3: College Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#1a2233] mb-1.5">
              COLLEGE NAME <span className="text-red-500">*</span>
            </label>
            <select
              value={form.college}
              onChange={(e) => handleChange("college", e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-800 focus:border-[#0d8b84] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d8b84]/15"
            >
              <option value="">Choose College</option>
              {COLLEGES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.college && (
              <p className="mt-1 text-xs text-red-500">{errors.college}</p>
            )}
          </div>

          {/* Row 4: Current Year & Course */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1a2233] mb-1.5">
                CURRENT YEAR <span className="text-red-500">*</span>
              </label>
              <select
                value={form.currentYear}
                onChange={(e) => handleChange("currentYear", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-800 focus:border-[#0d8b84] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d8b84]/15"
              >
                <option value="">Choose Year</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              {errors.currentYear && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.currentYear}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1a2233] mb-1.5">
                COURSE <span className="text-red-500">*</span>
              </label>
              <select
                value={form.course}
                onChange={(e) => handleChange("course", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-800 focus:border-[#0d8b84] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d8b84]/15"
              >
                <option value="">Choose Course</option>
                {COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.course && (
                <p className="mt-1 text-xs text-red-500">{errors.course}</p>
              )}
            </div>
          </div>

          {/* Row 5: Assessment Code */}
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wide text-[#1a2233]">
                ASSESSMENT CODE <span className="text-red-500">*</span>
              </label>
              <span className="inline-block rounded-full bg-[#1a2233] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                PROVIDED BY TEAM
              </span>
            </div>
            <input
              type="text"
              value={form.assessmentCode}
              onChange={(e) =>
                handleChange("assessmentCode", e.target.value.toUpperCase())
              }
              placeholder="E N T E R   C O D E"
              className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3.5 text-center text-sm font-semibold tracking-[0.25em] text-slate-800 placeholder:text-slate-400 placeholder:tracking-[0.25em] focus:border-[#0d8b84] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d8b84]/15"
            />
            {errors.assessmentCode && (
              <p className="mt-1 text-xs text-red-500">
                {errors.assessmentCode}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0d8b84] hover:bg-[#0a756f] text-white font-bold text-sm sm:text-base py-3.5 px-6 flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
            >
              <span>START ASSESSMENT</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>

          {/* Security Footer */}
          <p className="text-center text-xs text-slate-500 pt-1">
            🔒 Your information is secure and encrypted
          </p>
        </form>
      </div>
    </div>
  );
}
