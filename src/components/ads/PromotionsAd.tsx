import { PROMOTIONS } from "@/config/site";

export function PromotionsAd() {
  if (!PROMOTIONS.enabled) return null;

  return (
    <div className="panel flex flex-col justify-center p-5">
      <p className="text-sm font-bold text-ink-2">Contact for paid promotions</p>
      <a
        href={`mailto:${PROMOTIONS.email}`}
        className="link mt-1 inline-flex min-h-10 items-center break-all text-base"
      >
        {PROMOTIONS.email}
      </a>
    </div>
  );
}
