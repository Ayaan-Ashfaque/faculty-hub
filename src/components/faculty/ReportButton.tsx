"use client";

import { useState, useSyncExternalStore } from "react";
import { FlagIcon } from "@/components/ui/icons";
import { friendlyError } from "@/lib/errors";
import { createClientForBrowser } from "@/lib/supabase/browser";
import { isPreviewMode } from "@/lib/supabase/config";

const STORAGE_KEY = "reported-remarks";

function reportedIds(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function rememberReported(id: string) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...reportedIds(), id]));
  } catch {
    // Storage can be blocked. The button still shows as reported for this visit.
  }
}

function subscribeToStorage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export function ReportButton({ remarkId }: { remarkId: string }) {
  // The server cannot see localStorage, so this starts false and corrects itself in the browser.
  const reportedBefore = useSyncExternalStore(
    subscribeToStorage,
    () => reportedIds().includes(remarkId),
    () => false,
  );
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const reported = reportedBefore || status === "sent";

  async function report() {
    setStatus("sending");
    setErrorMessage("");

    if (!isPreviewMode) {
      // Called from the browser on purpose, so the database sees the visitor's own address.
      const { error } = await createClientForBrowser().rpc("report_remark", {
        p_remark_id: remarkId,
      });
      if (error) {
        setErrorMessage(friendlyError(error));
        setStatus("idle");
        return;
      }
    }

    rememberReported(remarkId);
    setStatus("sent");
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        className="btn btn-ghost"
        aria-label={reported ? "Remark reported" : "Report this remark"}
        disabled={reported || status === "sending"}
        onClick={report}
      >
        <FlagIcon width={16} height={16} />
        {reported ? "Reported" : "Report"}
      </button>
      <p role="status" className="text-[13px] text-ink-2">
        {reported && "Reported. Thanks, we will take a look."}
      </p>
      {errorMessage && (
        <p role="alert" className="text-[13px] font-bold text-danger">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
