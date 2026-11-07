"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { DATA_TAG } from "@/lib/data";
import { friendlyError } from "@/lib/errors";
import { EXAMS, METRICS } from "@/lib/ratings";
import { isPreviewMode } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";
import type { Band, RatingInput } from "@/lib/types";

interface FormState {
  message: string;
}

const REMARK_LIMIT = 600;
const FIELD_LIMIT = 120;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NAME_PATTERN = /^\p{L}[\p{L} .'-]*$/u;

function textField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/** Trims and folds repeated spaces, the same way the database function does. */
function cleanLine(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function isBand(value: string): value is Band {
  return value === "low" || value === "medium" || value === "high";
}

function parseRating(formData: FormData): RatingInput | FormState {
  const scores = {} as Record<(typeof METRICS)[number]["inputKey"], number>;
  for (const metric of METRICS) {
    const value = textField(formData, metric.inputKey);
    if (!/^[1-5]$/.test(value)) {
      return { message: `Please rate ${metric.label.toLowerCase()} from 1 to 5 stars.` };
    }
    scores[metric.inputKey] = Number(value);
  }

  const bands = {} as Record<(typeof EXAMS)[number]["key"], Band | null>;
  for (const exam of EXAMS) {
    const value = textField(formData, exam.key);
    if (value !== "" && !isBand(value)) {
      return { message: `Please pick Low, Medium, High or Not sure for ${exam.label}.` };
    }
    bands[exam.key] = value === "" ? null : value;
  }

  // A form sent without JavaScript uses two characters per line break, which
  // would otherwise push a remark that fitted the on-screen count over the limit.
  const remark = textField(formData, "remark").replace(/\r\n/g, "\n").trim();
  if (remark.length > REMARK_LIMIT) {
    return { message: friendlyError({ message: "REMARK_LENGTH" }) };
  }

  return { ...scores, ...bands, remark };
}

function ratingParams(rating: RatingInput) {
  return {
    p_evaluation_fairness: rating.evaluationFairness,
    p_behaviour: rating.behaviour,
    p_internals: rating.internals,
    p_teaching_quality: rating.teachingQuality,
    p_cat1_band: rating.cat1Band,
    p_cat2_band: rating.cat2Band,
    p_tee_band: rating.teeBand,
    p_remark: rating.remark || null,
  };
}

export async function submitRatingAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (isPreviewMode) return { message: "Preview mode: ratings are not saved." };

  const facultyId = textField(formData, "facultyId");
  const slug = textField(formData, "slug");
  if (!UUID_PATTERN.test(facultyId) || !slug) {
    return { message: friendlyError({ message: "FACULTY_NOT_FOUND" }) };
  }

  const rating = parseRating(formData);
  if ("message" in rating) return rating;

  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("submit_rating", {
    p_faculty_id: facultyId,
    ...ratingParams(rating),
  });
  if (error) return { message: friendlyError(error) };

  updateTag(DATA_TAG);
  redirect(`/faculty/${encodeURIComponent(slug)}?rated=1`);
}

export async function addFacultyAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (isPreviewMode) return { message: "Preview mode: new faculty are not saved." };

  const name = cleanLine(textField(formData, "name"));
  if (name.length < 3 || name.length > FIELD_LIMIT || !NAME_PATTERN.test(name)) {
    return { message: friendlyError({ message: "NAME_INVALID" }) };
  }

  const department = cleanLine(textField(formData, "department"));
  if (department.length < 2 || department.length > FIELD_LIMIT) {
    return { message: friendlyError({ message: "DEPARTMENT_INVALID" }) };
  }

  const designation = cleanLine(textField(formData, "designation"));
  if (designation.length > FIELD_LIMIT) {
    return { message: `Please keep the designation under ${FIELD_LIMIT} characters.` };
  }

  const rating = parseRating(formData);
  if ("message" in rating) return rating;

  const supabase = await createSessionClient();
  const { data, error } = await supabase.rpc("add_faculty_with_rating", {
    p_name: name,
    p_department: department,
    p_designation: designation || null,
    ...ratingParams(rating),
  });
  if (error) return { message: friendlyError(error) };

  const result = (data as { slug: string; already_existed: boolean }[] | null)?.[0];
  if (!result) return { message: friendlyError(null) };

  const slug = encodeURIComponent(result.slug);
  if (result.already_existed) redirect(`/faculty/${slug}/rate?existing=1`);

  updateTag(DATA_TAG);
  redirect(`/faculty/${slug}?rated=1`);
}
