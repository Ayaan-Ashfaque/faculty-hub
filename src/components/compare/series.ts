/**
 * Colours go by place, not rank, so a person keeps their colour when someone else
 * is removed. These four passed the colour-blindness check on both themes.
 */
export const SERIES_CLASSES = ["bg-series-1", "bg-series-2", "bg-series-3", "bg-series-4"] as const;

export const MAX_PLACES = SERIES_CLASSES.length;
