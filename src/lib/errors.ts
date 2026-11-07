/** Turns the codes raised in supabase/schema.sql into messages for students. */
const MESSAGES: Record<string, string> = {
  SIGN_IN_REQUIRED: "Please sign in with your @vitbhopal.ac.in account first.",
  VIT_EMAIL_REQUIRED: "Only @vitbhopal.ac.in accounts can do this.",
  FACULTY_NOT_FOUND: "We could not find that faculty.",
  RATE_LIMITED: "You have done this too many times today. Please try again tomorrow.",
  REMARK_LENGTH: "Remarks need to be between 3 and 600 characters.",
  REMARK_BLOCKED: "Please rephrase your remark. It contains language that is not allowed here.",
  NAME_INVALID: "Please enter the faculty's full name using letters only.",
  NAME_BLOCKED: "Please check the details. They contain language that is not allowed here.",
  DEPARTMENT_INVALID: "Please enter the department.",
  REMARK_NOT_FOUND: "That remark is no longer available.",
};

const FALLBACK = "Something went wrong. Please try again.";

export function friendlyError(error: { message?: string } | null | undefined): string {
  const message = error?.message ?? "";
  const code = Object.keys(MESSAGES).find((key) => message.includes(key));
  return code ? MESSAGES[code] : FALLBACK;
}
