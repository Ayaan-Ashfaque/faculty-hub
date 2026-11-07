"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { BandChip } from "@/components/faculty/BandChip";
import { FacultySearchField } from "@/components/faculty/FacultySearchField";
import { AlertIcon, CloseIcon, StarIcon } from "@/components/ui/icons";
import { formatRating } from "@/lib/ratings";
import {
  cellKey,
  describeSlot,
  findClashes,
  lunchWarnings,
  occupiedCells,
  parseSlotInput,
  type FfcsEntry,
} from "@/lib/slots";
import type { FacultySuggestion } from "@/lib/use-faculty-suggestions";
import { getEntries, getNoEntries, saveEntries, subscribeToEntries } from "./ffcs-store";
import { SlotDownloads } from "./SlotDownloads";
import { SlotGrid, type GridCell } from "./SlotGrid";

const EMPTY_FORM = { slotText: "", facultyName: "", venue: "", subject: "" };

export function FfcsMaker() {
  const entries = useSyncExternalStore(subscribeToEntries, getEntries, getNoEntries);

  const [form, setForm] = useState(EMPTY_FORM);
  const [picked, setPicked] = useState<FacultySuggestion | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [problem, setProblem] = useState("");
  const [confirmingClear, setConfirmingClear] = useState(false);

  const { codes, unknown } = parseSlotInput(form.slotText);
  const clashes = findClashes(codes, entries, editingId ?? undefined);
  const warnings = lunchWarnings(codes, entries, editingId ?? undefined);
  const occupied = occupiedCells(entries);
  const slotCount = entries.reduce((total, entry) => total + entry.slots.length, 0);

  function update(field: keyof typeof EMPTY_FORM, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setProblem("");
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setPicked(null);
    setEditingId(null);
    setProblem("");
  }

  function toggleCode(code: string) {
    const next = codes.includes(code) ? codes.filter((item) => item !== code) : [...codes, code];
    update("slotText", next.join("+"));
  }

  function startEditing(entry: FfcsEntry) {
    setForm({
      slotText: entry.slots.join("+"),
      facultyName: entry.facultyName,
      venue: entry.venue,
      subject: entry.subject,
    });
    setPicked(null);
    setEditingId(entry.id);
    setProblem("");
    document.getElementById("ffcs-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function remove(id: string) {
    saveEntries(entries.filter((entry) => entry.id !== id));
    if (editingId === id) resetForm();
  }

  function submit(event: FormEvent) {
    event.preventDefault();

    const facultyName = form.facultyName.trim();
    const venue = form.venue.trim();
    const subject = form.subject.trim();

    if (unknown.length > 0) {
      setProblem(`${unknown[0]} is not on the slot matrix.`);
    } else if (codes.length === 0) {
      setProblem("Add at least one slot, such as A21+A22+A23.");
    } else if (!facultyName || !venue || !subject) {
      setProblem("Please fill in the faculty name, class venue and subject.");
    } else if (clashes.length > 0) {
      setProblem(`Fix the clash first: ${clashMessage(clashes[0])}`);
    } else {
      const saved = { slots: codes, facultyName, venue, subject };
      saveEntries(
        editingId
          ? entries.map((entry) => (entry.id === editingId ? { ...entry, ...saved } : entry))
          : [...entries, { id: crypto.randomUUID(), ...saved }],
      );
      resetForm();
    }
  }

  function renderCell({ code, dayIndex, periodIndex }: GridCell) {
    const owner = occupied.get(cellKey(dayIndex, periodIndex));
    const drafted = codes.includes(code);

    if (owner && owner.id !== editingId) {
      return (
        <button
          type="button"
          onClick={() => startEditing(owner)}
          aria-label={`${code}: ${owner.subject}. Edit this subject`}
          className={`block h-full min-h-14 w-full bg-accent px-1 py-1 text-left text-on-accent hover:bg-accent-hover ${
            drafted ? "outline-2 -outline-offset-2 outline-danger" : ""
          }`}
        >
          <span className="block text-[11px] font-bold">{code}</span>
          <span className="block truncate text-[13px] font-bold">{owner.subject}</span>
          <span className="block truncate text-[11px]">{owner.venue}</span>
          <span className="block truncate text-[11px]">{owner.facultyName}</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => toggleCode(code)}
        aria-pressed={drafted}
        aria-label={`${code}, ${describeSlot(code)}`}
        className={`block h-full min-h-14 w-full px-1 text-[14px] font-bold text-ink hover:bg-surface-2 ${
          drafted ? "bg-surface-2 outline-2 -outline-offset-2 outline-accent" : ""
        }`}
      >
        {code}
      </button>
    );
  }

  return (
    <>
      <form id="ffcs-form" onSubmit={submit} noValidate className="panel mt-4 scroll-mt-4 p-4">
        <h2 className="section-title">{editingId ? "Edit subject" : "Add a subject"}</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label htmlFor="ffcs-slot" className="field-label">
              Slot
            </label>
            <input
              id="ffcs-slot"
              value={form.slotText}
              onChange={(event) => update("slotText", event.target.value)}
              placeholder="A21+A22+A23"
              autoComplete="off"
              aria-describedby="ffcs-slot-hint"
              className="input uppercase placeholder:normal-case"
            />
            <p id="ffcs-slot-hint" className="field-hint">
              Type it, or tap cells in the grid below.
            </p>
          </div>

          <div>
            <FacultySearchField
              id="ffcs-faculty"
              label="Faculty name"
              value={form.facultyName}
              onChange={(value) => {
                update("facultyName", value);
                setPicked(null);
              }}
              onPick={(faculty) => {
                update("facultyName", faculty.name);
                setPicked(faculty);
              }}
            />
            {picked && <PickedFaculty faculty={picked} />}
          </div>

          <div>
            <label htmlFor="ffcs-venue" className="field-label">
              Class venue
            </label>
            <input
              id="ffcs-venue"
              value={form.venue}
              onChange={(event) => update("venue", event.target.value)}
              autoComplete="off"
              placeholder="AB-204"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="ffcs-subject" className="field-label">
              Subject
            </label>
            <input
              id="ffcs-subject"
              value={form.subject}
              onChange={(event) => update("subject", event.target.value)}
              autoComplete="off"
              className="input"
            />
          </div>
        </div>

        {codes.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Chosen slots">
            {codes.map((code) => (
              <li key={code}>
                <button
                  type="button"
                  onClick={() => toggleCode(code)}
                  aria-label={`Remove ${code}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded bg-surface-2 px-3 text-[13px] text-ink hover:bg-surface-3"
                >
                  <span className="font-bold">{code}</span>
                  <span className="text-ink-2">{describeSlot(code)}</span>
                  <CloseIcon width={14} height={14} />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3 space-y-2" aria-live="polite">
          {unknown.map((code) => (
            <Notice key={code} kind="danger">
              {code} is not on the slot matrix.
            </Notice>
          ))}
          {clashes.map((clash) => (
            <Notice key={`${clash.code}-${clash.entry.id}`} kind="danger">
              {clashMessage(clash)}
            </Notice>
          ))}
          {warnings.map((warning) => (
            <Notice key={warning.day} kind="warning">
              No lunch break on {warning.day}: {warning.before} and {warning.after} sit either side of
              lunch, and VTOP may flag this.
            </Notice>
          ))}
          {problem && <Notice kind="danger">{problem}</Notice>}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button type="submit" className="btn btn-primary">
            {editingId ? "Save changes" : "Add to timetable"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="btn btn-ghost">
              Cancel
            </button>
          )}
        </div>
      </form>

      <section className="mt-6" aria-label="Your timetable">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">Your timetable</h2>
          <p className="text-sm text-ink-3">
            {entries.length} {entries.length === 1 ? "subject" : "subjects"}, {slotCount}{" "}
            {slotCount === 1 ? "slot" : "slots"}
          </p>
        </div>
        <SlotGrid renderCell={renderCell} />
      </section>

      {entries.length === 0 ? (
        <p className="panel mt-4 p-4 text-sm text-ink-2">
          Nothing added yet. Fill in the form above for your first subject, then keep going until your
          whole semester is here.
        </p>
      ) : (
        <section className="mt-6" aria-label="Added subjects">
          <h2 className="section-title">Added subjects</h2>
          <ul className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {entries.map((entry) => (
              <li key={entry.id} className="panel min-w-0 p-3">
                <p className="truncate font-bold text-ink">{entry.subject}</p>
                <p className="truncate text-sm text-ink-2">{entry.facultyName}</p>
                <p className="truncate text-sm text-ink-3">
                  {entry.venue} · {entry.slots.join("+")}
                </p>
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => startEditing(entry)} className="btn btn-ghost">
                    Edit
                  </button>
                  <button type="button" onClick={() => remove(entry.id)} className="btn btn-ghost">
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <SlotDownloads title="My FFCS timetable" fileName="faculty-hub-timetable" entries={entries} />
        {entries.length > 0 &&
          (confirmingClear ? (
            <>
              <button
                type="button"
                onClick={() => {
                  saveEntries([]);
                  resetForm();
                  setConfirmingClear(false);
                }}
                className="btn btn-danger"
              >
                Yes, clear everything
              </button>
              <button type="button" onClick={() => setConfirmingClear(false)} className="btn btn-ghost">
                Keep it
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setConfirmingClear(true)} className="btn btn-ghost">
              Clear all
            </button>
          ))}
      </div>
    </>
  );
}

function clashMessage({ code, entry }: { code: string; entry: FfcsEntry }): string {
  return `${code} clashes with ${entry.subject} (${entry.facultyName}). Remove one to continue.`;
}

function PickedFaculty({ faculty }: { faculty: FacultySuggestion }) {
  return (
    <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-2">
      {faculty.ratingCount > 0 || faculty.fromEarlier ? (
        <>
          <span className="inline-flex items-center gap-1 font-bold text-ink">
            <StarIcon width={14} height={14} className="text-accent-ink" />
            {formatRating(faculty.avgOverall)}
          </span>
          <BandChip band={faculty.classAverage} />
          {faculty.fromEarlier && <span>Earlier rating</span>}
        </>
      ) : (
        <span>No ratings yet</span>
      )}
      <Link href={`/faculty/${faculty.slug}`} target="_blank" rel="noopener noreferrer" className="link">
        View profile
      </Link>
    </p>
  );
}

function Notice({ kind, children }: { kind: "danger" | "warning"; children: React.ReactNode }) {
  const colours = kind === "danger" ? "bg-danger-bg text-danger" : "bg-band-medium-bg text-band-medium";

  return (
    <p className={`flex items-start gap-2 rounded px-3 py-2 text-sm font-bold ${colours}`}>
      <AlertIcon width={16} height={16} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
