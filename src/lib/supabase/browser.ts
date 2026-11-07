import { createBrowserClient } from "@supabase/ssr";
import { supabaseConfig } from "./config";

/** Client for code running in the visitor's browser. */
export function createClientForBrowser() {
  return createBrowserClient(supabaseConfig.url, supabaseConfig.publishableKey);
}
