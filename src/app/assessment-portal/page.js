"use client";

import React, { useRef, useState } from "react";
import { toPng } from "html-to-image";
import CertificateTemplate, { CERTIFICATE_THEME_PRESETS, ScaledCertificatePreview } from "@/components/certificates/CertificateTemplate";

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
  const [quizLoading, setQuizLoading] = useState(false);
  const [assessmentData, setAssessmentData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [quizResult, setQuizResult] = useState(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [selectedThemeId, setSelectedThemeId] = useState(CERTIFICATE_THEME_PRESETS[0].id);
  const [proctorFlags, setProctorFlags] = useState([]);
  const [restartCount, setRestartCount] = useState(0);
  const [tabWarnings, setTabWarnings] = useState(0);
  const [screenshotWarnings, setScreenshotWarnings] = useState(0);
  const [proctorAlert, setProctorAlert] = useState(null);
  const certExportRef = useRef(null);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const codeParam = params.get("code");
      if (codeParam) {
        setForm((prev) => ({ ...prev, assessmentCode: codeParam.toUpperCase() }));
      }
    }
  }, []);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setQuizLoading(true);
    try {
      const res = await fetch(`${API_BASE}/public/assessments/${encodeURIComponent(form.assessmentCode.trim())}`);
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setErrors((prev) => ({ ...prev, assessmentCode: data?.message || "Invalid or disabled assessment code." }));
        return;
      }
      setAssessmentData(data.assessment);
      setCurrentQuestionIdx(0);
      setAnswers({});
      setProctorFlags([]);
      setRestartCount(0);
      setTabWarnings(0);
      setScreenshotWarnings(0);
      setProctorAlert(null);
      setStarted(true);
    } catch {
      setErrors((prev) => ({ ...prev, assessmentCode: "Unable to connect to assessment server." }));
    } finally {
      setQuizLoading(false);
    }
  };

  React.useEffect(() => {
    const isQuizActive = started && !quizResult && (assessmentData?.questions?.length || 0) > 0;
    if (!isQuizActive) return;

    let lastViolationAt = 0;
    const triggerRestart = (type, reason, title, message) => {
      const now = Date.now();
      if (now - lastViolationAt < 1200) return;
      lastViolationAt = now;
      setCurrentQuestionIdx(0);
      setAnswers({});
      setRestartCount((prev) => prev + 1);
      setProctorFlags((prev) => [...prev, { type, reason, timestamp: new Date().toISOString() }]);
      setProctorAlert({ type: "restart", title, message });
    };

    const handleTabViolation = (type, reason) => {
      const now = Date.now();
      if (now - lastViolationAt < 1200) return;
      lastViolationAt = now;
      setTabWarnings((prev) => {
        const nextCount = prev + 1;
        if (nextCount <= 2) {
          setProctorFlags((flags) => [
            ...flags,
            { type: `${type}_WARNING`, reason: `${reason} (Warning #${nextCount} of 2)`, timestamp: new Date().toISOString() },
          ]);
          setProctorAlert({
            type: "warning",
            title: `Warning ${nextCount} of 2: Browser / Tab Switch Detected!`,
            message:
              nextCount === 1
                ? "Switching tabs or browsers is not allowed during the assessment. You have 1 more warning left before your assessment restarts."
                : "Final Warning! If you switch tabs or browsers one more time, your assessment will be restarted from Question 1.",
          });
        } else {
          triggerRestart(
            `${type}_RESTART`,
            `${reason} — 3rd violation (assessment restarted)`,
            "Assessment Restarted — Tab Switch Violation!",
            "You switched away from the assessment 3 times. Your assessment has been restarted from Question 1 and this activity has been recorded."
          );
        }
        return nextCount;
      });
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleTabViolation("TAB_SWITCH", "Switched browser/tab during assessment");
      }
    };

    const handleWindowBlur = () => {
      handleTabViolation("WINDOW_BLUR", "Left assessment window during exam");
    };

    const handleKeyDown = (e) => {
      const key = String(e.key || "").toUpperCase();
      const isScreenshotKey =
        key === "PRINTSCREEN" ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ["S", "3", "4", "5"].includes(key));
      if (!isScreenshotKey) return;
      e.preventDefault();

      setScreenshotWarnings((prev) => {
        const nextCount = prev + 1;
        if (nextCount === 1) {
          setProctorFlags((flags) => [
            ...flags,
            { type: "SCREENSHOT_WARNING", reason: "Screenshot attempt #1 (caution issued)", timestamp: new Date().toISOString() },
          ]);
          setProctorAlert({
            type: "warning",
            title: "Caution: Screenshot Prohibited!",
            message: "Taking screenshots during the assessment is strictly prohibited. This is your 1st and final warning — if you try again, your assessment will be restarted.",
          });
        } else {
          triggerRestart(
            "SCREENSHOT_RESTART",
            `Screenshot attempt #${nextCount} (assessment restarted)`,
            "Assessment Restarted — Screenshot Violation!",
            "You attempted to take a screenshot again after receiving a warning. Your assessment has been restarted from Question 1 and recorded."
          );
        }
        return nextCount;
      });
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [started, quizResult, assessmentData]);

  const handleSubmitQuiz = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (submittingQuiz) return;
    setSubmittingQuiz(true);
    try {
      const res = await fetch(`${API_BASE}/public/assessments/${encodeURIComponent(form.assessmentCode.trim())}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.mobile,
          email: form.email,
          college: form.college,
          currentYear: form.currentYear,
          course: form.course,
          answers,
          proctorFlags,
          restartCount,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setQuizResult(data.result);
      } else {
        alert(data?.message || "Failed to submit assessment.");
      }
    } catch {
      alert("Network error submitting assessment.");
    } finally {
      setSubmittingQuiz(false);
    }
  };

  if (started && quizResult) {
    const reviewList = Array.isArray(quizResult.review) ? quizResult.review : [];
    const correctCount = quizResult.correctCount ?? reviewList.filter((r) => r.isCorrect).length;
    const wrongCount = quizResult.wrongCount ?? reviewList.filter((r) => !r.isCorrect && r.selectedOption).length;
    const unansweredCount = quizResult.unansweredCount ?? reviewList.filter((r) => !r.selectedOption).length;
    const pct = Number(quizResult.percentage || 0);
    const gradeInfo =
      pct >= 90
        ? { grade: "A+", label: "Outstanding" }
        : pct >= 80
          ? { grade: "A", label: "Excellent" }
          : pct >= 70
            ? { grade: "B+", label: "Very Good" }
            : pct >= 60
              ? { grade: "B", label: "Good" }
              : pct >= 50
                ? { grade: "C", label: "Satisfactory" }
                : { grade: "P", label: "Participation" };
    const shortCode = String(quizResult.attemptId || "")
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(-5)
      .toUpperCase()
      .padStart(5, "0");
    const collegeText = form.college ? ` from ${form.college}` : "";
    const courseText = form.course ? ` (${form.course})` : "";
    const certData = {
      studentName: form.name,
      courseName: assessmentData?.title || "Assessment",
      certificateType: quizResult.passed ? "TRAINING_COMPLETION" : "ASSESSMENT_PARTICIPATION",
      issueDate: new Date().toISOString(),
      certificateId: `BLA${shortCode}`,
      college: form.college || "",
      mainWording: `${collegeText ? `of ${form.college}${courseText}, ` : ""}for their commendable dedication, enthusiasm, and impressive performance in ${quizResult.passed ? "successfully completing" : "participating in"} the ${assessmentData?.title || "Assessment"} Assessment conducted by Barrownz Learning Academy.`,
    };

    const handleDownloadCertificateImage = async () => {
      if (!certExportRef.current) return;
      try {
        const dataUrl = await toPng(certExportRef.current, {
          cacheBust: true,
          pixelRatio: 2,
        });
        const link = document.createElement("a");
        const safeName = String(form.name || "student").trim().replace(/\s+/g, "-").toLowerCase();
        link.download = `BLA-Certificate-${safeName}.png`;
        link.href = dataUrl;
        link.click();
      } catch {
        alert("Unable to generate certificate image. Please try again.");
      }
    };

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#eef4fb] to-[#f8fafc] px-4 py-10 print:bg-white print:p-0">
        <div className="max-w-3xl mx-auto space-y-6 print:max-w-none print:space-y-0">
          <div className="bg-white rounded-3xl shadow-md border border-slate-200/80 p-6 sm:p-10 text-center space-y-6 print:hidden">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto text-3xl font-bold shadow-sm ${quizResult.passed ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-blue-50 text-[#0071BC] border border-blue-200"}`}>
              ✓
            </div>
            <div>
              <span className="inline-block rounded-full bg-[#2E3192]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2E3192] mb-2">
                Assessment Result
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {quizResult.passed ? "Congratulations! Assessment Passed" : "Assessment Completed!"}
              </h1>
              <p className="text-slate-600 mt-1 text-sm">
                Well done, <span className="font-semibold text-slate-900">{form.name}</span>! Here is your performance summary for{" "}
                <span className="font-semibold text-[#2E3192]">{assessmentData?.title}</span>.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <span className="text-[11px] uppercase font-semibold text-slate-400 block">Score</span>
                <span className="text-xl font-extrabold text-[#2E3192]">{quizResult.score} / {quizResult.totalMarks}</span>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <span className="text-[11px] uppercase font-semibold text-slate-400 block">Grade</span>
                <span className="text-xl font-extrabold text-emerald-700">{gradeInfo.grade}</span>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <span className="text-[11px] uppercase font-semibold text-slate-400 block">Rank</span>
                <span className="text-xl font-extrabold text-amber-600">#{quizResult.rank} of {quizResult.totalParticipants}</span>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <span className="text-[11px] uppercase font-semibold text-slate-400 block">Status</span>
                <span className={`text-sm font-extrabold ${quizResult.passed ? "text-emerald-600" : "text-[#0071BC]"}`}>
                  {quizResult.passed ? "PASSED" : "COMPLETED"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                <span className="text-[11px] uppercase font-bold text-emerald-700 block">Correct</span>
                <span className="text-2xl font-extrabold text-emerald-700">{correctCount}</span>
              </div>
              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5">
                <span className="text-[11px] uppercase font-bold text-rose-700 block">Wrong</span>
                <span className="text-2xl font-extrabold text-rose-700">{wrongCount}</span>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-100/70 p-3.5">
                <span className="text-[11px] uppercase font-bold text-slate-600 block">Skipped</span>
                <span className="text-2xl font-extrabold text-slate-700">{unansweredCount}</span>
              </div>
            </div>
          </div>

          {/* Official HR/BLA Certificate Preview & PNG Download */}
          <div className="bg-white rounded-3xl shadow-md border border-slate-200/80 p-4 sm:p-6 space-y-4">
            <ScaledCertificatePreview
              data={certData}
              theme={(CERTIFICATE_THEME_PRESETS.find((p) => p.id === (assessmentData?.certificateTheme || selectedThemeId)) || CERTIFICATE_THEME_PRESETS[0]).theme}
            />
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={handleDownloadCertificateImage}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2E3192] px-6 py-3 text-xs font-bold text-white hover:bg-[#0071BC] transition shadow-sm cursor-pointer"
              >
                Download Certificate (Image)
              </button>
            </div>
          </div>

          {/* Off-screen canonical 1123x794 certificate for crisp PNG export */}
          <div className="fixed -left-[9999px] top-0 pointer-events-none" aria-hidden="true">
            <div ref={certExportRef}>
              <CertificateTemplate
                data={certData}
                theme={(CERTIFICATE_THEME_PRESETS.find((p) => p.id === (assessmentData?.certificateTheme || selectedThemeId)) || CERTIFICATE_THEME_PRESETS[0]).theme}
              />
            </div>
          </div>

          {reviewList.length > 0 && (
            <div className="bg-white rounded-3xl shadow-md border border-slate-200/80 p-6 sm:p-8 space-y-5 print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Question Paper & Answer Review</h2>
                  <p className="text-xs text-slate-500">Review your selected answers against the correct answers.</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  {reviewList.length} Questions
                </span>
              </div>

              <div className="space-y-4">
                {reviewList.map((item, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
                      item.isCorrect
                        ? "border-emerald-200 bg-emerald-50/30"
                        : item.selectedOption
                          ? "border-rose-200 bg-rose-50/30"
                          : "border-slate-200 bg-slate-50/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-bold text-slate-900">
                        Q{idx + 1}. {item.questionText}
                      </p>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.isCorrect
                            ? "bg-emerald-100 text-emerald-700"
                            : item.selectedOption
                              ? "bg-rose-100 text-rose-700"
                              : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {item.isCorrect ? `✓ +${item.earnedMarks}m` : item.selectedOption ? "✗ Wrong" : "Skipped"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(item.options || []).map((opt, oIdx) => {
                        const key = opt.optionKey || ["A", "B", "C", "D"][oIdx];
                        const isCorrectOpt = key === item.correctOption;
                        const isSelectedOpt = key === item.selectedOption;
                        let style = "border-slate-200 bg-white text-slate-700";
                        if (isCorrectOpt) {
                          style = "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold";
                        } else if (isSelectedOpt && !isCorrectOpt) {
                          style = "border-rose-400 bg-rose-50 text-rose-900 font-semibold";
                        }
                        return (
                          <div key={oIdx} className={`rounded-xl border px-3 py-2 text-xs flex items-center justify-between gap-2 ${style}`}>
                            <span>
                              <strong className="mr-1.5">{key}.</strong>
                              {opt.optionText}
                            </span>
                            {isCorrectOpt && <span className="text-[10px] font-bold text-emerald-700 shrink-0">Correct</span>}
                            {isSelectedOpt && !isCorrectOpt && <span className="text-[10px] font-bold text-rose-700 shrink-0">Your Answer</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (started && assessmentData) {
    const questions = assessmentData.questions || [];
    const totalQuestions = questions.length;
    const safeIdx = Math.min(Math.max(0, currentQuestionIdx), Math.max(0, totalQuestions - 1));
    const currentQ = questions[safeIdx];
    const isLastQuestion = safeIdx >= totalQuestions - 1;
    const progressPct = totalQuestions > 0 ? Math.round(((safeIdx + 1) / totalQuestions) * 100) : 0;

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#eef4fb] to-[#f8fafc] py-10 px-4">
        <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-md border border-slate-200/80 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-200 pb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold text-[#2E3192]">{assessmentData.title}</h1>
              <p className="text-xs text-slate-500">{form.name} • {form.mobile} • {totalQuestions} Questions</p>
            </div>
            <span className="rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-bold text-teal-700">
              Duration: {assessmentData.durationMinutes} mins
            </span>
          </div>

          {totalQuestions === 0 ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center space-y-2">
              <p className="text-sm font-bold text-amber-900">No questions available in this assessment yet.</p>
              <p className="text-xs text-amber-700">Please contact your administrator to add questions before starting.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmitQuiz} className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>Question {safeIdx + 1} of {totalQuestions}</span>
                  <span>{Object.keys(answers).length} Answered</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#2E3192] to-[#0071BC] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {currentQ && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-base font-bold text-slate-900 leading-relaxed">
                      Q{safeIdx + 1}. {currentQ.questionText}
                    </p>
                    <span className="shrink-0 rounded-lg bg-[#2E3192]/10 px-2.5 py-1 text-xs font-bold text-[#2E3192]">
                      {currentQ.marks || 1}m
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {(currentQ.options || []).map((opt, oIdx) => {
                      const optKey = typeof opt === "object" && opt?.optionKey ? opt.optionKey : ["A", "B", "C", "D"][oIdx];
                      const optVal = typeof opt === "string" ? opt : opt?.optionText || opt?.text || opt?.label || `Option ${optKey}`;
                      const selected = String(answers[safeIdx] ?? "") === String(optKey) || String(answers[safeIdx] ?? "") === String(oIdx);
                      return (
                        <label
                          key={oIdx}
                          className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm cursor-pointer transition ${
                            selected
                              ? "border-[#0071BC] bg-blue-50/80 font-semibold text-[#2E3192] shadow-xs"
                              : "border-slate-200 bg-white hover:bg-slate-50 text-slate-800"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q-${safeIdx}`}
                            checked={selected}
                            onChange={() => setAnswers((prev) => ({ ...prev, [safeIdx]: optKey }))}
                            className="accent-[#0071BC] w-4 h-4"
                          />
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-slate-100 text-xs font-bold text-slate-700 shrink-0">
                            {optKey}
                          </span>
                          <span>{optVal}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentQuestionIdx((prev) => Math.max(0, prev - 1))}
                  disabled={safeIdx === 0}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  ← Previous
                </button>

                {!isLastQuestion ? (
                  <button
                    key="next-btn"
                    type="button"
                    onClick={() => setCurrentQuestionIdx((prev) => Math.min(totalQuestions - 1, prev + 1))}
                    className="rounded-xl bg-[#0071BC] hover:bg-[#005a96] text-white font-bold px-6 py-3 text-sm transition cursor-pointer"
                  >
                    Next Question →
                  </button>
                ) : (
                  <button
                    key="submit-btn"
                    type="button"
                    onClick={handleSubmitQuiz}
                    disabled={submittingQuiz}
                    className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-7 py-3 text-sm transition disabled:opacity-50 cursor-pointer"
                  >
                    {submittingQuiz ? "Submitting..." : "Submit Assessment ✓"}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        {proctorAlert && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 text-center space-y-4">
              <div className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center text-xl font-bold ${proctorAlert.type === "warning" ? "bg-amber-100 text-amber-700" : "bg-rose-100 text-rose-700"}`}>
                !
              </div>
              <h3 className={`text-lg font-extrabold ${proctorAlert.type === "warning" ? "text-amber-800" : "text-rose-700"}`}>
                {proctorAlert.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{proctorAlert.message}</p>
              <button
                type="button"
                onClick={() => setProctorAlert(null)}
                className="w-full rounded-xl bg-[#2E3192] hover:bg-[#0071BC] text-white font-bold py-2.5 text-xs transition cursor-pointer"
              >
                {proctorAlert.type === "warning" ? "I Understand, Continue" : "Restart from Question 1"}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (false) {
    return (
      <div className="min-h-screen bg-[#f4f8f9] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-sm border border-slate-200 p-8 sm:p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mx-auto mb-5 text-2xl font-bold">
            ✓
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Assessment Details Submitted
          </h1>
          <p className="text-slate-600 mt-2">
            Welcome, <span className="font-semibold text-slate-900">{form.name}</span>! Your details and assessment code{" "}
            <span className="font-mono font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
              {form.assessmentCode.toUpperCase()}
            </span>{" "}
            have been recorded.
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
            className="mt-7 inline-flex items-center justify-center gap-2 bg-[#0071BC] hover:bg-[#2E3192] text-white font-semibold px-6 py-3 rounded-lg transition-colors cursor-pointer"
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
            <span className="h-[2px] w-10 bg-[#0071BC]" />
            <p className="text-sm sm:text-base font-medium text-[#0071BC]">
              Welcome! Let&apos;s get you started
            </p>
            <span className="h-[2px] w-10 bg-[#0071BC]" />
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
                className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0071BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071BC]/15"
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
                className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0071BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071BC]/15"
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
              className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0071BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071BC]/15"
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
              className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-800 focus:border-[#0071BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071BC]/15"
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
                className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-800 focus:border-[#0071BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071BC]/15"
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
                className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-800 focus:border-[#0071BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071BC]/15"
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
              className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3.5 text-center text-sm font-semibold tracking-[0.25em] text-slate-800 placeholder:text-slate-400 placeholder:tracking-[0.25em] focus:border-[#0071BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071BC]/15"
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
              className="w-full rounded-xl bg-[#0071BC] hover:bg-[#2E3192] text-white font-bold text-sm sm:text-base py-3.5 px-6 flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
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
