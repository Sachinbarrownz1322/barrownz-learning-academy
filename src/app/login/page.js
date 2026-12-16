"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Lock, Mail, LogIn, ShieldCheck, AlertCircle, ArrowRight, GraduationCap, CheckCircle2 } from "lucide-react";
import { apiRequest, PANELS_BASE_URL } from "@/lib/api";
import BrandLoader from "@/components/BrandLoader";
import { motion, AnimatePresence } from "framer-motion";
import { modalTransition } from "@/components/motion/variants";

function LoginContent() {
  const searchParams = useSearchParams();
  const requestedMode = searchParams.get("mode");
  const mode = requestedMode === "student" ? "student" : "portal";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successPopup, setSuccessPopup] = useState(null);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: send OTP, 2: verify OTP & reset
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotBusy, setForgotBusy] = useState(false);
  const [forgotMsg, setForgotMsg] = useState("");
  const [forgotErr, setForgotErr] = useState("");

  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    if (forgotBusy) return;
    setForgotErr("");
    setForgotMsg("");
    setForgotBusy(true);
    try {
      const res = await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: forgotEmail }),
      });
      setForgotMsg(res.message || "OTP sent to your registered email.");
      setForgotStep(2);
    } catch (err) {
      setForgotErr(err.message || "Failed to send reset OTP.");
    } finally {
      setForgotBusy(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (forgotBusy) return;
    setForgotErr("");
    setForgotMsg("");
    setForgotBusy(true);
    try {
      const res = await apiRequest("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          email: forgotEmail,
          otp: forgotOtp,
          newPassword: forgotNewPassword,
        }),
      });
      setForgotMsg(res.message || "Password reset successful. You can now sign in.");
      setTimeout(() => {
        setForgotOpen(false);
        setForgotStep(1);
        setForgotOtp("");
        setForgotNewPassword("");
        setForgotMsg("");
      }, 1500);
    } catch (err) {
      setForgotErr(err.message || "Invalid or expired OTP.");
    } finally {
      setForgotBusy(false);
    }
  };

  useEffect(() => {
    setError("");
    try {
      if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("logged_out") === "1") {
        localStorage.removeItem("bla_active_session");
        return;
      }
      const raw = localStorage.getItem("bla_active_session");
      if (!raw) return;
      const session = JSON.parse(raw);
      const ONE_HOUR = 60 * 60 * 1000;
      if (!session?.loginAt || Date.now() - session.loginAt >= ONE_HOUR) {
        localStorage.removeItem("bla_active_session");
        return;
      }
      const role = session.role;
      const isStaffRole = ["SUPER_ADMIN", "ADMIN", "HR", "TRAINER"].includes(role);
      if (mode === "portal" && isStaffRole) {
        const target =
          role === "SUPER_ADMIN" || role === "ADMIN"
            ? `${PANELS_BASE_URL}/admin`
            : role === "HR"
            ? `${PANELS_BASE_URL}/hr`
            : `${PANELS_BASE_URL}/trainer`;
        window.location.href = target;
      } else if (mode === "student" && role === "STUDENT") {
        window.location.href = `${PANELS_BASE_URL}/student`;
      }
    } catch {
      // ignore storage errors
    }
  }, [mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, loginPortal: isPortal ? "STAFF" : "STUDENT" }),
      });

      const role = res?.user?.roleName;
      try {
        localStorage.setItem("bla_active_session", JSON.stringify({ role, loginAt: Date.now() }));
      } catch {
        // ignore storage errors
      }
      const targetUrl =
        role === "SUPER_ADMIN" || role === "ADMIN"
          ? `${PANELS_BASE_URL}/admin`
          : role === "HR"
          ? `${PANELS_BASE_URL}/hr`
          : role === "TRAINER"
          ? `${PANELS_BASE_URL}/trainer`
          : `${PANELS_BASE_URL}/student`;

      setSuccessPopup({
        name: res?.user?.name || "User",
        role,
      });

      setTimeout(() => {
        const hashToken = res?.token ? `#token=${encodeURIComponent(res.token)}` : "";
        window.location.href = `${targetUrl}${hashToken}`;
      }, 1100);
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const isPortal = mode === "portal";

  return (
    <div className="min-h-[80vh] bg-[#F4F7FC] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E2E8F0] shadow-md p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#EEF6FC] text-[#2E3192] flex items-center justify-center mx-auto border border-[#E2E8F0]">
            {isPortal ? <ShieldCheck className="w-6 h-6" /> : <GraduationCap className="w-6 h-6 text-[#0071BC]" />}
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#2E3192]">
            {isPortal ? "BLA Login" : "Student Login"}
          </h1>
          <p className="text-xs text-[#64748B]">
            {isPortal
              ? "Authorized faculty and administrative staff sign in"
              : "Sign in to access your Student Dashboard, Assessments & Certificates"}
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-bold text-[#20243A] mb-1.5">
              Registered Email *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isPortal ? "staff@barrownzlearning.com" : "student@example.com"}
                className="w-full text-xs sm:text-sm pl-10 pr-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-bold text-[#20243A] mb-1.5">
              Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs sm:text-sm pl-10 pr-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] focus:bg-white focus:outline-none focus:border-[#0071BC]"
              />
            </div>
          </div>

          <div className={!isPortal ? "flex flex-col sm:flex-row gap-3" : ""}>
            <button
              type="submit"
              disabled={loading}
              className={`w-full disabled:opacity-60 text-white text-xs sm:text-sm font-bold py-3.5 px-4 rounded-xl transition shadow-sm flex items-center justify-center gap-2 ${
                isPortal ? "bg-[#2E3192] hover:bg-[#232675]" : "bg-[#0071BC] hover:bg-[#005a96] sm:flex-1"
              }`}
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{loading ? "Signing in..." : isPortal ? "Sign In to BLA Portal" : "Sign In"}</span>
            </button>

            {!isPortal && (
              <Link
                href="/RegisterForEnrollment"
                className="w-full sm:flex-1 bg-[#F4F7FC] hover:bg-[#E2E8F0] text-[#2E3192] border border-[#0071BC]/30 text-xs sm:text-sm font-bold py-3.5 px-4 rounded-xl transition shadow-sm flex items-center justify-center gap-2"
              >
                <span>OTR Registration</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            )}
          </div>

          <div className="text-right">
            <button
              type="button"
              onClick={() => {
                setForgotEmail(email || "");
                setForgotStep(1);
                setForgotErr("");
                setForgotMsg("");
                setForgotOpen(true);
              }}
              className="text-xs font-semibold text-[#0071BC] hover:underline cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>
        </form>

        {/* Registration option ONLY for Students, NEVER for BLA Login (Admin/Trainer) */}
        {!isPortal && (
          <div className="pt-4 border-t border-[#E2E8F0] text-center text-xs text-[#64748B] space-y-2">
            <p>
              New student at Barrownz Learning Academy?{" "}
              <Link href="/RegisterForEnrollment" className="text-[#0071BC] font-bold hover:underline inline-flex items-center gap-1">
                <span>Complete OTR Registration</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </p>
            <div className="flex items-center justify-center gap-3 pt-1">
              <Link href="/Home/VerifyStudent" className="text-[11px] font-bold text-[#2E3192] hover:underline">
                Verify Student
              </Link>
              <span>•</span>
              <Link href="/Home/VerifyCertificate" className="text-[11px] font-bold text-emerald-700 hover:underline">
                Verify Certificate
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Forgot Password Email OTP Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E2E8F0] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#2E3192]">
                Reset Password via Email OTP
              </h2>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {forgotErr && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {forgotErr}
              </div>
            )}
            {forgotMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">
                {forgotMsg}
              </div>
            )}

            {forgotStep === 1 ? (
              <form onSubmit={handleSendResetOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#20243A] mb-1">
                    Registered Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={forgotBusy}
                  className="w-full py-2.5 rounded-xl bg-[#2E3192] hover:bg-[#232675] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                >
                  {forgotBusy ? "Sending OTP..." : "Send OTP to Registered Email"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#20243A] mb-1">
                    6-Digit Email OTP *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-xs font-mono tracking-widest"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#20243A] mb-1">
                    New Password (min 8 characters) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={forgotNewPassword}
                    onChange={(e) => setForgotNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-xs"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={forgotBusy}
                    className="flex-1 py-2.5 rounded-xl bg-[#0071BC] hover:bg-[#005a96] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                  >
                    {forgotBusy ? "Resetting..." : "Verify OTP & Reset Password"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Premium Login Success Popup */}
      <AnimatePresence>
        {successPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              variants={modalTransition}
              initial="initial"
              animate="animate"
              exit="exit"
              className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-[#E2E8F0] text-center"
            >
              <div className="bg-gradient-to-r from-[#2E3192] to-[#0071BC] px-6 py-5 text-white">
                <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center mx-auto mb-2 border border-white/25">
                  <CheckCircle2 className="w-8 h-8 text-emerald-300" />
                </div>
                <h2 className="text-lg font-extrabold tracking-wide">Login Successful!</h2>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider">
                  {successPopup.role === "SUPER_ADMIN" ? "Super Admin" : successPopup.role}
                </span>
              </div>
              <div className="p-6 space-y-3">
                <p className="text-xs sm:text-sm text-[#20243A]">
                  Welcome back, <strong className="text-[#2E3192]">{successPopup.name}</strong>!
                </p>
                <p className="text-[11px] text-[#64748B]">Redirecting you to your workspace...</p>
                <div className="pt-1 flex justify-center">
                  <BrandLoader size="sm" label="" />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] bg-[#F4F7FC] flex items-center justify-center px-4 py-12">
          <BrandLoader size="md" label="Loading..." />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
