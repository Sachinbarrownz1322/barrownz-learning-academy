import Link from "next/link";
import AcademyPortalLayout from "@/components/AcademyPortalLayout";
import { PANELS_BASE_URL } from "@/lib/api";

export default function CertificateAccess({ eventType }) {
  return (
    <AcademyPortalLayout title={eventType + " Certificates"} subtitle="Access or verify an issued certificate.">
      <section className="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-[#2E3192]">Download your certificate</h2>
          <p className="mt-1 text-sm text-slate-600">Sign in to the student portal for certificates linked to your account. For a certificate issued to you without a student account, contact the academy for your PDF.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm font-semibold">
          <a href={PANELS_BASE_URL.replace(/\/+$/, "") + "/student/certificates"} className="rounded-xl bg-[#2E3192] px-4 py-2 text-white">Open My Certificates</a>
          <Link href="/Home/VerifyCertificate" className="rounded-xl border border-slate-200 px-4 py-2 text-[#0071BC]">Verify a certificate ID</Link>
          <Link href="/contact-us" className="rounded-xl border border-slate-200 px-4 py-2 text-[#0071BC]">Contact the academy</Link>
        </div>
      </section>
    </AcademyPortalLayout>
  );
}
