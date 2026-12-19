"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Search, XCircle } from "lucide-react";
import AcademyPortalLayout from "@/components/AcademyPortalLayout";
import { apiRequest } from "@/lib/api";

const eventLabels = {
  assessmentName: "Assessment", workshopName: "Workshop", seminarName: "Seminar",
  eventName: "Event", eventDate: "Event date", eventVenue: "Venue", eventTopic: "Topic",
  eventDuration: "Duration", trainerName: "Trainer", speakerName: "Speaker",
  score: "Score", grade: "Grade", rank: "Rank", achievement: "Achievement",
};

function formatDate(value) {
  const date = new Date(value);
  return !value || Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "UTC" });
}

export default function VerifyCertificatePage() {
  const [certId, setCertId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const currentRequest = useRef(null);

  const verify = useCallback(async (serial) => {
    const id = serial.trim().toUpperCase();
    currentRequest.current?.abort();
    setResult(null);
    setError("");
    if (!id) {
      setLoading(false);
      setError("Enter the certificate ID printed on your document.");
      return;
    }
    const request = new AbortController();
    currentRequest.current = request;
    setLoading(true);
    try {
      const data = await apiRequest("/public/verify-certificate/" + encodeURIComponent(id), {
        signal: request.signal, cache: "no-store", timeoutMs: 10000,
      });
      if (!request.signal.aborted) setResult(data);
    } catch (err) {
      if (!request.signal.aborted) {
        setError(err.status === 404
          ? "No certificate matched this ID. Check the number on your document or contact the academy."
          : err.message || "Unable to verify this certificate. Please try again.");
      }
    } finally {
      if (!request.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (id) {
      setCertId(id.toUpperCase());
      verify(id);
    }
    return () => currentRequest.current?.abort();
  }, [verify]);

  const certificate = result?.certificate;
  const type = certificate?.certificateType?.replaceAll("_", " ");
  const event = certificate?.eventData || {};
  const rows = certificate && [
    ["Certificate ID", certificate.certificateId],
    ["Recipient", certificate.studentName],
    ["Certificate type", type],
    ["Issue date", formatDate(certificate.issueDate)],
    ["Program", certificate.courseTitle],
    ["Training duration", certificate.duration],
    ["Training period", [formatDate(certificate.trainingStartDate), formatDate(certificate.trainingEndDate)].filter(Boolean).join(" to ")],
    ...Object.entries(event).filter(([key]) => Object.hasOwn(eventLabels, key)).map(([key, value]) => [eventLabels[key], key === "eventDate" ? formatDate(value) : value]),
    ...(!event.grade && !event.score ? [["Grade / score", certificate.gradeOrScore]] : []),
  ].filter(([, value]) => value);

  return (
    <AcademyPortalLayout title="Certificate Verification" subtitle="Check the current status of a Barrownz Learning Academy certificate.">
      <section className="max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <form onSubmit={(e) => { e.preventDefault(); verify(certId); }} className="space-y-2">
          <label htmlFor="cert-id" className="block text-sm font-bold text-[#20243A]">Certificate ID</label>
          <div className="flex flex-wrap gap-2">
            <input
              id="cert-id" required maxLength={80} value={certId} onChange={(e) => setCertId(e.target.value)}
              placeholder="BLA-CERT-2026-00001" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm uppercase"
            />
            <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-[#0071BC] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              <Search className="h-4 w-4" /> {loading ? "Verifying..." : "Verify"}
            </button>
          </div>
        </form>

        {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
        {certificate && (
          <div role="status" className="space-y-4 border-t border-slate-200 pt-5">
            <h2 className={result.verified ? "flex gap-2 font-bold text-emerald-800" : "flex gap-2 font-bold text-rose-800"}>
              {result.verified ? <><CheckCircle2 className="h-5 w-5" /> Verified certificate</> : <><XCircle className="h-5 w-5" /> Certificate revoked</>}
            </h2>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              {rows.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="break-words font-semibold text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </section>
    </AcademyPortalLayout>
  );
}
