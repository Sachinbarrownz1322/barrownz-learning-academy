'use client';

import { useEffect } from 'react';
import './globals.css';

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error('Website root rendering failed', { digest: error?.digest || 'unavailable' });
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-white text-[#20243A] antialiased">
        <main className="min-h-screen flex items-center justify-center bg-[#F5F8FC] px-4 py-16">
          <section className="w-full max-w-xl rounded-3xl border border-[#E5EAF2] bg-white p-8 text-center shadow-sm sm:p-12" role="alert">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#0071BC]">Barrownz Learning Academy</p>
            <h1 className="mt-4 text-2xl font-extrabold text-[#2E3192] sm:text-3xl">Something went wrong</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">Something went wrong. Please try again.</p>
            <button type="button" onClick={reset} className="bla-btn-primary mt-7 px-5 py-2.5 text-sm">Try again</button>
          </section>
        </main>
      </body>
    </html>
  );
}
