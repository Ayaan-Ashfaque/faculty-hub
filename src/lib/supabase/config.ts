const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/**
 * True when no Supabase project is connected. The site then runs on the sample
 * data in src/data/demo.ts, so it can be previewed before deployment.
 */
export const isPreviewMode = !url || !publishableKey;

export const supabaseConfig = { url, publishableKey };
