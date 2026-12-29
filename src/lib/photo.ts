/**
 * Picture addresses come from the content files (editable in the website editors).
 * This sizes them for the screen, whatever service they live on:
 *  - Cloudinary: adds resize + modern format + automatic quality
 *  - Pexels (temporary stock photos, listed in PLACEHOLDERS.md): uses its own resize options
 *  - Editor uploads (/media/uploads/...): served as they are, under the site's base path
 */
import photoSizes from '../content/photo-sizes.json';

/** Photos kept in this repository (public/media/photos/): x.webp for wide screens, x-sm.webp for phones and tiles. */
const LOCAL = /^\/media\/photos\/.+\.webp$/;
/** [width, height, width of the small copy] */
const SIZES = photoSizes as unknown as Record<string, [number, number, number]>;
const small = (url: string) => url.replace(/\.webp$/, '-sm.webp');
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
  if (LOCAL.test(url)) return `${BASE}${width <= 800 ? small(url) : url}`;
  if (url.startsWith('/')) return `${BASE}${url}`;
  return url;
}

/** srcset for responsive pictures. Keep the same shape (height ratio) at every width. */
export function srcSet(url: string | undefined, widths = [480, 800, 1200, 1600], ratio?: number): string {
  if (url && LOCAL.test(url)) {
    const size = SIZES[url];
    return size && size[0] > size[2] ? `${BASE}${small(url)} ${size[2]}w, ${BASE}${url} ${size[0]}w` : '';
  }
  if (!url || (!/res\.cloudinary\.com|images\.pexels\.com/.test(url))) return '';
  return widths.map((w) => `${photo(url, w, ratio ? Math.round(w * ratio) : undefined)} ${w}w`).join(', ');
}
