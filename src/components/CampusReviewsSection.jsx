"use client";

import React, { useEffect, useState } from "react";
import {
  Star,
  MapPin,
  ExternalLink,
  CheckCircle2,
  Send,
  Copy,
  Check,
  ShieldCheck,
  Quote,
  Award,
  AlertCircle,
  Navigation,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { resolveCmsMediaUrl } from "@/lib/cms";

const GOOGLE_MAPS_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d203.61768257810778!2d81.02550063282251!3d26.868257168553914!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399be370a35ae057%3A0xfcdb26b5b1764533!2sBarrownz%20Learning%20Academy!5e1!3m2!1sen!2sin!4v1796129028346!5m2!1sen!2sin";

const GOOGLE_MAPS_PLACE_URL =
  "https://www.google.com/maps/place/Barrownz+Learning+Academy/@26.8682572,81.0255006,19z";

const RATING_LABELS = {
  1: "Needs Improvement",
  2: "Fair Experience",
  3: "Good Training",
  4: "Very Good",
  5: "Excellent! Loved BLA",
};

const COURSE_CHOICES = [
  "MERN Full Stack Development",
  "Python & AI/ML",
  "Java Full Stack Development",
  "ASP.NET Core & C#",
  "PHP & Laravel Development",
  "Data Analytics & Power BI",
  "Digital Marketing & SEO",
  "Summer Training Program",
  "Winter Training Program",
  "Apprenticeship / Industrial Training",
  "Graphic Design & Video Editing",
  "AutoCAD / CAD Engineering",
];

function formatReviewDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function getInitials(name = "") {
  return (
    String(name)
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("") || "BL"
  );
}

export default function CampusReviewsSection({ showMap = true, compact = false }) {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({
    totalReviews: 0,
    averageRating: 0,
    breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [reviewsLoadError, setReviewsLoadError] = useState("");

  // Review submission state
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [form, setForm] = useState({
    studentName: "",
    email: "",
    courseName: "",
    companyOrCollege: "",
    review: "",
    website: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedReviewText, setSubmittedReviewText] = useState("");
  const [copiedToMap, setCopiedToMap] = useState(false);
  const [starFilter, setStarFilter] = useState(0);
  const [showAllReviews, setShowAllReviews] = useState(false);

  const loadApprovedReviews = async () => {
    setLoading(true);
    setReviewsLoadError("");
    try {
      const res = await apiRequest(`/public/reviews${showMap ? "?mapOnly=true" : ""}`);
      const uniqueReviews = Array.isArray(res?.reviews)
        ? [...new Map(res.reviews.filter((review) => review?._id).map((review) => [String(review._id), review])).values()]
        : [];
      setReviews(uniqueReviews);
      if (res?.stats) setStats(res.stats);
    } catch (err) {
      setReviewsLoadError(err?.message || "Could not load student reviews. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApprovedReviews();
  }, [showMap]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError("");
    setSubmitting(true);
    try {
      await apiRequest("/public/reviews", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          rating,
        }),
      });
      setSubmittedReviewText(form.review);
      await loadApprovedReviews();
      setForm({
        studentName: "",
        email: "",
        courseName: "",
        companyOrCollege: "",
        review: "",
        website: "",
      });
      setRating(5);
    } catch (err) {
      setSubmitError(err?.message || "Could not submit your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyAndOpenGoogleMap = async () => {
    if (submittedReviewText && navigator?.clipboard) {
      try {
        await navigator.clipboard.writeText(submittedReviewText);
        setCopiedToMap(true);
        setTimeout(() => setCopiedToMap(false), 3000);
      } catch {
        // ignore clipboard denial
      }
    }
    window.open(GOOGLE_MAPS_PLACE_URL, "_blank", "noopener,noreferrer");
  };

  const filteredReviews =
    starFilter > 0 ? reviews.filter((r) => Math.round(Number(r.rating || 5)) === starFilter) : reviews;

  const displayedReviews = showAllReviews
    ? filteredReviews
    : filteredReviews.slice(0, 8);

  return (
    <section className="py-16 px-4 bg-[#F4F7FC] border-t border-b border-[#E2E8F0]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-14 space-y-12">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[#2E3192] font-bold text-xs uppercase tracking-widest bg-white px-3.5 py-1 rounded-full border border-[#E2E8F0] shadow-xs">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>Campus Location &amp; Student Reviews</span>
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2E3192] mt-2.5">
              {showMap ? "Find Us on Google Maps & Read Student Reviews" : "Verified Student Reviews & Ratings"}
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1 max-w-2xl">
              Every student review submitted here is published directly on the BLA website after basic submission validation.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-2xl border border-[#E2E8F0] shadow-sm shrink-0">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-4 h-4 ${
                    stats.totalReviews > 0 && s <= Math.round(stats.averageRating || 0)
                      ? "text-amber-400 fill-amber-400"
                      : "text-slate-200 fill-slate-200"
                  }`}
                />
              ))}
            </div>
            <div className="border-l border-slate-200 pl-3">
              <p className="text-sm font-extrabold text-[#2E3192] leading-none">
                {stats.totalReviews > 0 ? `${stats.averageRating.toFixed(1)} / 5.0` : "No Ratings Yet"}
              </p>
              <p className="text-[11px] text-[#64748B] mt-0.5">
                {stats.totalReviews} Student {stats.totalReviews === 1 ? "Review" : "Reviews"}
              </p>
            </div>
          </div>
        </div>

        {/* Map + Review Submission Split */}
        {showMap && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* LEFT: Google Map Card (7 Cols) */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] shadow-lg overflow-hidden flex flex-col">
              <div className="px-5 py-4 bg-gradient-to-r from-[#20243A] via-[#2E3192] to-[#0071BC] text-white flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-sky-200" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold leading-tight">Barrownz Learning Academy — Campus Map</h3>
                    <p className="text-[11px] text-blue-100">2/90, Vastu Khand, Gomti Nagar, Lucknow 226010</p>
                  </div>
                </div>
                <a
                  href={GOOGLE_MAPS_PLACE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#2E3192] hover:bg-[#EEF6FC] text-[11px] font-bold transition shadow-sm"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#0071BC]" />
                  <span>Directions</span>
                </a>
              </div>

              <div className="relative flex-1 min-h-[360px] sm:min-h-[420px] bg-slate-100">
                <iframe
                  src={GOOGLE_MAPS_EMBED_URL}
                  title="Barrownz Learning Academy Google Map"
                  className="w-full h-full min-h-[360px] sm:min-h-[420px] border-0"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-[#64748B] font-medium flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#0071BC]" />
                  <span>Open Mon–Sat: 9:00 AM – 7:00 PM</span>
                </span>
                <a
                  href={GOOGLE_MAPS_PLACE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-[#0071BC] hover:text-[#2E3192] transition"
                >
                  <span>Rate Barrownz on Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* RIGHT: Write a Student Review Form (5 Cols) */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-lg p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0071BC]">
                      Student Feedback
                    </span>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#2E3192]">
                      Share Your Review &amp; Rating
                    </h3>
                  </div>
                  <Award className="w-7 h-7 text-[#0071BC]/30 shrink-0" />
                </div>

                {submittedReviewText ? (
                  <div className="py-6 px-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-4">
                    <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                    <div className="space-y-1.5">
                      <h4 className="text-base font-extrabold text-slate-900">
                        Review Published Successfully!
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Thank you! Your review is now live in the Student Feedback section on this website.
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-emerald-200 text-left text-[11px] text-slate-600">
                      <p className="font-bold text-[#2E3192] mb-1">Want to post it on Google Maps too?</p>
                      <p className="mb-2.5">
                        Click below to copy your review text and open Barrownz Learning Academy directly on Google Maps.
                      </p>
                      <button
                        type="button"
                        onClick={handleCopyAndOpenGoogleMap}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2E3192] hover:bg-[#0071BC] text-white font-bold text-xs transition cursor-pointer"
                      >
                        {copiedToMap ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{copiedToMap ? "Copied! Opening Google Maps..." : "Copy Review & Open Google Maps"}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSubmittedReviewText("")}
                      className="text-xs font-bold text-[#0071BC] hover:underline cursor-pointer"
                    >
                      Write Another Review
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="space-y-3.5 text-xs">
                    {/* Silent anti-bot honeypot field */}
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                      className="hidden"
                    />
                    {/* Interactive 5-Star Selector */}
                    <div className="p-3.5 rounded-xl bg-[#EEF6FC]/70 border border-[#E2E8F0]">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-[#2E3192]">Your Rating *</span>
                        <span className="text-[11px] font-bold text-[#0071BC]">
                          {RATING_LABELS[hoverRating || rating]}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((starVal) => {
                          const active = starVal <= (hoverRating || rating);
                          return (
                            <button
                              key={starVal}
                              type="button"
                              onClick={() => setRating(starVal)}
                              onMouseEnter={() => setHoverRating(starVal)}
                              onMouseLeave={() => setHoverRating(0)}
                              aria-label={`Rate ${starVal} star`}
                              className="p-1 transition-transform hover:scale-110 cursor-pointer focus:outline-none"
                            >
                              <Star
                                className={`w-7 h-7 transition-colors ${
                                  active
                                    ? "text-amber-400 fill-amber-400 drop-shadow-xs"
                                    : "text-slate-300 fill-white"
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. Ayush Srivastava"
                          value={form.studentName}
                          onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-[#2E3192]"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Email (Optional)</label>
                        <input
                          type="email"
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-[#2E3192]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Course / Program</label>
                        <select
                          value={form.courseName}
                          onChange={(e) => setForm({ ...form, courseName: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#2E3192]"
                        >
                          <option value="">-- Select Course --</option>
                          {COURSE_CHOICES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">College / Company</label>
                        <input
                          type="text"
                          placeholder="e.g. BBD / HCL Tech"
                          value={form.companyOrCollege}
                          onChange={(e) => setForm({ ...form, companyOrCollege: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-[#2E3192]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Your Review &amp; Experience *</label>
                      <textarea
                        required
                        minLength={10}
                        rows={3}
                        placeholder="Share how our trainers, live projects, and placement support helped your career..."
                        value={form.review}
                        onChange={(e) => setForm({ ...form, review: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-[#2E3192] resize-none"
                      />
                    </div>

                    {submitError && (
                      <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#0071BC] hover:opacity-95 disabled:opacity-60 text-white font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-md cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? "Publishing Review..." : "Submit Review"}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Approved Reviews Showcase */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-extrabold text-[#2E3192]">
              Student Feedback ({filteredReviews.length})
            </h3>
            {reviews.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {[0, 5, 4, 3].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStarFilter(st);
                      setShowAllReviews(false);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                      starFilter === st
                        ? "bg-[#2E3192] text-white border-[#2E3192]"
                        : "bg-white text-slate-600 border-[#E2E8F0] hover:border-[#0071BC]"
                    }`}
                  >
                    {st === 0 ? "All Ratings" : `${st}★`}
                  </button>
                ))}
              </div>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-44 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
              ))}
            </div>
          ) : displayedReviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-2">
              <Star className="w-8 h-8 text-amber-400 mx-auto" />
              <p className="text-sm font-bold text-[#2E3192]">
                {reviewsLoadError || (starFilter > 0
                  ? `No ${starFilter}-star reviews yet.`
                  : "Student reviews appear here immediately after submission.")}
              </p>
              {reviewsLoadError ? (
                <button type="button" onClick={loadApprovedReviews} className="text-xs font-bold text-[#0071BC] underline">Retry loading reviews</button>
              ) : (
                <p className="text-xs text-[#64748B]">Submit a review above to publish it directly on the website.</p>
              )}
            </div>
          ) : (
            <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedReviews.map((item) => {
                const avatar = resolveCmsMediaUrl(item.photoUrl || "");
                return (
                  <article
                    key={item._id}
                    className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm hover:shadow-lg hover:border-[#0071BC] transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-4 h-4 ${
                                s <= Number(item.rating || 5)
                                  ? "text-amber-400 fill-amber-400"
                                  : "text-slate-200 fill-slate-200"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          Student Review
                        </span>
                      </div>

                      <div className="relative">
                        <Quote className="w-5 h-5 text-[#0071BC]/20 mb-1" />
                        <p className="text-xs sm:text-[13px] text-[#20243A] leading-relaxed">
                          &ldquo;{item.review}&rdquo;
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {avatar ? (
                          <img
                            src={avatar}
                            alt={item.studentName}
                            className="w-9 h-9 rounded-full object-cover border border-[#E2E8F0] shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2E3192] to-[#0071BC] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                            {getInitials(item.studentName)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[#2E3192] truncate">{item.studentName}</p>
                          <p className="text-[11px] text-[#64748B] truncate">
                            {item.courseName}
                            {item.companyOrCollege ? ` · ${item.companyOrCollege}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {formatReviewDate(item.reviewDate)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
            {filteredReviews.length > 8 && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllReviews((current) => !current)}
                  className="px-5 py-2.5 rounded-xl border border-[#2E3192] bg-white text-[#2E3192] text-xs font-bold hover:bg-[#EEF6FC] transition"
                >
                  {showAllReviews ? "Show Less" : `View More (${filteredReviews.length - 8})`}
                </button>
              </div>
            )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
