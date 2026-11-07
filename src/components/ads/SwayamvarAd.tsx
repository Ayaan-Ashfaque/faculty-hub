import { SWAYAMVAR } from "@/config/site";

const NEW_TAB_HINT_ID = "swayamvar-new-tab-hint";

export function SwayamvarAd() {
  return (
    <article className="ad-invite">
      <p className="text-[13px] tracking-[0.08em] text-ad-gold">
        Sponsored <span aria-hidden="true">·</span> {SWAYAMVAR.name}
      </p>
      <h2 className="mt-3 max-w-[22ch] text-balance text-[clamp(28px,3.4vw,42px)] leading-[1.15]">
        Find your date on campus, with a little grace.
      </h2>
      <p className="mt-4 max-w-[58ch] text-[15px] leading-relaxed text-ad-ink-2">
        VITB Swayamvar is a matchmaking space made for VIT Bhopal students. Meet people from your own
        campus, connect when the interest is mutual, and take it from there over coffee.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        <a
          href={SWAYAMVAR.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center break-all text-[15px] text-ad-gold underline underline-offset-4"
        >
          {SWAYAMVAR.url}
        </a>
        <a
          href={SWAYAMVAR.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-describedby={NEW_TAB_HINT_ID}
          className="btn btn-gold"
        >
          Click Me
        </a>
      </div>
      <span id={NEW_TAB_HINT_ID} className="sr-only">
        Opens {SWAYAMVAR.name} in a new tab
      </span>
    </article>
  );
}
