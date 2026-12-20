"use client";

/** Event the device finder (#toestel-zoeken) listens to: open a category or focus its model search. */
export const FINDER_EVENT = "pr-finder";
export type FinderEventDetail = { category?: string; search?: boolean };
