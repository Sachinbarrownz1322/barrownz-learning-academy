import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Clock, Briefcase } from "lucide-react";
import CareerApplicationForm from "@/components/CareerApplicationForm";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function getJob(slug) {
  try {
    const res = await fetch(`${API_BASE_URL}/public/careers/jobs/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.job || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const job = await getJob(params.slug);
  if (!job) return { title: "Job Not Found | Barrownz Learning Academy", robots: { index: false, follow: false } };
  return {
    title: job.seoTitle || `${job.title} | Careers at Barrownz Learning Academy`,
    description: job.seoDescription || job.shortDescription || job.description,
  };
}

export default async function CareerDetailPage({ params }) {
  const job = await getJob(params.slug);
  if (!job) notFound();

  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "JobPosting",
    title: job.title,
    description: job.description || job.shortDescription,
    employmentType: job.employmentType,
    hiringOrganization: { "@type": "Organization", name: "Barrownz Learning Academy" },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location } },
  };

  return (
    <div className="min-h-screen bg-[#f4f7fc] py-10 px-4 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-4xl mx-auto space-y-6">
        <Link href="/careers" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E3192] hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Careers
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-[#2E3192] bg-blue-50 px-3 py-1 rounded-full">
            {job.department}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{job.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1"><MapPin className="w-4 h-4 text-[#0071BC]" /> {job.location}</span>
            <span className="inline-flex items-center gap-1"><Clock className="w-4 h-4 text-[#0071BC]" /> {job.employmentType} ({job.workplaceMode})</span>
            <span className="inline-flex items-center gap-1"><Briefcase className="w-4 h-4 text-[#0071BC]" /> {job.experienceRange}</span>
          </div>
          {job.description && (
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line pt-2">{job.description}</p>
          )}
          {job.responsibilities?.length > 0 && <div><h2 className="font-bold text-slate-900">Responsibilities</h2><ul className="mt-2 list-disc pl-5 text-sm text-slate-700">{job.responsibilities.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
          {job.qualifications?.length > 0 && <div><h2 className="font-bold text-slate-900">Qualifications</h2><ul className="mt-2 list-disc pl-5 text-sm text-slate-700">{job.qualifications.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
          {job.skills?.length > 0 && <p className="text-sm text-slate-700"><strong>Skills:</strong> {job.skills.join(", ")}</p>}
          {job.benefits?.length > 0 && <div><h2 className="font-bold text-slate-900">Benefits</h2><ul className="mt-2 list-disc pl-5 text-sm text-slate-700">{job.benefits.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
          {job.applicationInstructions && <p className="text-sm text-slate-700"><strong>Application instructions:</strong> {job.applicationInstructions}</p>}
          <div className="pt-4">
            {job.externalApplyUrl ? (
              <a
                href={job.externalApplyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center px-6 py-3 rounded-xl bg-[#2E3192] text-white text-sm font-bold hover:bg-[#23257a]"
              >
                Apply on External Portal
              </a>
            ) : (
              <Link
                href="#apply"
                className="inline-flex items-center px-6 py-3 rounded-xl bg-[#2E3192] text-white text-sm font-bold hover:bg-[#23257a]"
              >
                Apply Now
              </Link>
            )}
          </div>
        </div>
        {!job.externalApplyUrl && <CareerApplicationForm jobId={job._id} jobTitle={job.title} />}
      </div>
    </div>
  );
}
