"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function StickyCenterActions() {
  const pathname = usePathname();
  const galleryPage = pathname?.startsWith('/gallery');
  const responsiveGalleryClass = galleryPage ? 'hidden md:block' : '';
  return (
    <>
      {/* Left Side — Vertical Column */}
      <Link
        href="/assessment-portal"
        style={{ writingMode: "vertical-rl" }}
        className={`${responsiveGalleryClass} fixed left-0 top-1/2 -translate-y-1/2 rotate-180 z-40 bg-[#2E3192] hover:bg-[#1e216b] text-white font-extrabold text-[11px] sm:text-xs tracking-widest uppercase py-4 px-2 rounded-l-xl shadow-lg border border-r-0 border-white/20 transition-colors text-center`}
      >
        ASSESSMENT
      </Link>

      {/* Right Side — Vertical Column */}
      <Link
        href="/register-training"
        style={{ writingMode: "vertical-rl" }}
        className={`${responsiveGalleryClass} fixed right-0 top-1/2 -translate-y-1/2 z-40 bg-[#0071BC] hover:bg-[#005a96] text-white font-extrabold text-[11px] sm:text-xs tracking-widest uppercase py-4 px-2 rounded-l-xl shadow-lg border border-r-0 border-white/20 transition-colors text-center`}
      >
        REGISTRATION FOR TRAINING
      </Link>
    </>
  );
}
