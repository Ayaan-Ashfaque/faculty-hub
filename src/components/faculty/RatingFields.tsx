"use client";

import Link from "next/link";
import { useState } from "react";
import { StarIcon } from "@/components/ui/icons";
import { BAND_LABEL, EXAMS, METRICS } from "@/lib/ratings";
import type { Band, RatingInput } from "@/lib/types";

const STARS = [1, 2, 3, 4, 5];
const BANDS: Band[] = ["low", "medium", "high"];
const REMARK_LIMIT = 600;

function StarField({
  name,
  label,
  hint,
  defaultValue,
}: {
  name: string;
  label: string;
  hint: string;
  defaultValue?: number;
}) {
  const [value, setValue] = useState(defaultValue ?? 0);

  return (
    <fieldset>
      <legend className="text-[15px] font-bold text-ink">{label}</legend>
      <p className="text-[13px] text-ink-3">{hint}</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-1">
        {STARS.map((star) => (
          <label key={star} className="cursor-pointer rounded p-1">
            <input
              type="radio"
              name={name}
              value={star}
              required
              checked={value === star}
              onChange={() => setValue(star)}
              className="peer sr-only"
            />
            <span className="sr-only">
              {star} out of 5
            </span>
            <StarIcon
              width={30}
              height={30}
              aria-hidden="true"
              className={`rounded peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
                star <= value ? "text-accent-ink" : "text-surface-3"
              }`}
            />
          </label>
        ))}
        <span className="ml-2 text-sm font-bold text-ink-2">
          {value > 0 ? `${value} out of 5` : "Not rated yet"}
        </span>
      </div>
    </fieldset>
  );
}

function BandOption({
  name,
  value,
  checked,
  label,
  detail,
  onSelect,
}: {
  name: string;
  value: string;
  checked: boolean;
  label: string;
  detail?: string;
  onSelect: () => void;
}) {
  return (
    <label
      className={`flex min-h-12 cursor-pointer flex-col items-center justify-center rounded px-2 py-1 text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${
        checked ? "bg-accent text-on-accent" : "bg-surface-2 text-ink hover:bg-surface-3"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
        className="sr-only"
      />
      <span className="text-sm font-bold">{label}</span>
      {detail && <span className="text-xs">{detail}</span>}
    </label>
  );
}

function ExamField({ exam, defaultValue }: { exam: (typeof EXAMS)[number]; defaultValue: Band | null }) {
  const [value, setValue] = useState<Band | "">(defaultValue ?? "");

  return (
    <fieldset>
      <legend className="text-sm font-bold text-ink">
        {exam.label} <span className="font-normal text-ink-3">(out of {exam.maxMarks})</span>
      </legend>
      <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BANDS.map((band) => (
          <BandOption
            key={band}
            name={exam.key}
            value={band}
            checked={value === band}
            label={BAND_LABEL[band]}
            detail={exam.ranges[band]}
            onSelect={() => setValue(band)}
          />
        ))}
        <BandOption
          name={exam.key}
          value=""
          checked={value === ""}
          label="Not sure"
          onSelect={() => setValue("")}
        />
      </div>
    </fieldset>
  );
}

/** The fields shared by the rate form and the add-faculty form. */
export function RatingFields({ defaults }: { defaults?: Partial<RatingInput> }) {
  const [remark, setRemark] = useState(defaults?.remark ?? "");

  return (
    <>
      <div className="space-y-4">
        {METRICS.map((metric) => (
          <StarField
            key={metric.key}
            name={metric.inputKey}
            label={metric.label}
            hint={metric.hint}
            defaultValue={defaults?.[metric.inputKey]}
          />
        ))}
      </div>

      <section className="space-y-3 border-t border-line pt-4">
        <div>
          <h2 className="section-title">Class average</h2>
          <p className="text-[13px] text-ink-3">
            Pick the band the class fell into. Leave it as Not sure if you do not know.
          </p>
        </div>
        {EXAMS.map((exam) => (
          <ExamField key={exam.key} exam={exam} defaultValue={defaults?.[exam.key] ?? null} />
        ))}
      </section>

      <div className="border-t border-line pt-4">
        <label htmlFor="remark" className="field-label">
          Remark (optional)
        </label>
        <textarea
          id="remark"
          name="remark"
          rows={4}
          maxLength={REMARK_LIMIT}
          value={remark}
          onChange={(event) => setRemark(event.target.value)}
          aria-describedby="remark-hint"
          className="input"
        />
        <div id="remark-hint" className="field-hint flex justify-between gap-3">
          <span>
            Anonymous. Keep it about teaching and fairness. See the{" "}
            <Link href="/guidelines" className="link">
              guidelines
            </Link>
            .
          </span>
          <span className="shrink-0">
            {remark.length} / {REMARK_LIMIT}
          </span>
        </div>
      </div>
    </>
  );
}
