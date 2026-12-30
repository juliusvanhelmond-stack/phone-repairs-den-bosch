/**
 * WordPress turned a YouTube URL on its own line into a player (oEmbed); the imported HTML only has the
 * URL (blog posts in the CMS: a line with only the URL). Replace such paragraphs with a play link inside
 * the frame: YouTube (youtube-nocookie) loads after a tap only, as the privacy statement says. Shorts in portrait.
 */
const facade = (id: string) =>
  `<style>body{margin:0;background:#1d1d1f;font:600 17px system-ui}a{position:fixed;inset:0;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;color:#fff;text-decoration:none}a:focus-visible{outline:3px solid #fff;outline-offset:-8px}svg{width:64px}</style><a href="https://www.youtube-nocookie.com/embed/${id}?autoplay=1"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#106f31"/><path d="M26 20v24l20-12z" fill="#fff"/></svg>Video (YouTube)</a>`.replace(/"/g, "&quot;");

// The URL may be plain text or, when typed in the CMS editor, a link to itself.
const YOUTUBE =
  /<p>\s*(?:<a [^>]*>)?(https?:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})[^<\s]*)(?:<\/a>)?\s*<\/p>/g;

export function embedVideos(html: string): string {
  return html.replace(YOUTUBE, (_all, url: string, id: string) => {
    const short = url.includes("/shorts/");
    return `<div class="video${short ? " video-short" : ""}"><iframe srcdoc="${facade(id)}" title="YouTube-video" loading="lazy" allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
  });
}
