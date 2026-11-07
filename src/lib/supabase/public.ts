import { createClient } from "@supabase/supabase-js";
import { supabaseConfig } from "./config";

/**
 * Client for public reads. It has no session and reads no cookies, so its results
 * are the same for every visitor and are safe to keep in the shared `use cache`.
 */
export function createPublicClient() {
  return createClient(supabaseConfig.url, supabaseConfig.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
