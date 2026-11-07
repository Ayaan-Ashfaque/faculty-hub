import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConfig } from "./config";

/**
 * Client acting as the signed-in visitor. Create a new one for every request.
 * Reads cookies, so it must stay out of `use cache` and behind a Suspense boundary.
 */
export async function createSessionClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseConfig.url, supabaseConfig.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Pages cannot set cookies while rendering. src/proxy.ts keeps the
          // session fresh, so nothing is lost here.
        }
      },
    },
  });
}
