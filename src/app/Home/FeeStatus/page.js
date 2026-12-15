"use client";

import React, { useState } from "react";
import AcademyPortalLayout from "@/components/AcademyPortalLayout";
import { apiRequest } from "@/lib/api";
import { IndianRupee, Search, CheckCircle2, AlertCircle } from "lucide-react";

const formatINR = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;

export default function FeeStatusPage() {
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleCheck = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await apiRequest("/public/fee-status", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), identifier: identifier.trim() }),
      });
      setResult(res.feeStatus);
    } catch (err) {
      setError(err.message || "Unable to fetch fee status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AcademyPortalLayout
      title="Check Student Fee Status"
      subtitle="Verify paid and remaining course fees instantly using your Name and Mobile, Email, or OTR Number — no login required."
      badge="Fee Verification"
    >
      <div className="max-w-2xl mx-auto space-y-6">
        <form onSubmit={handleCheck} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Student Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sumit Srivastava"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0071BC] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile / Email / OTR Number *</label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. 9876543210 or BLA-2026-001"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0071BC] focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2E3192] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#23267a] disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
            {loading ? "Checking..." : "Check Fee Status"}
          </button>
        </form>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{result.studentName}</h3>
                <p className="text-xs text-slate-500">OTR: {result.otrNumber}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  result.registrationFeePaid ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Reg. Fee ({formatINR(result.registrationFeeAmount)}): {result.registrationFeePaid ? "PAID" : "PENDING"}
              </span>
            </div>

            {result.enrollments.length === 0 ? (
              <p className="text-sm text-slate-500">No active course enrollments found yet.</p>
            ) : (
              <div className="space-y-3">
                {result.enrollments.map((enr, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 p-4 bg-slate-50/60">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div>
                        <p className="font-semibold text-slate-900">{enr.courseTitle}</p>
                        {enr.enrollmentCode && <p className="text-xs text-slate-500">{enr.enrollmentCode}</p>}
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#2E3192]">
                        {enr.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-500">Total Fee</p>
                        <p className="font-bold text-slate-900">{formatINR(enr.netPayable)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Paid</p>
                        <p className="font-bold text-emerald-700">{formatINR(enr.totalPaid)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Remaining</p>
                        <p className="font-bold text-rose-600">{formatINR(enr.outstandingBalance)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AcademyPortalLayout>
  );
}
