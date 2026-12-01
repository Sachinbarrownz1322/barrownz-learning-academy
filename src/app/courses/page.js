"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, RefreshCw, AlertCircle } from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function PublicCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/courses/public`);
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.message || "Failed to load courses.");
      }
      setCourses(data?.courses || []);
    } catch (err) {
      setError(err.message || "Unable to load courses.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  return (
    <div className="min-h-screen bg-[#f4f7fc] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2E3192]">
            Our Training Courses
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto">
            Industry-ready programs with live projects, expert mentorship, and placement support.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between gap-3 max-w-xl mx-auto">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </span>
            <button
              type="button"
              onClick={fetchCourses}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 text-white font-bold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-72 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
            <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No courses published yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((c) => {
              const amount = Number(c.fee?.amount || 0);
              const rawDiscount = Number(c.fee?.discountPercent || 0);
              const due = c.fee?.discountDueDate ? new Date(c.fee.discountDueDate) : null;
              const discount = rawDiscount > 0 && (!due || due >= new Date()) ? rawDiscount : 0;
              const finalFee =
                discount > 0 ? Math.round(amount - (amount * discount) / 100) : amount;

              return (
                <div
                  key={c._id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="h-44 bg-slate-100 relative overflow-hidden">
                      {c.imageUrl ? (
                        <img
                          src={c.imageUrl}
                          alt={c.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#2E3192]/10 to-[#0071BC]/15 text-[#2E3192]">
                          <BookOpen className="w-10 h-10" />
                        </div>
                      )}
                      {discount > 0 && (
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold shadow">
                          {discount}% OFF
                        </span>
                      )}
                    </div>

                    <div className="p-5 space-y-2">
                      <span className="inline-block text-[11px] font-bold text-[#0071BC] bg-sky-50 px-2.5 py-0.5 rounded-full">
                        {c.category}
                      </span>
                      <h2 className="text-lg font-extrabold text-[#1a2233]">
                        {c.title}
                      </h2>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#0071BC]" />
                        Duration: {c.durationDays} Days
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-extrabold text-[#2E3192]">
                        ₹{finalFee.toLocaleString("en-IN")}
                      </span>
                      {discount > 0 && (
                        <span className="ml-2 text-xs text-slate-400 line-through">
                          ₹{amount.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                    <Link
                      href="/register-training"
                      className="px-4 py-2 rounded-xl bg-[#2E3192] hover:bg-[#0071BC] text-white text-xs font-bold transition-colors"
                    >
                      Enroll Now
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
