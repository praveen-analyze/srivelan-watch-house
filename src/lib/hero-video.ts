/**
 * Hero background video. Leave this empty and the hero shows only its poster photo
 * (no video element, no network request). To turn the video on:
 *   1. Put your files in public/video/  (hero.webm and/or hero.mp4)
 *   2. Set the paths below, e.g.  { webm: "/video/hero.webm", mp4: "/video/hero.mp4" }
 *
 * Target: under about 2 MB per file, 6-10 seconds, looping, no audio track, 1280x720.
 * The video only loads on screens 768px and wider, after the poster has painted, and never when
 * the visitor prefers reduced motion or has data-saver switched on.
 */
export const HERO_VIDEO: { webm?: string; mp4?: string } = {};

/** Poster photo shown first (and always, when there is no video). */
export const HERO_POSTER = "/images/hero-chronograph.jpg";
