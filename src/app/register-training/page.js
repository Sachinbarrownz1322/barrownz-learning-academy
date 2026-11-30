"use client";

import React, { useState } from "react";
import {
  MapPin,
  Phone,
  User,
  GraduationCap,
  Code2,
  Calendar,
  Users,
  Mail,
  Building2,
  CreditCard,
  IndianRupee,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const LOCATIONS = ["Classroom (Gomti Nagar, Lucknow)", "Online Live", "Hybrid (Classroom + Online)"];
const TRAININGS = [
  "Summer Training (4–6 Weeks)",
  "Winter Training (4 Weeks)",
  "Industrial Training (6 Months)",
  "Internship Training (3–6 Months)",
  "Apprenticeship Training (1 Year)",
  "Vocational Training (2–4 Weeks)",
  "Project Training (Minor / Major)",
];
const TECHNOLOGIES = [
  { name: "MERN Full Stack Development", fee: 12000 },
  { name: "Python, AI & Machine Learning", fee: 12000 },
  { name: "Java Full Stack & Spring Boot", fee: 12000 },
  { name: "Data Analytics & Power BI", fee: 10000 },
  { name: "ASP.NET Core & C#", fee: 10000 },
  { name: "PHP & Laravel", fee: 9000 },
  { name: "Digital Marketing & SEO", fee: 8000 },
];
const EDUCATIONS = ["B.Tech", "BCA", "MCA", "B.Sc (CS / IT)", "Diploma / Polytechnic", "Other"];
const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Passout / Graduate"];
const REG_FEE = 500;

export default function RegisterForTrainingPage() {
  const [form, setForm] = useState({
    location: "",
    phone: "",
    fullName: "",
    training: "",
    technology: "",
    education: "",
    currentYear: "",
    fatherName: "",
    email: "",
    alternatePhone: "",
    collegeName: "",
    paymentType: "REGISTRATION", // 'REGISTRATION' | 'FULL'
  });
  const [submitted, setSubmitted] = useState(false);

  const selectedTech = TECHNOLOGIES.find((t) => t.name === form.technology);
  const amountToPay =
    form.paymentType === "FULL"
      ? (selectedTech?.fee || 0) + REG_FEE
      : REG_FEE;

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const [txRef, setTxRef] = useState("");
  const [otrNumber, setOtrNumber] = useState("");
  const [loginEmail, setLoginEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setPayError("");
    setPayModalOpen(true);
  };

  const handleConfirmTestPay = async () => {
    if (paying) return;
    setPaying(true);
    setPayError("");
    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${apiBase}/registrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trainingMode: form.location,
          mobile: form.mobile,
          fullName: form.fullName,
          trainingType: form.training,
          technology: form.technology,
          education: form.education,
          currentYear: form.currentYear,
          fatherName: form.fatherName,
          email: form.email,
          alternateMobile: form.alternateMobile,
          collegeName: form.collegeName,
          paymentType: form.paymentType === "FULL_FEE" ? "FULL" : "REGISTRATION",
          amountPaid: payableAmount,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.message || "Payment / registration failed.");
      }
      setTxRef(data?.registration?.transactionRef || "");
      setOtrNumber(data?.otrNumber || "");
      setLoginEmail(data?.loginEmail || "");
      setPayModalOpen(false);
      setSubmitted(true);
    } catch (err) {
      setPayError(err.message || "Unable to complete test payment.");
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0071BC]">
            Register for Training
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] max-w-xl mx-auto">
            Join Barrownz Learning Academy and kickstart your software engineering career with expert mentorship.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-md p-6 sm:p-8">
          {submitted ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h2 className="text-lg font-extrabold text-[#2E3192]">Training Registration Submitted!</h2>
              <p className="text-xs sm:text-sm text-[#64748B]">
                Thank you, <strong>{form.fullName}</strong>. Our admissions team will reach out to{" "}
                <strong>{form.phone}</strong> shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2 rounded-xl bg-[#2E3192] text-white text-xs font-bold"
              >
                Register Another Student
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              {/* Training Location / Mode */}
              <div>
                <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0071BC]" />
                  <span>Training Location / Mode <span className="text-rose-500">*</span></span>
                </label>
                <select
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white"
                >
                  <option value="">Choose Training Location/Mode</option>
                  {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#0071BC]" />
                    <span>Mobile Number <span className="text-rose-500">*</span></span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile number"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0]"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                    <User className="w-3.5 h-3.5 text-[#0071BC]" />
                    <span>Full Name <span className="text-rose-500">*</span></span>
                  </label>
                  <input
                    required
                    placeholder="Enter student's full name"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0]"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-[#0071BC]" />
                    <span>Select Training <span className="text-rose-500">*</span></span>
                  </label>
                  <select
                    required
                    value={form.training}
                    onChange={(e) => setForm({ ...form, training: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white"
                  >
                    <option value="">Choose Training</option>
                    {TRAININGS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                    <Code2 className="w-3.5 h-3.5 text-[#0071BC]" />
                    <span>Technology <span className="text-rose-500">*</span></span>
                  </label>
                  <select
                    required
                    value={form.technology}
                    onChange={(e) => setForm({ ...form, technology: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white"
                  >
                    <option value="">Choose Technology</option>
                    {TECHNOLOGIES.map((t) => <option key={t.name} value={t.name}>{t.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-[#0071BC]" />
                    <span>Highest Education <span className="text-rose-500">*</span></span>
                  </label>
                  <select
                    required
                    value={form.education}
                    onChange={(e) => setForm({ ...form, education: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white"
                  >
                    <option value="">Select Your Education</option>
                    {EDUCATIONS.map((ed) => <option key={ed} value={ed}>{ed}</option>)}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#0071BC]" />
                    <span>Current Year <span className="text-rose-500">*</span></span>
                  </label>
                  <select
                    required
                    value={form.currentYear}
                    onChange={(e) => setForm({ ...form, currentYear: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white"
                  >
                    <option value="">Select Year</option>
                    {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                    <Users className="w-3.5 h-3.5 text-[#0071BC]" />
                    <span>Father&apos;s Name <span className="text-rose-500">*</span></span>
                  </label>
                  <input
                    required
                    placeholder="Father's full name"
                    value={form.fatherName}
                    onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0]"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#0071BC]" />
                    <span>Email (Optional)</span>
                  </label>
                  <input
                    type="email"
                    placeholder="Example: student@barrownz.in"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0]"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#0071BC]" />
                    <span>Alternate Mobile (Optional)</span>
                  </label>
                  <input
                    type="tel"
                    placeholder="Alternate contact number"
                    value={form.alternatePhone}
                    onChange={(e) => setForm({ ...form, alternatePhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0]"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#0071BC]" />
                    <span>College Name <span className="text-rose-500">*</span></span>
                  </label>
                  <input
                    required
                    placeholder="Enter your college name..."
                    value={form.collegeName}
                    onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0]"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#0071BC]" />
                    <span>Payment Type</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, paymentType: "REGISTRATION" })}
                      className={`py-2.5 rounded-xl font-bold border transition ${
                        form.paymentType === "REGISTRATION"
                          ? "border-[#0071BC] bg-[#EEF6FC] text-[#0071BC]"
                          : "border-[#E2E8F0] text-[#64748B]"
                      }`}
                    >
                      Registration Fee
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, paymentType: "FULL" })}
                      className={`py-2.5 rounded-xl font-bold border transition ${
                        form.paymentType === "FULL"
                          ? "border-[#0071BC] bg-[#EEF6FC] text-[#0071BC]"
                          : "border-[#E2E8F0] text-[#64748B]"
                      }`}
                    >
                      Full Fee
                    </button>
                  </div>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 font-bold text-[#20243A] mb-1.5">
                    <IndianRupee className="w-3.5 h-3.5 text-[#0071BC]" />
                    <span>Amount To Pay Now</span>
                  </label>
                  <div className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] font-extrabold text-[#2E3192] flex items-center justify-between">
                    <span>₹{amountToPay}</span>
                    <span className="text-[11px] font-semibold text-[#64748B]">
                      {form.paymentType === "FULL" ? "(Course + ₹500 Reg. Fee)" : "(One-Time Reg. Fee)"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  className="bg-[#0071BC] hover:bg-[#2E3192] text-white font-bold px-8 py-3 rounded-xl transition shadow-sm inline-flex items-center gap-2"
                >
                  <span>REGISTER NOW</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      {payModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E2E8F0] space-y-4">
            <h2 className="text-lg font-extrabold text-[#2E3192]">
              Test Pay Checkout
            </h2>
            <p className="text-xs text-slate-600">
              Complete simulated test payment for <strong>{form.fullName}</strong> ({form.technology}).
            </p>
            <div className="p-4 rounded-xl bg-[#EEF6FC] border border-[#0071BC]/30 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Payable Amount</span>
              <span className="text-xl font-extrabold text-[#2E3192]">₹{payableAmount}</span>
            </div>
            {payError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {payError}
              </div>
            )}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={paying}
                onClick={() => setPayModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={paying}
                onClick={handleConfirmTestPay}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                {paying ? "Processing..." : `Pay ₹${payableAmount} (Test Mode)`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
