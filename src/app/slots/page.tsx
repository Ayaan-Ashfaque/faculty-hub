import type { Metadata } from "next";
import Link from "next/link";
import { SlotDownloads } from "@/components/slots/SlotDownloads";
import { SlotGrid } from "@/components/slots/SlotGrid";

export const metadata: Metadata = {
  title: "Slot Matrix",
  description: "The VIT Bhopal slot matrix, ready to download for FFCS.",
};

export default function SlotsPage() {
  return (
    <div className="wrap py-6">
      <h1 className="text-[28px] font-bold leading-tight text-ink">Slot Matrix</h1>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <SlotDownloads title="Slot Matrix" fileName="faculty-hub-slot-matrix" />
        <Link href="/ffcs" className="btn btn-primary">
          Practise your timetable
        </Link>
      </div>
      <div className="mt-4">
        <SlotGrid
          renderCell={({ code }) => (
            <span className="block px-1 text-[15px] font-bold text-ink">{code}</span>
          )}
        />
      </div>
      <p className="mt-3 text-sm text-ink-3">
        Timings can change between semesters, so confirm on VTOP before you register.
      </p>
    </div>
  );
}
