"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  UserPlus,
  PhoneCall,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  MapPin,
  Mail,
  Laptop,
  Calendar,
  Award,
  ExternalLink,
  BookOpen,
  AlertCircle
} from "lucide-react";
import { websiteData } from "@/data/siteData";
import { apiRequest, PANELS_BASE_URL } from "@/lib/api";

export default function RegisterForEnrollmentPage() {
  const [submittedData, setSubmittedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [otpNotice, setOtpNotice] = useState("");
  const [trainingMode, setTrainingMode] = useState("Classroom (Lucknow)");

  // Email & Mobile OTP states
  const [emailOtp, setEmailOtp] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailCooldown, setEmailCooldown] = useState(0);
  const [emailBusy, setEmailBusy] = useState(false);
  const [resendingConf, setResendingConf] = useState(false);

  // In-page OTR payment modal states
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [paymentType, setPaymentType] = useState("OTR Registration Fee (₹500)");
  const [payBusy, setPayBusy] = useState(false);
  const [payError, setPayError] = useState("");
  const [paySuccess, setPaySuccess] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    fatherName: "",
    dob: "",
    gender: "Male",
    phone: "",
    email: "",
    college: "",
    degree: "",
    passingYear: "2026",
    stream: "",
    city: "",
    state: "Uttar Pradesh",
    pincode: "",
    password: "",
  });

  React.useEffect(() => {
    if (emailCooldown <= 0) return;
    const t = setTimeout(() => setEmailCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [emailCooldown]);

  const handleSendEmailOtp = async () => {
    setError("");
    setOtpNotice("");
    if (!formData.email) {
      setError("Please enter your Email ID first.");
      return;
    }
    setEmailBusy(true);
    try {
      const res = await apiRequest("/otr/send-email-otp", {
        method: "POST",
        body: JSON.stringify({ email: formData.email }),
      });
      setEmailOtpSent(true);
      setEmailCooldown(60);
      setOtpNotice(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setEmailBusy(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    setError("");
    setOtpNotice("");
    if (!/^\d{6}$/.test(emailOtp.trim())) {
      setError("Please enter the 6-digit Email OTP.");
      return;
    }
    setEmailBusy(true);
    try {
      const res = await apiRequest("/otr/verify-email-otp", {
        method: "POST",
        body: JSON.stringify({ email: formData.email, otp: emailOtp.trim() }),
      });
      setEmailVerified(true);
      setOtpNotice(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setEmailBusy(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!submittedData?.otrNumber || !submittedData?.profile?.email) return;
    setResendingConf(true);
    setError("");
    setOtpNotice("");
    try {
      const res = await apiRequest("/otr/resend-confirmation", {
        method: "POST",
        body: JSON.stringify({
          email: submittedData.profile.email,
          otrNumber: submittedData.otrNumber,
        }),
      });
      setSubmittedData((prev) => ({
        ...prev,
        confirmationEmailSent: true,
        confirmationEmailError: "",
      }));
      setOtpNotice(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setResendingConf(false);
    }
  };

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (typeof window !== "undefined" && window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleInPagePayment = async () => {
    if (payBusy || !submittedData) return;
    setPayBusy(true);
    setPayError("");
    setPaySuccess("");
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setPayError("Unable to load Razorpay Checkout. Please check your connection and retry.");
        setPayBusy(false);
        return;
      }
      const orderRes = await apiRequest("/fees/registration/razorpay/order", {
        method: "POST",
        body: JSON.stringify({
          otrNumber: submittedData.otrNumber,
          paymentType,
        }),
      });
      const rzp = new window.Razorpay({
        key: orderRes.keyId,
        amount: orderRes.amount,
        currency: orderRes.currency || "INR",
        name: "Barrownz Learning Academy",
        description: `${paymentType} — ${submittedData.otrNumber}`,
        order_id: orderRes.orderId,
        prefill: {
          name: submittedData.profile?.fullName || formData.fullName || "",
          email: submittedData.profile?.email || formData.email || "",
          contact: submittedData.profile?.phone || formData.phone || "",
        },
        handler: async (response) => {
          try {
            await apiRequest("/fees/registration/razorpay/verify", {
              method: "POST",
              body: JSON.stringify({
                otrNumber: submittedData.otrNumber,
                paymentType,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            setPaySuccess(`${paymentType} verified and recorded successfully.`);
          } catch (verifyErr) {
            setPayError(verifyErr?.message || "Payment verification failed.");
          } finally {
            setPayBusy(false);
          }
        },
        modal: {
          ondismiss: () => setPayBusy(false),
        },
      });
      rzp.on("payment.failed", (resp) => {
        setPayError(resp?.error?.description || "Payment failed at gateway.");
        setPayBusy(false);
      });
      rzp.open();
    } catch (err) {
      setPayError(err?.message || "Unable to initiate payment.");
      setPayBusy(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!emailVerified) {
      setError("Please verify your Email ID via OTP before submitting.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const payload = {
        fullName: formData.fullName,
        fatherName: formData.fatherName,
        dob: formData.dob,
        gender: formData.gender,
        email: formData.email,
        phone: formData.phone,
        address: {
          city: formData.city,
          district: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        education: {
          highestQualification: formData.degree,
          collegeUniversity: formData.college,
          passingYear: Number(formData.passingYear) || 2026,
        },
        trainingTrack: formData.stream,
        preferredBatchMode:
          trainingMode === "Hybrid / Live Online" ? "Online Live" : "Classroom (Lucknow)",
        password: formData.password,
      };

      const res = await apiRequest("/otr/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSubmittedData(res);
    } catch (err) {
      setError(err.message || "Unable to complete OTR registration. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-[#F4F7FC] text-[#20243A] py-8 sm:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Clean OTR Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#64748B] mb-2">
              <Link href="/" className="hover:text-[#0071BC] transition">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/login?mode=student" className="hover:text-[#0071BC] transition">Student Login</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#2E3192] font-bold">OTR Registration</span>
            </nav>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2E3192] tracking-tight">
              One-Time Registration (OTR)
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">
              Create your permanent Student OTR ID to access your Student Portal, assessments &amp; certificates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 self-start sm:self-center">
            <Link href="/Home/VerifyStudent" className="text-xs font-bold text-[#2E3192] hover:underline whitespace-nowrap">
              Verify Student
            </Link>
            <Link href="/Home/VerifyCertificate" className="text-xs font-bold text-emerald-700 hover:underline whitespace-nowrap">
              Verify Certificate
            </Link>
            <Link
              href="/login?mode=student"
              className="text-xs font-bold text-[#0071BC] hover:underline whitespace-nowrap"
            >
              Already have an OTR? Sign In
            </Link>
          </div>
        </div>

        {/* Centered OTR Form Card */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-md p-6 sm:p-8 lg:p-10">
                {submittedData ? (
                  <div className="text-center py-6 space-y-5">
                    <div className="w-16 h-16 bg-[#EEF6FC] text-emerald-600 rounded-2xl flex items-center justify-center mx-auto border border-[#E2E8F0]">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div>
                      <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-2">
                        OTR Registration Successful
                      </span>
                      <h2 className="font-display text-2xl font-extrabold text-[#2E3192]">
                        Your Permanent OTR Number
                      </h2>
                      <div className="mt-3 inline-block px-5 py-2.5 rounded-xl bg-[#EEF6FC] border border-[#0071BC]/30 font-mono text-xl font-black text-[#2E3192] tracking-wider">
                        {submittedData.otrNumber}
                      </div>
                      <p className="text-xs sm:text-sm text-[#64748B] max-w-lg mx-auto mt-3 leading-relaxed">
                        Save this permanent OTR ID. Your Student Portal account has been created and you are now signed in.
                      </p>
                    </div>

                    {/* Registered Summary Box */}
                    <div className="max-w-md mx-auto text-left bg-[#F4F7FC] border border-[#E2E8F0] rounded-xl p-4 text-xs space-y-1.5">
                      <div><strong className="text-[#2E3192]">OTR ID:</strong> <span className="font-mono font-bold">{submittedData.otrNumber}</span></div>
                      <div><strong className="text-[#2E3192]">Applicant:</strong> {submittedData.profile?.fullName}</div>
                      <div><strong className="text-[#2E3192]">Email Verification:</strong> <span className="text-emerald-700 font-bold">Verified</span></div>
                      <div><strong className="text-[#2E3192]">Mobile Verification:</strong> <span className="text-amber-700 font-bold">{submittedData.profile?.mobileVerificationStatus || (submittedData.profile?.mobileVerified ? "Verified" : "Pending")}</span></div>
                      <div><strong className="text-[#2E3192]">Training Mode:</strong> {submittedData.profile?.preferredBatchMode}</div>
                      <div><strong className="text-[#2E3192]">Selected Program:</strong> {submittedData.profile?.trainingTrack}</div>
                      <div><strong className="text-[#2E3192]">Status:</strong> {submittedData.profile?.status}</div>
                    </div>

                    {submittedData.confirmationEmailSent ? (
                      <div className="max-w-md mx-auto space-y-1.5">
                        <p className="text-xs text-emerald-700 font-semibold">
                          Confirmation email sent to {submittedData.profile?.email}.
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          Not in Inbox? Please check your Spam/Junk folder or{" "}
                          <button
                            type="button"
                            disabled={resendingConf}
                            onClick={handleResendConfirmation}
                            className="text-[#0071BC] font-bold underline hover:text-[#2E3192]"
                          >
                            {resendingConf ? "Resending..." : "Resend Confirmation Email"}
                          </button>
                          .
                        </p>
                      </div>
                    ) : (
                      <div className="max-w-md mx-auto p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-2">
                        <p>{submittedData.confirmationEmailError || "Confirmation email could not be sent right now."}</p>
                        <button
                          type="button"
                          disabled={resendingConf}
                          onClick={handleResendConfirmation}
                          className="px-3 py-1.5 rounded-lg bg-[#2E3192] text-white font-bold text-[11px] hover:bg-[#0071BC]"
                        >
                          {resendingConf ? "Sending..." : "Resend Confirmation Email"}
                        </button>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <a
                        href={`${PANELS_BASE_URL}/student`}
                        className="bg-[#0071BC] hover:bg-[#005a96] text-white text-xs font-bold px-6 py-3 rounded-xl transition inline-flex items-center gap-2 shadow-sm"
                      >
                        <span>Open Student Panel</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setPayError("");
                          setPaySuccess("");
                          setPayModalOpen(true);
                        }}
                        className="bg-[#2E3192] hover:bg-[#20243A] text-white text-xs font-bold px-5 py-3 rounded-xl transition inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>PayUs Fee Portal</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="pb-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-xl font-extrabold text-[#2E3192]">Student Admission Application</h2>
                        <p className="text-xs text-[#64748B] mt-1">
                          Fill in your personal and academic details to reserve your seat.
                        </p>
                      </div>
                      <Link
                        href="/Home/TrainingSyllabus"
                        className="text-xs font-bold text-[#0071BC] hover:underline inline-flex items-center gap-1 shrink-0"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>View Syllabus PDFs</span>
                      </Link>
                    </div>

                    {/* Preferred Training Mode Dropdown */}
                    <div>
                      <label htmlFor="otr-training-mode" className="block text-xs font-bold text-[#20243A] mb-1.5">
                        Preferred Training Mode *
                      </label>
                      <select
                        id="otr-training-mode"
                        required
                        value={trainingMode}
                        onChange={(e) => setTrainingMode(e.target.value)}
                        className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC]"
                      >
                        <option value="Classroom (Lucknow)">Classroom (Lucknow)</option>
                        <option value="Hybrid / Live Online">Hybrid / Live Online</option>
                      </select>
                    </div>

                    {error && (
                      <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    {otpNotice && (
                      <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{otpNotice}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#20243A] mb-1.5">Full Legal Name *</label>
                        <input
                          type="text"
                          required
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          placeholder="e.g. Vikas Kumar"
                          className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#20243A] mb-1.5">Father&apos;s Name *</label>
                        <input
                          type="text"
                          required
                          value={formData.fatherName}
                          onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                          placeholder="e.g. Rajesh Kumar"
                          className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#20243A] mb-1.5">Date of Birth *</label>
                        <input
                          type="date"
                          required
                          value={formData.dob}
                          onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                          className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#20243A] mb-1.5">Gender *</label>
                        <select
                          required
                          value={formData.gender}
                          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                          className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold text-[#20243A]">WhatsApp / Mobile *</label>
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                            Verification: Pending
                          </span>
                        </div>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          inputMode="numeric"
                          pattern="[6-9][0-9]{9}"
                          value={formData.phone}
                          onChange={(e) => {
                            const cleaned = e.target.value.replace(/\D/g, "").replace(/^(?:91|0)/, "").slice(0, 10);
                            setFormData({ ...formData, phone: cleaned });
                          }}
                          placeholder="9076760009"
                          className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                        />
                        <p className="text-[10px] text-[#64748B]">
                          10-digit Indian mobile number (SMS verification remains pending).
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold text-[#20243A]">Email ID *</label>
                          {emailVerified && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3 h-3" /> Verified
                            </span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => {
                              setFormData({ ...formData, email: e.target.value });
                              setEmailVerified(false);
                              setEmailOtpSent(false);
                            }}
                            placeholder="vikas@example.com"
                            className="flex-1 text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                          />
                          {!emailVerified && (
                            <button
                              type="button"
                              disabled={emailBusy || emailCooldown > 0}
                              onClick={handleSendEmailOtp}
                              className="px-3 py-2 rounded-xl bg-[#2E3192] hover:bg-[#0071BC] disabled:opacity-50 text-white text-[11px] font-bold shrink-0 transition"
                            >
                              {emailCooldown > 0 ? `${emailCooldown}s` : emailOtpSent ? "Resend" : "Send OTP"}
                            </button>
                          )}
                        </div>
                        {emailOtpSent && !emailVerified && (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              maxLength={6}
                              value={emailOtp}
                              onChange={(e) => setEmailOtp(e.target.value)}
                              placeholder="6-digit Email OTP"
                              className="flex-1 text-xs px-3 py-2 rounded-lg border border-[#0071BC]/40 bg-white font-mono"
                            />
                            <button
                              type="button"
                              disabled={emailBusy}
                              onClick={handleVerifyEmailOtp}
                              className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0"
                            >
                              Verify
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-[#20243A] mb-1.5">College / University *</label>
                        <input
                          type="text"
                          required
                          value={formData.college}
                          onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                          placeholder="e.g. AKTU / Lucknow University"
                          className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#20243A] mb-1.5">Passing Year *</label>
                        <input
                          type="number"
                          required
                          min="1990"
                          max="2035"
                          value={formData.passingYear}
                          onChange={(e) => setFormData({ ...formData, passingYear: e.target.value })}
                          className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#20243A] mb-1.5">Qualification / Degree *</label>
                        <input
                          type="text"
                          required
                          value={formData.degree}
                          onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                          placeholder="e.g. B.Tech (CS) / BCA"
                          className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#20243A] mb-1.5">Select Training Stream *</label>
                        <select
                          required
                          value={formData.stream}
                          onChange={(e) => setFormData({ ...formData, stream: e.target.value })}
                          className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                        >
                          <option value="">-- Choose Program --</option>
                          <option value="MERN Full Stack Web Development">MERN Full Stack Web Development</option>
                          <option value="Java Full Stack & Spring Boot">Java Full Stack &amp; Spring Boot</option>
                          <option value="Python, Django & Machine Learning">Python, Django &amp; Machine Learning</option>
                          <option value="ASP.NET Core & Enterprise C#">ASP.NET Core &amp; Enterprise C#</option>
                          <option value="PHP & Laravel Development">PHP &amp; Laravel Development</option>
                          <option value="Data Analytics (SQL, Power BI, Python)">Data Analytics (SQL, Power BI, Python)</option>
                          <option value="Digital Marketing & SEO">Digital Marketing &amp; SEO</option>
                          <option value="Summer Industrial Internship (6 Weeks)">Summer Industrial Internship (6 Weeks)</option>
                          <option value="Winter Fast-Track Training">Winter Fast-Track Training</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#20243A] mb-1.5">City / District *</label>
                        <input
                          type="text"
                          required
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          placeholder="e.g. Lucknow"
                          className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#20243A] mb-1.5">State *</label>
                        <input
                          type="text"
                          required
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                          className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#20243A] mb-1.5">PIN Code *</label>
                        <input
                          type="text"
                          required
                          pattern="[1-9][0-9]{5}"
                          maxLength={6}
                          value={formData.pincode}
                          onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                          placeholder="226010"
                          className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#20243A] mb-1.5">Create Portal Password (min 8 chars) *</label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="Create a strong password for Student Panel login"
                        className="w-full text-xs sm:text-sm px-3.5 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC] transition"
                      />
                    </div>

                    <div className="pt-2 space-y-2">
                      {!emailVerified && (
                        <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 font-semibold">
                          Verify your Email ID via OTP to enable OTR registration.
                        </p>
                      )}
                      <button
                        type="submit"
                        disabled={loading || !emailVerified}
                        className="w-full bg-[#0071BC] hover:bg-[#005a96] disabled:opacity-60 text-white text-xs sm:text-sm font-bold py-4 rounded-xl transition shadow-md flex items-center justify-center gap-2"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>{loading ? "Generating OTR ID..." : "Complete OTR & Submit Application"}</span>
                      </button>
                    </div>
                  </form>
                )}
        </div>
      </div>

      {/* In-Page Payment Modal (No Page Jump) */}
      {payModalOpen && submittedData && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E2E8F0] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="text-base font-extrabold text-[#2E3192]">Complete Payment</h2>
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="text-xs font-bold text-[#64748B] hover:text-[#20243A] cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Auto-fetched Student Details */}
            <div className="bg-[#F4F7FC] border border-[#E2E8F0] rounded-xl p-3.5 text-xs space-y-1">
              <div><strong className="text-[#2E3192]">OTR ID:</strong> <span className="font-mono font-bold">{submittedData.otrNumber}</span></div>
              <div><strong className="text-[#2E3192]">Name:</strong> {submittedData.profile?.fullName || formData.fullName}</div>
              <div><strong className="text-[#2E3192]">Email:</strong> {submittedData.profile?.email || formData.email}</div>
              <div><strong className="text-[#2E3192]">Mobile:</strong> {submittedData.profile?.phone || formData.phone}</div>
              <div><strong className="text-[#2E3192]">Program:</strong> {submittedData.profile?.trainingTrack || formData.stream}</div>
            </div>

            {/* Only ask Payment Type */}
            <div>
              <label htmlFor="otr-payment-type" className="block text-xs font-bold text-[#20243A] mb-1.5">
                Select Payment Type *
              </label>
              <select
                id="otr-payment-type"
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC]"
              >
                <option value="OTR Registration Fee (₹500)">OTR Registration Fee (₹500)</option>
                <option value="Course / Training Fee">Course / Training Fee</option>
                <option value="Installment Payment">Installment Payment</option>
              </select>
            </div>

            {payError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{payError}</span>
              </div>
            )}

            {paySuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{paySuccess}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-xs font-bold text-[#64748B] hover:bg-[#F4F7FC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={payBusy}
                onClick={handleInPagePayment}
                className="px-5 py-2.5 rounded-xl bg-[#0071BC] hover:bg-[#005a96] disabled:opacity-60 text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                {payBusy ? "Opening Checkout..." : "Proceed to Pay"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
