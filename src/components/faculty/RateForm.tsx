"use client";

import { useActionState } from "react";
import { submitRatingAction } from "@/app/faculty/actions";
import type { RatingInput } from "@/lib/types";
import { RatingFields } from "./RatingFields";

interface RateFormProps {
  facultyId: string;
  slug: string;
  defaults?: Partial<RatingInput>;
}

export function RateForm({ facultyId, slug, defaults }: RateFormProps) {
  const [state, action, pending] = useActionState(submitRatingAction, { message: "" });

  return (
    <form action={action} className="panel mt-4 space-y-5 p-5">
      <input type="hidden" name="facultyId" value={facultyId} />
      <input type="hidden" name="slug" value={slug} />
      <RatingFields defaults={defaults} />
      {state.message && (
        <p role="alert" className="rounded bg-danger-bg px-3 py-2 text-sm font-bold text-danger">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
        {pending ? "Saving..." : "Save rating"}
      </button>
    </form>
  );
}
