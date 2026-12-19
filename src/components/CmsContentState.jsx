"use client";

import { useEffect, useState } from "react";
import { fetchPublicCms } from "@/lib/cms";

export function useCmsContent(path) {
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublicCms(path).then((result) => {
      if (!active) return;
      setData(result);
      setLoading(false);
    });
    return () => { active = false; };
  }, [path, attempt]);

  const retry = () => {
    setLoading(true);
    setAttempt((value) => value + 1);
  };

  return { data, loading, retry };
}

export default function CmsContentState({ request, loadingText, emptyText, failureText }) {
  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-center text-sm text-[#64748B]" role="status">
      {request.loading ? loadingText : request.data ? emptyText : (
        <>
          <p>{failureText}</p>
          <button type="button" onClick={request.retry} className="mt-2 font-semibold text-[#0071BC] underline">Retry</button>
        </>
      )}
    </div>
  );
}
