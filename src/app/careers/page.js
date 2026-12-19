"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Briefcase, MapPin, Clock, Search, ArrowRight, CheckCircle2, Users, Sparkles, Award } from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function CareersPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("ALL");
  const [employmentType, setEmploymentType] = useState("ALL");

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/public/careers/jobs?limit=50`, { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (!res.ok || !Array.isArray(data?.jobs)) throw new Error("We could not load job openings. Please try again.");
      setJobs(data?.jobs || []);
    } catch (err) {
      setError(err.message || "Unable to load career openings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const departments = useMemo(() => ["ALL", ...Array.from(new Set(jobs.map((j) => j.department).filter(Boolean)))], [jobs]);

  const filtered = useMemo(() => {
    return jobs.filter((j) => {
      if (department !== "ALL" && j.department !== department) return false;
      if (employmentType !== "ALL" && j.employmentType !== employmentType) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${j.title} ${j.department} ${j.location} ${j.shortDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, department, employmentType, search]);

  return (
    <div className="min-h-screen bg-[#f4f7fc]">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#20243A] via-[#2E3192] to-[#0071BC] text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto text-center space-y-5">
          <span className="inline-block text-xs font-bold uppercase tracking-widest bg-white/15 px-3.5 py-1 rounded-full">
            Careers at Barrownz Learning Academy
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Build Your Career. Create Your Future.
          </h1>
          <p className="text-sm sm:text-base text-blue-100 max-w-2xl mx-auto">
            Join our team of engineers, mentors, and educators shaping practical IT careers in Lucknow and beyond.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#open-positions"
              className="px-6 py-3 rounded-xl bg-white text-[#2E3192] text-xs sm:text-sm font-bold hover:bg-blue-50 transition"
            >
              Explore Open Positions
            </a>
            <a
              href="#why-bla"
              className="px-6 py-3 rounded-xl border border-white/30 text-white text-xs sm:text-sm font-bold hover:bg-white/10 transition"
            >
              Discover Life at BLA
            </a>
          </div>
        </div>
      </section>

      {/* Why Work With Us */}
      <section id="why-bla" className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold text-[#2E3192] text-center mb-8">Why Work With Us</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Sparkles, title: "Professional Growth", desc: "Clear career progression with hands-on leadership opportunities." },
            { icon: Award, title: "Learning & Development", desc: "Continuous upskilling in modern cloud, AI, and full-stack tech." },
            { icon: Users, title: "Collaborative Culture", desc: "Supportive mentors, engineers, and academic coordinators." },
            { icon: CheckCircle2, title: "Meaningful Impact", desc: "Directly empower thousands of students to launch real tech careers." },
          ].map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
              <item.icon className="w-6 h-6 text-[#0071BC]" />
              <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Open Positions */}
      <section id="open-positions" className="max-w-6xl mx-auto pb-16 px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-extrabold text-[#2E3192]">Current Job Openings</h2>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search roles..."
                className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
            </div>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === "ALL" ? "All Departments" : d}
                </option>
              ))}
            </select>
            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
            >
              <option value="ALL">All Types</option>
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
            {error} <button type="button" onClick={loadJobs} className="font-semibold underline">Retry</button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((i) => (
              <div key={i} className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : error ? null : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
            <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">{jobs.length ? "No openings match your search. Clear your filters to see all roles." : "There are no open positions right now. Check back for future openings."}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((job) => (
              <div key={job._id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#2E3192] bg-blue-50 px-2.5 py-0.5 rounded-full">
                      {job.department}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">{job.workplaceMode}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{job.shortDescription}</p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                    <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {job.employmentType}</span>
                    <span>Exp: {job.experienceRange}</span>
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    href={`/careers/${job.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E3192] hover:underline"
                  >
                    View Details & Apply <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
