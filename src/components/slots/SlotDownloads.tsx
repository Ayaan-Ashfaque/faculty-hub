"use client";

import { useState } from "react";
import { DownloadIcon } from "@/components/ui/icons";
import { downloadPdf, downloadPng, type TimetableExport } from "@/lib/slot-export";

export function SlotDownloads(timetable: TimetableExport) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function run(download: (timetable: TimetableExport) => Promise<void>) {
    setBusy(true);
    setFailed(false);
    try {
      await download(timetable);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" disabled={busy} onClick={() => run(downloadPng)} className="btn btn-ghost">
        <DownloadIcon />
        Download PNG
      </button>
      <button type="button" disabled={busy} onClick={() => run(downloadPdf)} className="btn btn-ghost">
        <DownloadIcon />
        Download PDF
      </button>
      {failed && (
        <p role="alert" className="w-full text-sm font-bold text-danger">
          The download did not work. Please try again.
        </p>
      )}
    </>
  );
}
