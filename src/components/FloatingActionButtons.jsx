"use client";

import React, { useState, useEffect } from "react";
import { PhoneCall, ArrowUp } from "lucide-react";
import { websiteData } from "@/data/siteData";
import { fetchPublicCms } from "@/lib/cms";

function WhatsAppIcon({ className = "w-6 h-6" }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.01 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.1 29l6.77-1.78a12.75 12.75 0 0 0 6.14 1.57h.01c7.06 0 12.8-5.73 12.8-12.8 0-3.42-1.33-6.63-3.75-9.05A12.72 12.72 0 0 0 16.01 3.2zm0 23.42h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-4.02 1.05 1.07-3.92-.25-.4a10.57 10.57 0 0 1-1.63-5.64c0-5.86 4.77-10.63 10.64-10.63 2.84 0 5.51 1.11 7.52 3.12a10.56 10.56 0 0 1 3.11 7.51c0 5.86-4.77 10.62-10.63 10.62zm5.83-7.96c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.51-.16-.72.16-.21.32-.83 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.67s1.15 3.1 1.31 3.31c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z" />
    </svg>
  );
}

export default function FloatingActionButtons() {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [cmsSettings, setCmsSettings] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll);
    fetchPublicCms("/bootstrap").then((cms) => {
      if (cms?.settings) setCmsSettings(cms.settings);
    });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const rawPhone = cmsSettings?.phone || websiteData.phone || "+91 9076760009";
  const rawWhatsapp = cmsSettings?.whatsapp || rawPhone;
  const digitsOnly = rawWhatsapp.replace(/[^0-9]/g, "");
  const cleanWhatsapp = digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly;

  return (
    <div className="fixed right-4 sm:right-6 bottom-6 z-50 flex flex-col items-center gap-3">
      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          aria-label="Scroll to Top"
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white text-[#2E3192] border border-[#E2E8F0] shadow-lg hover:shadow-xl hover:bg-[#EEF6FC] transition-all duration-300 flex items-center justify-center group focus:outline-none cursor-pointer"
        >
          <ArrowUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
        </button>
      )}

      {/* WhatsApp Chat Button */}
      <a
        href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
          "Hello Barrownz Learning Academy, I want to inquire about IT training & courses."
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center justify-center relative group focus:outline-none ring-2 ring-white"
      >
        <WhatsAppIcon className="w-7 h-7 text-white" />
        {/* Tooltip */}
        <span className="absolute right-full mr-3 px-3 py-1.5 bg-[#20243A] text-white text-xs font-semibold rounded-lg shadow-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
          WhatsApp Us
        </span>
      </a>

      {/* Call Helpline Button */}
      <a
        href={`tel:${rawPhone.replace(/\s+/g, "")}`}
        aria-label="Call Admissions Helpline"
        className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0071BC] to-[#2E3192] hover:from-[#005a96] hover:to-[#24267a] text-white shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center justify-center relative group focus:outline-none ring-2 ring-white"
      >
        <PhoneCall className="w-5 h-5 text-white stroke-[2.2]" />
        {/* Pulse effect */}
        <span className="absolute -inset-1 rounded-full bg-[#0071BC]/30 animate-ping -z-10" />
        {/* Tooltip */}
        <span className="absolute right-full mr-3 px-3 py-1.5 bg-[#20243A] text-white text-xs font-semibold rounded-lg shadow-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
          Call: {rawPhone}
        </span>
      </a>
    </div>
  );
}
