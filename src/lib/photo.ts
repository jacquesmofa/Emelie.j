/**
 * Picture addresses come from the content files (editable in the website editors).
 * This sizes them for the screen, whatever service they live on:
 *  - Cloudinary: adds resize + modern format + automatic quality
 *  - Pexels (temporary stock photos, listed in PLACEHOLDERS.md): uses its own resize options
 *  - Editor uploads (/media/uploads/...): served as they are, under the site's base path
 */
const BASE = __BASE_PATH__.replace(/\/$/, '');

export function photo(url: string | undefined, width = 1200, height?: number): string {
  if (!url) return '';
  if (/res\.cloudinary\.com/.test(url)) {
    const t = height ? `c_fill,g_auto,w_${width},h_${height}` : `c_limit,w_${width}`;
    return url.replace('/image/upload/', `/image/upload/${t},q_auto,f_auto/`);
  }
  if (/images\.pexels\.com/.test(url)) {
    const clean = url.split('?')[0];
    return `${clean}?auto=compress&cs=tinysrgb&w=${width}${height ? `&h=${height}&fit=crop` : ''}`;
  }
  if (url.startsWith('/')) return `${BASE}${url}`;
  return url;
}

/** srcset for responsive pictures. Keep the same shape (height ratio) at every width. */
export function srcSet(url: string | undefined, widths = [480, 800, 1200, 1600], ratio?: number): string {
  if (!url || (!/res\.cloudinary\.com|images\.pexels\.com/.test(url))) return '';
  return widths.map((w) => `${photo(url, w, ratio ? Math.round(w * ratio) : undefined)} ${w}w`).join(', ');
}
