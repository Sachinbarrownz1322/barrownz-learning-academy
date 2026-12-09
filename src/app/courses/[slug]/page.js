import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BookOpen, Clock, CheckCircle2, Briefcase, HelpCircle, ArrowLeft } from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function getCmsCourse(slug) {
  try {
    const res = await fetch(`${API_BASE_URL}/public/cms/courses/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (res.status === 404) return null;
    if (!res.ok) return null;
    const data = await res.json();
    return data?.course || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const course = await getCmsCourse(params.slug);
  if (!course) {
    return { title: "Course Not Found | Barrownz Learning Academy" };
  }
  return {
    title: course.seoTitle || `${course.title} | Barrownz Learning Academy`,
    description: course.seoDescription || course.shortDescription || course.description,
  };
}

export default async function CmsCourseDetailPage({ params }) {
  if (params.slug === "mern-full-stack") {
    redirect("/courses/mern-stack-development");
  }
  const course = await getCmsCourse(params.slug);
  if (!course) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#f4f7fc] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E3192] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to All Courses
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {course.bannerUrl || course.imageUrl ? (
            <img
              src={course.bannerUrl || course.imageUrl}
              alt={course.title}
              className="w-full h-64 object-cover bg-slate-100"
            />
          ) : null}
          <div className="p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2E3192] bg-blue-50 px-3 py-1 rounded-full">
                {course.category || "Training"}
              </span>
              {course.durationLabel && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                  <Clock className="w-3.5 h-3.5" />
                  {course.durationLabel}
                </span>
              )}
              {course.publicPriceLabel && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                  {course.publicPriceLabel}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {course.title}
            </h1>

            {course.shortDescription && (
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {course.shortDescription}
              </p>
            )}

            {course.description && (
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {course.description}
              </p>
            )}

            <div className="pt-2">
              <Link
                href="/RegisterForEnrollment"
                className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#2E3192] text-white text-sm font-bold hover:bg-[#23257a] transition-colors"
              >
                Enroll Now
              </Link>
            </div>
          </div>
        </div>

        {Array.isArray(course.highlights) && course.highlights.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#2E3192]" />
              Course Highlights
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {course.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#2E3192]" />
              Syllabus
            </h2>
            <div className="space-y-3">
              {course.syllabus.map((mod, i) => (
                <div key={i} className="border border-slate-100 rounded-xl p-4 bg-slate-50/60">
                  <h3 className="text-sm font-bold text-slate-900">{mod.moduleTitle}</h3>
                  {Array.isArray(mod.topics) && mod.topics.length > 0 && (
                    <ul className="mt-2 list-disc list-inside text-xs text-slate-600 space-y-1">
                      {mod.topics.map((t, j) => (
                        <li key={j}>{t}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {Array.isArray(course.careerOpportunities) && course.careerOpportunities.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#2E3192]" />
              Career Opportunities
            </h2>
            <div className="flex flex-wrap gap-2">
              {course.careerOpportunities.map((role, i) => (
                <span key={i} className="text-xs font-semibold bg-blue-50 text-[#2E3192] px-3 py-1.5 rounded-lg">
                  {role}
                </span>
              ))}
            </div>
          </div>
        )}

        {Array.isArray(course.faqs) && course.faqs.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#2E3192]" />
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {course.faqs.map((faq, i) => (
                <div key={i} className="border-b border-slate-100 pb-3 last:border-b-0">
                  <p className="text-sm font-semibold text-slate-900">{faq.question}</p>
                  <p className="text-xs text-slate-600 mt-1">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
