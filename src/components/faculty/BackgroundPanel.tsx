"use client";

import { useState, type ReactNode } from "react";

interface BackgroundPanelProps {
  summary: string | null;
  /** The details, rendered on the server. With none, the Details button is left out. */
  children?: ReactNode;
}

/** Only the open and closed state lives in the browser. The details arrive as `children`. */
export function BackgroundPanel({ summary, children }: BackgroundPanelProps) {
  const [open, setOpen] = useState(false);

  return (
    <section aria-labelledby="background-title" className="panel p-4">
      <h2 id="background-title" className="section-title">
        Background
      </h2>

      {summary ? (
        <>
          <p className="mt-2 whitespace-pre-line break-words text-[15px] leading-relaxed text-ink-2">
            {summary}
          </p>
          {children && (
            <>
              <button
                type="button"
                className="btn btn-ghost mt-3"
                aria-expanded={open}
                aria-controls="background-details"
                onClick={() => setOpen(!open)}
              >
                Details
              </button>
              <div id="background-details" hidden={!open} className="mt-4">
                {children}
              </div>
            </>
          )}
          <p className="field-hint mt-3">
            Summarised from public sources, so it may contain mistakes.
          </p>
        </>
      ) : (
        <p className="mt-2 text-[15px] text-ink-2">
          We have not added this faculty&apos;s background yet.
        </p>
      )}
    </section>
  );
}
