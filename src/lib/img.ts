/** Serve a local image through the Netlify Image CDN, resized and as WebP. */
export function cdn(src: string, width: number, opts: { h?: number; q?: number } = {}) {
  const params = new URLSearchParams({ url: src, w: String(width), fm: 'webp', q: String(opts.q ?? 80) })
  if (opts.h) {
    params.set('h', String(opts.h))
    params.set('fit', 'cover')
  }
  return `/.netlify/images?${params.toString()}`
}
