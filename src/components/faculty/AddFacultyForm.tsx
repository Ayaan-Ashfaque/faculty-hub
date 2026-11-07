"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { addFacultyAction } from "@/app/faculty/actions";
import { useFacultySuggestions } from "@/lib/use-faculty-suggestions";
import { RatingFields } from "./RatingFields";

export function AddFacultyForm({ departments }: { departments: string[] }) {
  const [state, action, pending] = useActionState(addFacultyAction, { message: "" });
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [designation, setDesignation] = useState("");
  const matches = useFacultySuggestions(name);

  return (
    <form action={action} className="panel mt-4 space-y-5 p-5">
      <div className="space-y-4">
        <div>
          <label htmlFor="name" className="field-label">
            Full name
          </label>
          <input
            id="name"
            name="name"
            required
            minLength={3}
            maxLength={120}
            autoComplete="off"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Dr. Full Name"
            className="input"
          />
          {matches.length > 0 && (
            <div className="mt-2 rounded bg-surface-2 p-3">
              <p className="text-sm font-bold text-ink">Already listed? Rate them instead</p>
              <ul className="mt-1 space-y-1 text-sm">
                {matches.map((faculty) => (
                  <li key={faculty.slug}>
                    <Link href={`/faculty/${faculty.slug}/rate`} className="link">
                      {faculty.name}
                    </Link>{" "}
                    <span className="text-ink-3">{faculty.department}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="department" className="field-label">
            Department
          </label>
          <input
            id="department"
            name="department"
            required
            minLength={2}
            maxLength={120}
            list="department-options"
            autoComplete="off"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            className="input"
          />
          <datalist id="department-options">
            {departments.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="designation" className="field-label">
            Designation (optional)
          </label>
          <input
            id="designation"
            name="designation"
            maxLength={120}
            autoComplete="off"
            value={designation}
            onChange={(event) => setDesignation(event.target.value)}
            placeholder="Assistant Professor"
            className="input"
          />
        </div>
      </div>

      <div className="border-t border-line pt-4">
        <h2 className="section-title">Your rating</h2>
      </div>
      <RatingFields />

      {state.message && (
        <p role="alert" className="rounded bg-danger-bg px-3 py-2 text-sm font-bold text-danger">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
        {pending ? "Saving..." : "Add faculty and rating"}
      </button>
    </form>
  );
}
