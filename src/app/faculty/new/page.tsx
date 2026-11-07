import type { Metadata } from "next";
import { Suspense } from "react";
import { AddFacultyForm } from "@/components/faculty/AddFacultyForm";
import { requireUser } from "@/lib/auth";
import { getDepartments } from "@/lib/data";

export const metadata: Metadata = {
  title: "Add a faculty",
  robots: { index: false, follow: false },
};

async function NewFacultyContent() {
  await requireUser("/faculty/new");
  const departments = await getDepartments();

  return <AddFacultyForm departments={departments} />;
}

export default function NewFacultyPage() {
  return (
    <div className="wrap max-w-3xl py-6">
      <h1 className="text-[28px] font-bold leading-tight text-ink">Add a faculty</h1>
      <p className="mt-2 text-sm text-ink-2">
        Add someone who is missing, along with your rating. Your name and email are never shown.
      </p>
      <Suspense fallback={<p role="status" className="mt-4 text-sm text-ink-2">Loading the form...</p>}>
        <NewFacultyContent />
      </Suspense>
    </div>
  );
}
