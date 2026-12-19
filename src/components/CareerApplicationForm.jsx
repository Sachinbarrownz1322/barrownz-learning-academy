"use client";

import React, { useState } from "react";
import { apiRequest } from "@/lib/api";

const initial = { applicantName: "", email: "", phone: "", currentLocation: "", experience: "", coverLetter: "", consentGiven: false };

export default function CareerApplicationForm({ jobId, jobTitle }) {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setStatus("");
    setError("");
    try {
      const result = await apiRequest("/public/careers/apply", {
        method: "POST",
        body: JSON.stringify({ ...form, jobId }),
      });
      setStatus(result.message || "Application submitted successfully.");
      setForm(initial);
    } catch (err) {
      setError(err.message || "Could not submit your application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="apply" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
      <h2 className="text-xl font-extrabold text-slate-900">Apply for {jobTitle}</h2>
      <p className="mt-1 text-sm text-slate-600">Complete the form to send your application to the hiring team.</p>
      {status ? (
        <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">{status}</div>
      ) : (
        <form onSubmit={submit} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-xs font-semibold text-slate-700">Full name *<input required maxLength={120} value={form.applicantName} onChange={(e) => setForm({ ...form, applicantName: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 p-2.5" /></label>
          <label className="text-xs font-semibold text-slate-700">Email *<input required type="email" maxLength={180} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 p-2.5" /></label>
          <label className="text-xs font-semibold text-slate-700">Phone *<input required type="tel" maxLength={24} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 p-2.5" /></label>
          <label className="text-xs font-semibold text-slate-700">Current location<input maxLength={160} value={form.currentLocation} onChange={(e) => setForm({ ...form, currentLocation: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 p-2.5" /></label>
          <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Relevant experience<textarea maxLength={2000} rows={3} value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 p-2.5" /></label>
          <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Cover letter<textarea maxLength={4000} rows={5} value={form.coverLetter} onChange={(e) => setForm({ ...form, coverLetter: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 p-2.5" /></label>
          <label className="sm:col-span-2 flex items-start gap-2 text-xs text-slate-600"><input required type="checkbox" checked={form.consentGiven} onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })} /><span>I consent to BLA processing these details for this job application. *</span></label>
          {error && <p role="alert" className="sm:col-span-2 text-sm font-semibold text-rose-700">{error}</p>}
          <button disabled={submitting} className="sm:col-span-2 justify-self-start rounded-xl bg-[#2E3192] px-6 py-3 text-sm font-bold text-white hover:bg-[#23257a] disabled:opacity-60">{submitting ? "Submitting…" : "Submit Application"}</button>
        </form>
      )}
    </section>
  );
}
