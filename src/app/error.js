'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function RouteError({ error, reset }) {
  useEffect(() => {
    console.error('Website route rendering failed', { digest: error?.digest || 'unavailable' });
  }, [error]);

  return (
    <main className="w-full bg-[#F5F8FC] px-4 py-20 sm:px-6 sm:py-28">
      <section className="mx-auto max-w-xl rounded-3xl border border-[#E5EAF2] bg-white p-8 text-center shadow-sm sm:p-12" role="alert">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#0071BC]">Barrownz Learning Academy</p>
        <h1 className="mt-4 text-2xl font-extrabold text-[#2E3192] sm:text-3xl">Something went wrong</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">Something went wrong. Please try again.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="bla-btn-primary px-5 py-2.5 text-sm">Try again</button>
          <Link href="/" className="bla-btn-secondary px-5 py-2.5 text-sm">Back to Home</Link>
        </div>
      </section>
    </main>
  );
}
