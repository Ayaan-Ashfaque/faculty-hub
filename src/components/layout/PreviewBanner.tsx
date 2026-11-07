import { isPreviewMode } from "@/lib/supabase/config";

export function PreviewBanner() {
  if (!isPreviewMode) return null;

  return (
    <p className="bg-band-medium-bg px-4 py-2 text-center text-sm font-bold text-band-medium">
      Preview mode: everything shown here is sample data, and nothing is saved.
    </p>
  );
}
